import NoteBox from "@/components/NoteBox";
import type { GitHubRepo } from "@/lib/github";

type Props = { owner: string; repos: GitHubRepo[] };

export default function RepoList({ owner, repos }: Props) {
  if (repos.length === 0) return <p className="mt-6">No repositories here.</p>;

  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
      {repos.map((repo) => (
        <li
          key={repo.id}
          className="break-words rounded-xl border border-[#30363d] bg-[#161b22] p-4"
        >
          <a
            href={repo.html_url}
            target="_blank"
            rel="noreferrer"
            className="font-bold text-[#58a6ff] hover:underline"
          >
            {repo.name}
          </a>
          <p>{repo.description ?? "No description"}</p>
          <p className="text-sm opacity-70">
            ⭐ {repo.stargazers_count} · Forks: {repo.forks_count}
            {repo.language && ` · ${repo.language}`}
          </p>
          <NoteBox target={`${owner}/${repo.name}`} />
        </li>
      ))}
    </ul>
  );
}