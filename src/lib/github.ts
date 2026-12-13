import { cacheLife } from "next/cache";

export const REPOS_PER_PAGE = 30;
export const COMMIT_WEEKS = 12;

const MAX_TREE_ITEMS = 200;

export type GitHubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  followers: number;
  following: number;
  public_repos: number;
};

export type GitHubRepo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
};

export type UserStats = {
  login: string;
  repos: number;
  followers: number;
  stars: number;
  topLanguage: string;
  commits: number;
};

type StatsResponse = {
  data?: {
    user: {
      login: string;
      followers: { totalCount: number };
      repositories: {
        totalCount: number;
        nodes: {
          stargazerCount: number;
          primaryLanguage: { name: string } | null;
        }[];
      };
      contributionsCollection: {
        totalCommitContributions: number;
      };
    } | null;
  };
  errors?: { type?: string; message: string }[];
};

type RepositoryInfo = {
  default_branch: string;
};

type GitTreeResponse = {
  tree: {
    path: string;
    type: "blob" | "tree";
  }[];
  truncated: boolean;
};

type GitHubCommit = {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string | null;
      date: string | null;
    } | null;
  };
};

export type RepositoryContext = {
  owner: string;
  name: string;
  defaultBranch: string;
  readme: string;
  fileStructure: string[];
  recentCommits: {
    message: string;
    author: string;
    date: string | null;
    url: string;
  }[];
  structureTruncated: boolean;
};

function authHeaders() {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    throw new Error("Missing GITHUB_TOKEN environment variable.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

async function githubFetch<T>(path: string): Promise<T | null> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: authHeaders(),
  });

  // 404: not found. 409: the repository is empty (no commits yet).
  if (res.status === 404 || res.status === 409) return null;

  if (!res.ok) {
    throw new Error(`GitHub request failed: ${res.status}`);
  }

  return res.json();
}

async function githubTextFetch(path: string): Promise<string> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      ...authHeaders(),
      Accept: "application/vnd.github.raw",
    },
  });

  if (res.status === 404) return "";

  if (!res.ok) {
    throw new Error(`GitHub request failed: ${res.status}`);
  }

  return res.text();
}

export async function getUser(username: string) {
  "use cache";
  cacheLife("minutes");

  return githubFetch<GitHubUser>(
    `/users/${encodeURIComponent(username)}`
  );
}

export async function getRepos(username: string, page: number) {
  "use cache";
  cacheLife("minutes");

  return githubFetch<GitHubRepo[]>(
    `/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${REPOS_PER_PAGE}&page=${page}`
  );
}

export async function getUserStats(
  username: string
): Promise<UserStats | null> {
  "use cache";
  cacheLife("minutes");

  const from = new Date(
    Date.now() - COMMIT_WEEKS * 7 * 24 * 60 * 60 * 1000
  );

  const query = `
    query ($login: String!, $from: DateTime!) {
      user(login: $login) {
        login
        followers {
          totalCount
        }
        repositories(
          first: 100
          ownerAffiliations: OWNER
          privacy: PUBLIC
          orderBy: { field: STARGAZERS, direction: DESC }
        ) {
          totalCount
          nodes {
            stargazerCount
            primaryLanguage {
              name
            }
          }
        }
        contributionsCollection(from: $from) {
          totalCommitContributions
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables: {
        login: username,
        from: from.toISOString(),
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`GitHub request failed: ${res.status}`);
  }

  const { data, errors }: StatsResponse = await res.json();

  const actualError = errors?.find(
    (error) => error.type !== "NOT_FOUND"
  );

  if (actualError) {
    throw new Error(actualError.message);
  }

  const user = data?.user;

  if (!user) return null;

  const languages = new Map<string, number>();
  let stars = 0;

  for (const repo of user.repositories.nodes) {
    stars += repo.stargazerCount;

    const language = repo.primaryLanguage?.name;

    if (language) {
      languages.set(
        language,
        (languages.get(language) ?? 0) + 1
      );
    }
  }

  const top = [...languages].sort(
    (a, b) => b[1] - a[1]
  )[0];

  return {
    login: user.login,
    repos: user.repositories.totalCount,
    followers: user.followers.totalCount,
    stars,
    topLanguage: top?.[0] ?? "None",
    commits: user.contributionsCollection.totalCommitContributions,
  };
}

// Fetches the information required by the AI repository chat.
export async function getRepositoryContext(
  owner: string,
  repoName: string
): Promise<RepositoryContext | null> {
  "use cache";
  cacheLife("minutes");

  const repoEndpoint = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}`;

  const repository = await githubFetch<RepositoryInfo>(repoEndpoint);

  if (!repository) return null;

  const branch = repository.default_branch;

  const [readme, tree, commits] = await Promise.all([
    githubTextFetch(`${repoEndpoint}/readme`),

    githubFetch<GitTreeResponse>(
      `${repoEndpoint}/git/trees/${encodeURIComponent(branch)}?recursive=1`
    ),

    githubFetch<GitHubCommit[]>(
      `${repoEndpoint}/commits?per_page=5`
    ),
  ]);

  const allItems = tree?.tree ?? [];

  const fileStructure = allItems
    .filter((item) => item.type === "blob" || item.type === "tree")
    .slice(0, MAX_TREE_ITEMS)
    .map((item) =>
      item.type === "tree" ? `${item.path}/` : item.path
    );

  const recentCommits = (commits ?? []).map((commit) => ({
    message: commit.commit.message.slice(0, 500),
    author: commit.commit.author?.name ?? "Unknown",
    date: commit.commit.author?.date ?? null,
    url: commit.html_url,
  }));

  return {
    owner,
    name: repoName,
    defaultBranch: branch,
    readme: readme.slice(0, 12000),
    fileStructure,
    recentCommits,
    // True when GitHub cut the list or we kept only the first part of it
    structureTruncated:
      (tree?.truncated ?? false) || allItems.length > MAX_TREE_ITEMS,
  };
}
