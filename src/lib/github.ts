import { cacheLife } from "next/cache";

export const REPOS_PER_PAGE = 30;

export type GitHubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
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

async function githubFetch<T>(path: string): Promise<T | null> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub request failed: ${res.status}`);
  return res.json();
}

export async function getUser(username: string) {
  "use cache";
  cacheLife("minutes");
  return githubFetch<GitHubUser>(`/users/${username}`);
}

export async function getRepos(username: string, page: number) {
  "use cache";
  cacheLife("minutes");
  return githubFetch<GitHubRepo[]>(
    `/users/${username}/repos?sort=updated&per_page=${REPOS_PER_PAGE}&page=${page}`,
  );
}