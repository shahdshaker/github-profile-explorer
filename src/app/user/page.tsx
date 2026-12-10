import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import NoteBox from "@/components/NoteBox";
import RepoList from "@/components/RepoList";
import { getRepos, getUser, REPOS_PER_PAGE } from "@/lib/github";

type Props = {
  searchParams: Promise<{ username?: string; page?: string }>;
};

export default function UserPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-4xl p-8">
      <Link href="/" className="text-[#58a6ff] hover:underline">
        ← New search
      </Link>
      <Suspense fallback={<p className="mt-6">Loading...</p>}>
        <Profile searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Profile({ searchParams }: Props) {
  const params = await searchParams;
  const username = params.username ?? "";
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);

  if (!/^[a-z\d-]{1,39}$/i.test(username)) {
    return <p className="mt-6">Please enter a valid username.</p>;
  }

  const [user, repos] = await Promise.all([
    getUser(username),
    getRepos(username, page),
  ]);
  if (!user) return <p className="mt-6">User not found.</p>;

  const totalPages = Math.max(1, Math.ceil(user.public_repos / REPOS_PER_PAGE));
  const pageLink = (n: number) => `/user?username=${username}&page=${n}`;

  return (
    <>
      <section className="mt-6 flex gap-4 rounded-xl border border-[#30363d] bg-[#161b22] p-6">
        <Image
          src={user.avatar_url}
          alt={`${user.login} avatar`}
          width={96}
          height={96}
          className="h-24 w-24 rounded-full"
          unoptimized
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold">{user.name ?? user.login}</h1>
          <p>@{user.login}</p>
          <p>{user.bio}</p>
          <p>
            {user.public_repos} repos · {user.followers} followers ·{" "}
            {user.following} following
          </p>
          <NoteBox target={user.login} />
        </div>
      </section>

      <RepoList owner={user.login} repos={repos ?? []} />

      <nav className="mt-6 flex justify-between">
        {page > 1 ? <Link href={pageLink(page - 1)}>← Previous</Link> : <span />}
        <span>Page {page} of {totalPages}</span>
        {page < totalPages ? <Link href={pageLink(page + 1)}>Next →</Link> : <span />}
      </nav>
    </>
  );
}