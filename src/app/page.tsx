import Form from "next/form";
import Link from "next/link";
import NotesList from "@/components/NotesList";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-12 sm:px-8">
      <header className="mb-16 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold tracking-tight">
          <span className="text-green-500">GitHub</span> Explorer
        </Link>

        <Link
          href="/compare"
          className="rounded-lg border border-[#30363d] px-4 py-2 text-sm font-medium transition hover:border-green-500 hover:text-green-400"
        >
          Compare users
        </Link>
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

        <Form
          action="/user"
          className="mt-10 flex w-full flex-col gap-3 sm:flex-row"
        >
          <input
            name="username"
            placeholder="Enter a GitHub username..."
            aria-label="GitHub username"
            required
            className="min-w-0 flex-1 rounded-xl border border-[#30363d] bg-[#161b22] px-5 py-4 text-white outline-none transition placeholder:text-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
          />

          <button
            type="submit"
            className="rounded-xl bg-green-600 px-7 py-4 font-semibold text-white transition hover:bg-green-500"
          >
            Explore Profile →
          </button>
        </Form>

        <p className="mt-4 text-sm text-gray-500">
          Try searching for a GitHub username like{" "}
          <Link
            href="/user?username=octocat"
            className="font-medium text-gray-300 underline-offset-2 hover:text-green-400 hover:underline"
          >
            octocat
          </Link>
        </p>
      </section>

      <section className="mt-16 border-t border-[#30363d] pt-8 empty:hidden">
        <NotesList />
      </section>

      <footer className="mt-12 border-t border-[#30363d] pt-6 text-center text-sm text-gray-500">
        Built to explore and understand GitHub profiles.
      </footer>
    </main>
  );
}