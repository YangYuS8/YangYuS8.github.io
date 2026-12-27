import { XMLParser } from 'fast-xml-parser';
import { SyntaxValidator } from 'fast-xml-validator';

const origin = 'https://blog.yangyus8.top';
const parser = new XMLParser({ parseTagValue: false, ignoreAttributes: false });

export function latest(xml, now = Date.now()) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml) || new SyntaxValidator().validate(xml) !== true) {
    throw new Error('Invalid RSS');
  }
  const channel = parser.parse(xml).rss?.channel;
  if (channel?.link !== origin + '/' || !Array.isArray(channel.item)) {
    throw new Error('Unexpected channel');
  }
  const rows = [];
  for (const item of channel.item) {
    const { title, link, pubDate, status } = item;
    if ([item.draft, item['@_draft'], item['isDraft'], item['app:draft']].some(
      flag => flag !== undefined && !/^(false|no|0)$/i.test(flag)
    ) || (status && !/^publish(ed)?$/i.test(status))) continue;
    if (typeof title !== 'string' || !title.trim() || /[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]/u.test(title)) continue;
    if (typeof link !== 'string' || !/^https:\/\/blog\.yangyus8\.top\/posts\/[a-zA-Z0-9_-]+\/?(?:[?#].*)?$/.test(link)) continue;
    const url = link.split(/[?#]/)[0].replace(/\/?$/, '/');
    const stamp = Date.parse(pubDate);
    // The public Astro feed emits RFC 1123 UTC. Reject rollover dates as well.
    if (!Number.isFinite(stamp) || stamp > now || new Date(stamp).toUTCString() !== pubDate) continue;
    rows.push({ title: title.trim(), url, date: new Date(stamp).toISOString().slice(0, 10), stamp });
  }
  const seen = new Set();
  const posts = [];
  for (const { title, url, date } of rows.sort((a, b) => b.stamp - a.stamp)) {
    if (seen.has(url)) continue;
    seen.add(url);
    posts.push({ title, url, date });
    if (posts.length === 3) return posts;
  }
  throw new Error('Fewer than three verified candidates');
}

async function read(url, request, signal) {
  const response = await request(url, { signal, redirect: 'error' });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const bytes = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > 5_000_000) throw new Error('Response too large');
    bytes.push(chunk);
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(bytes));
}

export async function refresh(request = fetch, timeout = 10000) {
  const signal = AbortSignal.timeout(timeout);
  const posts = latest(await read(origin + '/rss.xml', request, signal));
  await Promise.all(posts.map(async ({ title, url, date }) => {
    const html = await read(url, request, signal);
    const blocks = html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
    for (const [, value] of blocks) {
      const data = JSON.parse(value);
      if (data['@type'] === 'BlogPosting' && data.url === url &&
          data.headline === title && data.datePublished === date && !data.draft) return;
    }
    throw new Error('Article metadata mismatch');
  }));
  return posts;
}
