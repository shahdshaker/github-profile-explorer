import Link from "next/link";
import NotesBadge from "@/components/NotesBadge";
import NotesList from "@/components/NotesList";
import SearchForm from "@/components/SearchForm";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-12 sm:px-8">
      <header className="mb-16 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold tracking-tight">
          <span className="text-green-500">GitHub</span> Explorer
        </Link>

        <div className="flex items-center gap-3">
          <NotesBadge />
          <Link
            href="/compare"
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-500"
          >
            Compare users
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center text-center">
        <div className="mb-5 rounded-full border border-green-500/30 bg-green-500/10 px-4 py-1.5 text-sm text-green-400">
          Explore GitHub profiles with AI
        </div>

        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Discover developers.
          <span className="mt-2 block text-green-400">
            Understand their work.
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-base leading-7 text-gray-400 sm:text-lg">
          Explore GitHub profiles, discover repositories, compare developers,
          and get AI-powered insights about their work.
        </p>

        <SearchForm />

        <p className="mt-4 text-sm text-gray-500">
          Try searching for a GitHub username like{" "}
          <span className="font-medium text-gray-300">octocat</span>
        </p>

        <Link
          href="/compare"
          className="mt-8 flex w-full flex-col items-center justify-between gap-1 rounded-xl border border-[#30363d] bg-[#161b22] px-5 py-4 text-left transition hover:border-green-500 sm:flex-row"
        >
          <span>
            <span className="block font-semibold text-white">
              Compare two developers
            </span>
            <span className="block text-sm text-gray-400">
              Repositories, followers, stars, languages and commit activity.
            </span>
          </span>
          <span className="font-semibold text-green-400">Compare users →</span>
        </Link>
      </section>

      <section
        id="notes"
        className="mt-16 scroll-mt-8 border-t border-[#30363d] pt-8 empty:hidden"
      >
        <NotesList />
      </section>

      <footer className="mt-12 border-t border-[#30363d] pt-6 text-center text-sm text-gray-500">
        Built to explore and understand GitHub profiles.
      </footer>
    </main>
  );
}