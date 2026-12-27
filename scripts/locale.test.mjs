import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternateHref, language, dateText, projectSummary, sourceLabel, englishSummaries } from '../src/data/locale.mjs';
import { caption, labels } from '../src/data/activity.mjs';
import names from '../src/data/catalog.json' with { type: 'json' };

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
