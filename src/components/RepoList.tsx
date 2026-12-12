import { ChatIcon, ForkIcon, StarIcon } from "@/components/Icons";
import NoteBox from "@/components/NoteBox";
import RepoChat from "@/components/RepoChat";
import type { GitHubRepo } from "@/lib/github";

type Props = {
  owner: string;
  repos: GitHubRepo[];
};

export default function RepoList({ owner, repos }: Props) {
  return (
    <section className="mt-8">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold">Repositories</h2>
          <p className="mt-1 text-sm text-gray-400">
            Explore the public projects and activity of {owner}.
          </p>
        </div>

        <span className="w-fit rounded-full border border-[#30363d] bg-[#161b22] px-3 py-1 text-sm text-gray-300">
          {repos.length} repositories shown
        </span>
      </div>

      {repos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#30363d] bg-[#161b22] p-10 text-center">
          <p className="text-lg font-semibold">No repositories found</p>
          <p className="mt-2 text-sm text-gray-400">
            This user has no public repositories on this page.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {repos.map((repo) => (
            <li
              key={repo.id}
              className="flex min-w-0 flex-col rounded-2xl border border-[#30363d] bg-[#161b22] p-5 transition hover:-translate-y-1 hover:border-green-500/50"
            >
              <div className="flex-1">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-3 block break-all text-base font-semibold text-green-400 transition hover:text-green-300 hover:underline"
                >
                  {repo.name}
                </a>

                <p className="min-h-12 break-words text-sm leading-6 text-gray-400">
                  {repo.description || "No description available."}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#30363d] pt-4 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <StarIcon className="h-3.5 w-3.5" />
                    {repo.stargazers_count} stars
                  </span>
                  <span className="flex items-center gap-1">
                    <ForkIcon className="h-3.5 w-3.5" />
                    {repo.forks_count} forks
                  </span>

                  {repo.language && (
                    <span className="rounded-full bg-[#30363d] px-2.5 py-1 text-gray-300">
                      {repo.language}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 border-t border-[#30363d] pt-4">
                <NoteBox target={`${owner}/${repo.name}`} />
              </div>

              <details className="mt-4 border-t border-[#30363d] pt-4">
                <summary className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#a371f7] hover:text-[#c297ff]">
                  <ChatIcon className="h-4 w-4" />
                  Ask AI about this repository
                </summary>

                <RepoChat owner={owner} repo={repo.name} />
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}