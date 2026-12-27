import test from 'node:test';
import assert from 'node:assert/strict';
import { combine, refresh, select, hour } from '../src/data/activity.mjs';
import data from '../src/data/progress.json' with { type: 'json' };
import names from '../src/data/catalog.json' with { type: 'json' };

const name = 'SteamWrapper',
  url = 'https://github.com/YangYuS8/' + name;
const now = Date.UTC(2028, 0, 1),
  at = '2027-11-03T01:02:03Z';
const repo = {
  full_name: 'YangYuS8/' + name,
  private: false,
  visibility: 'public',
  pushed_at: at,
  default_branch: 'main',
};
const pull = {
  title: 'Add timeline',
  base: { ref: 'main' },
  number: 39,
  draft: false,
  created_at: '2027-01-01T00:00:00Z',
  state: 'open',
  html_url: url + '/pull/39',
};
const release = {
  tag_name: 'v1',
  draft: false,
  prerelease: false,
  published_at: at,
  html_url: url + '/releases/tag/v1',
};
const choose = (p = [], r = [], c = []) => select(name, 'main', r, p, c, now);
const json = (v) => new Response(JSON.stringify(v));
const mock =
  (items, releases = [], repositories = [repo]) =>
  async (path, options) => {
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.equal(new URL(path).hostname, 'api.github.com');
    if (path.includes('/users/')) return json(repositories);
    if (path.includes('/search/')) return json({ items: [] });
    if (path.includes('/pulls?')) return json(items);
    if (path.includes('/releases?')) return json(releases);
    return json([]);
  };

test('exact nine public sources and date provenance', () => {
  assert.deepEqual(Object.keys(data).sort(), names.slice().sort());
  assert.equal(names.length, 9);
  assert.equal(choose([pull]).at, pull.created_at);
  assert.equal(choose([], [release]).kind, 'release');
  assert.equal(choose([], [{ ...release, prerelease: true }]).kind, 'beta');
  assert.equal(choose([{ ...pull, state: 'closed', merged_at: at }]).kind, 'merge');
  assert.equal(
    choose(
      [
        { ...pull, state: 'closed' },
        { ...pull, draft: true },
      ],
      [{ ...release, draft: true }],
    ),
    undefined,
  );
});
test('ignore bot, template, secrets, noncanonical URL and future events', () => {
  for (const title of [
    'Merge pull request #9',
    'chore(deps): bump tool',
    'aaabbbeeee',
    '<script>',
    'ghp_testing',
    '/home/username/key',
    'https://invalid.test',
  ]) {
    assert.equal(choose([{ ...pull, title }]), undefined);
  }
  assert.equal(
    choose(
      [
        { ...pull, user: { type: 'Bot' } },
        { ...pull, html_url: 'https://invalid.test' },
      ],
      [{ ...release, published_at: '2029-01-01T00:00:00Z' }],
    ),
    undefined,
  );
  assert.equal(choose([{ ...pull, title: 'a '.repeat(200) }]).title.length <= 80, true);
});
test('default branch commit, merge deduplication', () => {
  const sha = 'a'.repeat(40);
  const commit = {
    sha,
    commit: { message: 'feat: add time tracking\nlog', committer: { date: at } },
    html_url: url + '/commit/' + sha,
  };
  assert.equal(choose([], [], [commit]).title, 'add time tracking');
  assert.equal(
    choose([{ ...pull, state: 'closed', merged_at: at, merge_commit_sha: sha }], [], [commit]).kind,
    'merge',
  );
});
test('open to merged and closed without merge', async () => {
  const run = async (items, releases) =>
    (await refresh(data, { now, request: mock(items, releases) })).data[name].event;
  assert.equal((await run([{ ...pull, state: 'closed', merged_at: at }])).kind, 'merge');
  assert.equal(
    (await run([{ ...pull, state: 'closed' }], [{ ...release, published_at: '2026-01-01T00:00:00Z' }])).kind,
    'release',
  );
});
test('stale results, empty or private responses and offline errors preserve snapshot', async () => {
  for (const request of [
    mock([]),
    mock([], [{ ...release, published_at: '2025-01-01T00:00:00Z' }]),
    mock([pull], [], [{ ...repo, private: true }]),
    async () => {
      throw Error();
    },
    async () => json(null),
  ]) {
    assert.deepEqual((await refresh(data, { now, request })).data, data);
  }
});
test('rate limit stops calls immediately and honors retry', async () => {
  let count = 0;
  const response = await refresh(data, {
    now,
    request: async () => {
      count++;
      return new Response('', { status: 429, headers: { 'retry-after': '7200' } });
    },
  });
  assert.equal(count, 1);
  assert.equal(response.retry, now + 2 * hour);
  assert.deepEqual(response.data, data);
});
test('one repository can fail while others refresh', async () => {
  const serve = mock([pull], [], [repo, { ...repo, full_name: 'YangYuS8/lwe' }]);
  const result = await refresh(data, {
    now,
    request: async (path, o) => (path.includes('/lwe/') ? new Response('', { status: 503 }) : serve(path, o)),
  });
  assert.equal(result.data[name].event.at, pull.created_at);
  assert.deepEqual(result.data.lwe, data.lwe);
});
test('hostile cache path is ignored', () => {
  const bad = { checked: now, event: { ...data[name].event, path: '//invalid.test' }, pushed: at };
  assert.deepEqual(combine(data, { [name]: bad }, now), data);
});
