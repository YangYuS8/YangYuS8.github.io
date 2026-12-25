export interface GithubStats {
  repos: number;
  stars: number;
  followers: number;
  since: number;
}

const FALLBACK: GithubStats = {
  repos: 90,
  stars: 242,
  followers: 25,
  since: 2022,
};

interface GitHubUser {
  public_repos?: number;
  followers?: number;
  created_at?: string;
}

interface GitHubRepo {
  stargazers_count?: number;
}

let cached: Promise<GithubStats> | null = null;

export function getGithubStats(): Promise<GithubStats> {
  cached ??= fetchGithubStats();
  return cached;
}

async function fetchGithubStats(): Promise<GithubStats> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'yangyus8-portfolio',
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    const signal = AbortSignal.timeout(5000);
    const [userRes, reposRes] = await Promise.all([
      fetch('https://api.github.com/users/YangYuS8', { headers, signal }),
      fetch('https://api.github.com/users/YangYuS8/repos?per_page=100', { headers, signal }),
    ]);

    if (!userRes.ok || !reposRes.ok) return FALLBACK;

    const user = (await userRes.json()) as GitHubUser;
    const repos = (await reposRes.json()) as GitHubRepo[];
    const stars = Array.isArray(repos)
      ? repos.reduce((sum, repo) => sum + (repo.stargazers_count ?? 0), 0)
      : FALLBACK.stars;

    return {
      repos: user.public_repos ?? FALLBACK.repos,
      stars,
      followers: user.followers ?? FALLBACK.followers,
      since: user.created_at ? new Date(user.created_at).getFullYear() : FALLBACK.since,
    };
  } catch {
    return FALLBACK;
  }
}
