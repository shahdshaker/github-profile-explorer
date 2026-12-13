import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import AiSummary from "@/components/AiSummary";
import NoteBox from "@/components/NoteBox";
import RepoList from "@/components/RepoList";
import { getRepos, getUser, REPOS_PER_PAGE } from "@/lib/github";

type Props = {
  searchParams: Promise<{ username?: string; page?: string }>;
};

export default function UserPage({ searchParams }: Props) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-6 py-8 sm:px-8">
      <header className="mb-10 flex items-center justify-between border-b border-[#30363d] pb-6">
        <Link href="/" className="text-lg font-bold tracking-tight">
          <span className="text-green-400">GitHub</span> Explorer
        </Link>

        <Link
          href="/"
          className="rounded-lg border border-[#30363d] px-4 py-2 text-sm text-gray-300 transition hover:border-green-500 hover:text-green-400"
        >
          ← New search
        </Link>
      </header>

      <Suspense
        fallback={
          <div className="animate-pulse space-y-5">
            <div className="h-40 rounded-2xl bg-[#161b22]" />
            <div className="h-32 rounded-2xl bg-[#161b22]" />
            <div className="h-48 rounded-2xl bg-[#161b22]" />
          </div>
        }
      >
        <Profile searchParams={searchParams} />
      </Suspense>

      <footer className="mt-16 border-t border-[#30363d] pt-6 text-center text-sm text-gray-500">
        GitHub Explorer · Discover and understand developer profiles.
      </footer>
    </main>
  );
}

async function Profile({ searchParams }: Props) {
  const params = await searchParams;
  const username = params.username ?? "";
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);

  if (!/^[a-z\d-]{1,39}$/i.test(username)) {
    return (
      <div className="rounded-2xl border border-[#30363d] bg-[#161b22] p-8 text-center">
        <h1 className="text-xl font-semibold">Invalid username</h1>
        <p className="mt-2 text-gray-400">
          Please enter a valid GitHub username.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block text-green-400 hover:underline"
        >
          Back to search
        </Link>
      </div>
    );
  }

  const [user, repos] = await Promise.all([
    getUser(username),
    getRepos(username, page),
  ]);

  if (!user) {
    return (
      <div className="rounded-2xl border border-[#30363d] bg-[#161b22] p-8 text-center">
        <h1 className="text-xl font-semibold">User not found</h1>
        <p className="mt-2 text-gray-400">
          No GitHub profile exists with that username.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block text-green-400 hover:underline"
        >
          Try another username →
        </Link>
      </div>
    );
  }

  const totalPages = Math.max(
    1,
    Math.ceil(user.public_repos / REPOS_PER_PAGE),
  );

  const pageLink = (n: number) =>
    `/user?username=${encodeURIComponent(user.login)}&page=${n}`;

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl border border-[#30363d] bg-[#161b22]">
        <div className="h-2 bg-gradient-to-r from-green-600 via-green-400 to-emerald-300" />

        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:p-8">
          <Image
            src={user.avatar_url}
            alt={`${user.login} avatar`}
            width={120}
            height={120}
            loading="eager"
            className="h-28 w-28 rounded-2xl border border-[#30363d] object-cover sm:h-32 sm:w-32"
            unoptimized
          />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-green-400">
              GitHub Developer Profile
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              {user.name ?? user.login}
            </h1>

            <p className="mt-1 text-gray-400">@{user.login}</p>

            {user.bio && (
              <p className="mt-4 max-w-2xl leading-7 text-gray-300">
                {user.bio}
              </p>
            )}

            <a
              href={`https://github.com/${user.login}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[#30363d] px-4 py-2 text-sm font-medium transition hover:border-green-500 hover:text-green-400"
            >
              View GitHub Profile ↗
            </a>
          </div>
        </div>

        <div className="grid grid-cols-3 border-t border-[#30363d]">
          <div className="p-4 text-center">
            <p className="text-xl font-bold tabular-nums">
              {user.public_repos}
            </p>
            <p className="mt-1 text-xs text-gray-400 sm:text-sm">
              Repositories
            </p>
          </div>

          <div className="border-x border-[#30363d] p-4 text-center">
            <p className="text-xl font-bold tabular-nums">
              {user.followers}
            </p>
            <p className="mt-1 text-xs text-gray-400 sm:text-sm">
              Followers
            </p>
          </div>

          <div className="p-4 text-center">
            <p className="text-xl font-bold tabular-nums">
              {user.following}
            </p>
            <p className="mt-1 text-xs text-gray-400 sm:text-sm">
              Following
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#30363d] bg-[#161b22] p-5 sm:p-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Profile Notes</h2>
          <p className="mt-1 text-sm text-gray-400">
            Save personal notes about this GitHub profile.
          </p>
        </div>
        <NoteBox key={user.login} target={user.login} />
      </section>

      <section>
        <AiSummary key={user.login} username={user.login} />
      </section>

      <section>
        <RepoList owner={user.login} repos={repos ?? []} />
      </section>

      <nav className="flex items-center justify-between rounded-xl border border-[#30363d] bg-[#161b22] p-4">
        {page > 1 ? (
          <Link
            href={pageLink(page - 1)}
            className="rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:bg-[#30363d] hover:text-white"
          >
            ← Previous
          </Link>
        ) : (
          <span />
        )}

        <span className="text-sm text-gray-400">
          Page {page} of {totalPages}
        </span>

        {page < totalPages ? (
          <Link
            href={pageLink(page + 1)}
            className="rounded-lg px-3 py-2 text-sm text-gray-300 transition hover:bg-[#30363d] hover:text-white"
          >
            Next →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}