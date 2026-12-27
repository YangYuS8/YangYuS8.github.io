import { readFile, rename, writeFile } from 'node:fs/promises';
import { refresh } from './blog.mjs';

const file = new URL('../src/data/blog.json', import.meta.url);
const pending = new URL('./blog.json.' + process.pid + '.tmp', file);
try {
  if (process.env.BLOG_OFFLINE === '1') throw new Error('BLOG_OFFLINE');
  const posts = await refresh();
  const json = JSON.stringify(posts, null, 2) + '\n';
  if (json !== await readFile(file, 'utf8').catch(() => null)) {
    await writeFile(pending, json);
    await rename(pending, file);
  }
  console.log('[blog] Verified RSS and three article pages');
} catch (error) {
  const backup = JSON.parse(await readFile(file, 'utf8'));
  if (backup.length !== 3) throw error;
  console.warn('[blog] Using saved snapshot (' + backup[0].date + '): ' + error.message);
}
