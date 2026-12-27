import test from 'node:test';
import assert from 'node:assert/strict';
import { latest, refresh } from './blog.mjs';

const host = 'https://blog.yangyus8.top/';
const now = Date.UTC(2026, 11, 28);
const day = n => new Date(Date.UTC(2026, 11, n)).toUTCString();
const item = (slug, n, extra = '', title = slug) =>
  `<item><title>${title}</title><link>${host}posts/${slug}</link><pubDate>${day(n)}</pubDate>${extra}</item>`;
const feed = rows => `<rss><channel><link>${host}</link>${rows}</channel></rss>`;
const base = item('older', 1) + item('a/', 23) + item('a?src=x', 24, '', 'A &amp; B') +
  item('b', 24, '', '<![CDATA[B]]>') + item('c', 22);

test('newest first, stable ties, canonical URLs, decoded titles, no article text', () => {
  const posts = latest(feed(base), now);
  assert.deepEqual(posts.map(x => x.title), ['A & B', 'B', 'c']);
  assert.deepEqual(posts[0], { title: 'A & B', date: '2026-12-24', url: host + 'posts/a/' });
});

test('reject draft, future, bad dates, wrong origin, path traversal and HTML', () => {
  const invalid = item('hidden', 26, '<draft>true</draft>') + item('hidden2', 26, '<status>draft</status>') +
    item('hidden3', 26).replace('<item>', '<item draft="yes">') + item('later', 29) +
    item('bad', 26).replace(day(26), '2026-02-31') + item('external', 26).replace('.top/', '.top.evil/') +
    item('../escape', 26) + item('unsafe', 26, '', '&lt;img onerror=alert(1)&gt;');
  assert.deepEqual(latest(feed(invalid + base), now), latest(feed(base), now));
});

test('do not accept incomplete, malformed or substituted feeds', () => {
  for (const bad of [feed(item('a', 1)), feed(base).slice(0, -1), feed(base).replace(host, 'https://example.org/'),
    '<!DOCTYPE rss>' + feed(base), '<html>Unavailable</html>']) {
    assert.throws(() => latest(bad, now));
  }
});

test('require a matching original for every candidate', async () => {
  await assert.rejects(refresh(async url => new Response(url.endsWith('.xml') ? feed(base) : '<html></html>')), /metadata/);
  await assert.rejects(refresh(async () => new Response('', { status: 503 })), /503/);
});

test('abort stalled requests', async () => {
  await assert.rejects(refresh((_, { signal }) => new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 1000);
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); });
  }), 10), { name: 'TimeoutError' });
});
