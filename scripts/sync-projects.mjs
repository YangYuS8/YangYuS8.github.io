import { readFile, rename, writeFile } from 'node:fs/promises';
import { refresh } from '../src/data/activity.mjs';
import catalog from '../src/data/catalog.json' with { type: 'json' };

const target = new URL('../src/data/progress.json', import.meta.url);
const previous = JSON.parse(await readFile(target, 'utf8'));
const result =
  process.env.PROJECTS_OFFLINE === '1' ? { data: previous } : await refresh(previous, { full: true });
const complete = catalog.filter((name) => result.data[name]?.event);
if (complete.length !== catalog.length)
  throw Error('Missing public project snapshot: ' + catalog.filter((n) => !result.data[n]));
const updated = complete.filter((n) => result.data[n] !== previous[n]);
console.log(
  '[projects] verified ' + updated.length + ', saved fallback ' + (catalog.length - updated.length),
);
if (updated.length) {
  const pending = new URL('progress.' + process.pid + '.tmp', target);
  await writeFile(pending, JSON.stringify(result.data, null, 2) + '\n');
  await rename(pending, target);
}
