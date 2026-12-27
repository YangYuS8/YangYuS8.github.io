import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { alternateHref, language, dateText, projectSummary, sourceLabel, englishSummaries } from '../src/data/locale.mjs';
import { caption, labels } from '../src/data/activity.mjs';
import names from '../src/data/catalog.json' with { type: 'json' };

const start = readFileSync(new URL('../src/scripts/language-start.js', import.meta.url), 'utf8');
const query = '?x=1&x=a%20b';

function visit({ path = '/', search = query, languages, language, stored, blocked, history } = {}) {
  const listeners = {};
  const result = { stored, replaced: null };
  runInNewContext(start, {
    navigator: { languages, language },
    location: { pathname: path, search, hash: '#about', replace: url => result.replaced = url },
    performance: { getEntriesByType: () => [{ type: history ? 'back_forward' : 'navigate' }] },
    localStorage: {
      getItem() { if (blocked) throw Error(); return result.stored; },
      setItem(key, value) {
        assert.equal(key, 'silver-language');
        if (blocked) throw Error();
        result.stored = value;
      },
    },
    document: {
      documentElement: { style: {} },
      addEventListener(name, fn) { listeners[name] = fn; },
    },
    window: { addEventListener() {} }, setTimeout() {}, URL,
  });
  result.choose = (hreflang, href) => {
    const link = { hreflang, href };
    listeners.click({ button: 0, target: { closest: () => link } });
    return link.href;
  };
  return result;
}

test('first supported browser language wins, with English for other locales and Chinese if unknown', () => {
  for (const [languages, language, en] of [
    [['ja', 'zh-Hant', 'en-GB'], 'en', false], [['fr', 'en-US', 'zh'], 'zh', true],
    [['ZH-hk'], undefined, false], [['de', 'es'], undefined, true],
    [[], 'en-GB', true], [undefined, 'zh-TW', false], [undefined, undefined, false],
    [['', null], undefined, false], [['', null], 'en-US', true],
  ]) {
    for (const path of ['/', '/projects/', '/projects']) {
      const r = visit({ path, languages, language });
      assert.equal(r.replaced, en ? languagePath(path) + query + '#about' : null);
      assert.equal(r.stored, undefined);
    }
  }
  function languagePath(path) { return path === '/' ? '/en/' : '/en/projects/'; }
});

test('explicit English and restored history are stable, only a switch persists a preference', () => {
  for (const path of ['/en/', '/en/projects/', '/posts/', '/about/']) {
    const r = visit({ path, stored: 'zh', languages: ['en'] });
    assert.equal(r.replaced, null);
    assert.equal(r.stored, 'zh');
  }
  assert.equal(visit({ stored: 'en', history: true }).replaced, null);
  const r = visit({ stored: 'zh', languages: ['en'] });
  assert.equal(r.replaced, null);
  r.choose('en', '/en/');
  assert.equal(r.stored, 'en');
  assert.equal(visit({ stored: r.stored, languages: ['zh'] }).replaced, '/en/' + query + '#about');
  r.choose('zh-CN', '/');
  assert.equal(r.stored, 'zh');
});

test('blocked storage carries a Chinese switch without mutating other query bytes', () => {
  const r = visit({ path: '/en/', blocked: true });
  const search = query + '&__ys_lang=zh';
  const href = 'https://yangyus8.top/';
  assert.equal(r.choose('zh-CN', href + query + '#about'), href + search + '#about');
  assert.equal(visit({ blocked: true, search, language: 'en' }).replaced, null);
  assert.equal(alternateHref('/', search, '#about'), '/en/' + query + '#about');
  assert.equal(visit({ blocked: true, language: 'en' }).replaced, '/en/' + query + '#about');
});

test('explicit locale and project routes round trip with queries and fragments', () => {
  const search = '?a=1&a=2&next=%23about';
  for (const [zh, en] of [['/', '/en/'], ['/projects/', '/en/projects/']]) {
    for (const hash of ['', '#cover', '#about', '#blog', '#projects', '#notes']) {
      assert.equal(alternateHref(zh, search, hash), en + search + hash);
      assert.equal(alternateHref(en, search, hash), zh + search + hash);
    }
    assert.equal(language(en).projects, '/en/projects/');
    assert.equal(language(zh).home, '/');
  }
  assert.equal(language('/en/projects').alternate, '/projects/');
  assert.equal(language('/english').en, false);
  assert.equal(alternateHref('/en/', search, '', '#about'), '/' + search + '#about');
  assert.equal(alternateHref('/', '', '#notes', '#blog'), '/en/#notes');
});

test('all nine cards have English summaries and both languages use UTC dates', () => {
  assert.deepEqual(Object.keys(englishSummaries).sort(), names.slice().sort());
  for (const name of names) {
    const project = { repo: 'https://github.com/YangYuS8/' + name, summary: '用途' };
    assert.match(projectSummary(project, true), /[a-z]/);
    assert.equal(projectSummary(project, false), '用途');
    assert.equal(sourceLabel(name, true), 'Source code for ' + name);
  }
  assert.equal(dateText('2026-12-27T23:59:59Z', true), '27 Dec 2026');
  assert.equal(dateText('2026-12-27', false), '2026.12.27');
});

test('cached events retain their original status in both languages', () => {
  const expected = { open: 'Open', merge: 'Merged', release: 'Released', beta: 'Pre-release', commit: 'Committed' };
  for (const [kind, text] of Object.entries(expected)) {
    const pr = ['open', 'merge'].includes(kind);
    const event = { kind, path: pr ? 'pull/42' : 'other' };
    const suffix = pr ? ' · PR #42' : '';
    assert.equal(caption(event, true), text + suffix);
    assert.equal(caption(event, false), labels[kind] + suffix);
  }
});
