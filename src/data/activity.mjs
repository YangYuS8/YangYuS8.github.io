import catalog from './catalog.json' with { type: 'json' };

export const hour = 3600000;
const owner = 'YangYuS8';
const prefix = 'https://github.com/' + owner + '/';
export const labels = {
  merge: '已合并',
  open: '未合并',
  commit: '已提交',
  release: '已发布',
  beta: '预发布',
};
const noise =
  /^(?:merge\b|revert "merge|chore\b|ci\b|style\b|build\b|bump\b|release v?\d|dependabot|update readme|docs?:\s*(?:unify|fix (?:typo|chinese proxy)|update screenshot))|dependabot|(?:^|\b)update dependencies|^change open-pull-requests-limit/i;
function titleOf(value) {
  if (typeof value !== 'string') return '';
  const line = value.split(/[\n\r]/)[0].trim();
  if (
    noise.test(line) ||
    /[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]|https?:|[A-Za-z]:[\\/]|\/(?:home|Users)\/|@|(?:token|password|secret)\s*[:=]|gh[pousr]_|github_pat_|[a-z\d_-]{36,}/i.test(
      line,
    )
  )
    return '';
  const clean = line
    .replace(/^(?:feat|fix|docs?|refactor|perf|test)(?:\([^)]*\))?!?:\s*/i, '')
    .replace(/\s*\(#\d+\)$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (
    !clean ||
    /^(update screenshot|finalize .+ v[0-9]|simplify .*readme|simplify agent-assisted install doc)/i.test(
      clean,
    ) ||
    /^[a-f\d]{6,}$/i.test(clean)
  )
    return '';
  return [...clean].length > 80 ? [...clean].slice(0, 77).join('') + '…' : clean;
}
const validDate = (at, now) =>
  typeof at === 'string' &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(at) &&
  Date.parse(at) <= now &&
  new Date(at).toISOString().replace('.000', '') === at;
const number = (n) => Number.isSafeInteger(n) && n > 0;
function validEvent(event, now) {
  if (!event || !validDate(event.at, now) || !event.title || titleOf(event.title) !== event.title)
    return false;
  switch (event.kind) {
    case 'merge':
    case 'open':
      return /^pull\/[1-9]\d*$/.test(event.path);
    case 'commit':
      return /^commit\/[0-9a-f]{40}$/.test(event.path);
    case 'beta':
    case 'release':
      return /^releases\/tag\/[a-z0-9_-](?:[a-z0-9_.-]|%2B){0,90}$/i.test(event.path);
    default:
      return false;
  }
}

export function select(name, branch, releases, pulls, commits, now) {
  const events = [];
  function add(kind, at, title, path, url) {
    const row = { kind, at, title: titleOf(title), path };
    if (url === prefix + name + '/' + path && validEvent(row, now)) events.push(row);
  }
  for (const r of releases) {
    if (
      typeof r.tag_name !== 'string' ||
      !titleOf(r.tag_name) ||
      r.draft !== false ||
      typeof r.prerelease !== 'boolean' ||
      !/^[\w.-][\w.+-]{0,70}$/.test(r.tag_name)
    )
      continue;
    const tag = r.tag_name;
    add(
      r.prerelease ? 'beta' : 'release',
      r.published_at,
      (typeof r.name === 'string' && r.name.trim()) || tag,
      'releases/tag/' + encodeURIComponent(tag),
      r.html_url,
    );
  }
  for (const p of pulls) {
    if (p.draft !== false || p.base?.ref !== branch || !number(p.number) || p.user?.type === 'Bot') continue;
    if (p.state === 'closed' && p.merged_at)
      add('merge', p.merged_at, p.title, 'pull/' + p.number, p.html_url);
    if (p.state === 'open' && !p.merged_at)
      add('open', p.created_at, p.title, 'pull/' + p.number, p.html_url);
  }
  for (const c of commits) {
    if (c.parents?.length > 1 || c.author?.type === 'Bot' || pulls.some((p) => p.merge_commit_sha === c.sha))
      continue;
    add('commit', c.commit?.committer?.date, c.commit?.message, 'commit/' + c.sha, c.html_url);
  }
  return events.sort((a, b) => b.at.localeCompare(a.at))[0];
}

export function caption(event, en = false) {
  const english = { merge: 'Merged', open: 'Open', commit: 'Committed', release: 'Released', beta: 'Pre-release' };
  return (en ? english : labels)[event.kind] + (event.path.startsWith('pull/') ? ' · PR #' + event.path.slice(5) : '');
}

export function rank(projects, data) {
  return projects
    .slice()
    .sort((a, b) =>
      (data[b.repo.split('/').pop()]?.event.at || '').localeCompare(
        data[a.repo.split('/').pop()]?.event.at || '',
      ),
    );
}

export function combine(snapshot, cache, now) {
  const result = {};
  for (const name of catalog) {
    const base = snapshot[name],
      candidate = cache?.[name];
    result[name] =
      candidate &&
      candidate.checked > (base?.checked || 0) &&
      candidate.checked <= now &&
      Number.isSafeInteger(candidate.checked) &&
      validDate(candidate.pushed, now) &&
      validEvent(candidate.event, now)
        ? candidate
        : base;
  }
  return result;
}

// The two batch endpoints are change detectors only. Display dates come from
// the repository endpoints, never from a repository or search update time.
export async function refresh(previous, { full = false, request = fetch, now = Date.now() } = {}) {
  const data = { ...previous };
  let retry = now + hour,
    failures = 0,
    limited = false;
  const signal = AbortSignal.timeout(full ? 90000 : 15000);
  async function get(path) {
    if (limited || signal.aborted) return null;
    try {
      const res = await request('https://api.github.com/' + path, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(full ? 8500 : 4500)]),
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
      });
      if (res.status === 403 || res.status === 429 || res.headers.get('x-ratelimit-remaining') === '0') {
        limited = true;
        retry = Math.max(
          retry,
          Number(res.headers.get('x-ratelimit-reset') || 0) * 1000 + 1000,
          now + Number(res.headers.get('retry-after') || 0) * 1000,
        );
      }
      if (!res.ok) throw Error();
      return await res.json();
    } catch {
      failures++;
      return null;
    }
  }
  const repos = await get('users/' + owner + '/repos?per_page=100&sort=pushed');
  if (!Array.isArray(repos)) return { data, retry, failures: failures || 1 };
  const queue = [];
  for (const name of catalog) {
    const repo = repos.find(
      (r) => r?.full_name === owner + '/' + name && r.private === false && r.visibility === 'public',
    );
    if (repo?.default_branch && validDate(repo.pushed_at, now)) queue.push({ name, repo });
  }
  if (!full) {
    const q = 'is:pr ' + catalog.map((n) => 'repo:' + owner + '/' + n).join(' ');
    const search = await get('search/issues?per_page=50&sort=updated&order=desc&q=' + encodeURIComponent(q));
    for (const item of queue) {
      const { name, repo } = item,
        old = previous[name];
      const prChanged =
        Array.isArray(search?.items) &&
        search.items.some(
          (p) =>
            p?.html_url === prefix + name + '/pull/' + p.number &&
            validDate(p.updated_at, now) &&
            Date.parse(p.updated_at) > (old?.checked || 0) &&
            (old?.event.path === 'pull/' + p.number || titleOf(p.title)),
        );
      item.changed =
        !old ||
        repo.pushed_at > old.pushed ||
        (validDate(repo.updated_at, now) && Date.parse(repo.updated_at) > old.checked) ||
        prChanged;
    }
    queue.sort(
      (a, b) =>
        Number(b.changed) - Number(a.changed) ||
        (previous[a.name]?.checked || 0) - (previous[b.name]?.checked || 0),
    );
  }
  let count = 0;
  for (const { name, repo, changed } of queue) {
    const old = previous[name];
    if (
      full &&
      old &&
      now - old.checked < hour &&
      validEvent(old.event, now) &&
      old.pushed === repo.pushed_at
    )
      continue;
    if (!full && (count >= 2 || (!changed && (count || now - old.checked < 24 * hour)))) break;
    if (limited || signal.aborted) {
      failures++;
      break;
    }
    count++;
    const path = 'repos/' + owner + '/' + name + '/';
    const releases = await get(path + 'releases?per_page=5');
    const pulls = await get(path + 'pulls?state=all&sort=updated&direction=desc&per_page=30');
    const commits = await get(path + 'commits?per_page=15&sha=' + encodeURIComponent(repo.default_branch));
    if (
      ![releases, pulls, commits].every(
        (list) => Array.isArray(list) && list.every((row) => row && typeof row === 'object'),
      )
    )
      continue;
    const event = select(name, repo.default_branch, releases, pulls, commits, now);
    const ended =
      old?.event.kind === 'open' &&
      pulls.some(
        (p) =>
          p.html_url === prefix + name + '/' + old.event.path && (p.state === 'closed' || p.draft === true),
      );
    if (
      !event ||
      (old &&
        validEvent(old.event, now) &&
        !ended &&
        (event.at < old.event.at || repo.pushed_at < old.pushed))
    )
      continue;
    data[name] = { checked: now, pushed: repo.pushed_at, event };
  }
  return { data, retry, failures };
}
