import Form from "next/form";
import Link from "next/link";
import NotesList from "@/components/NotesList";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-3xl font-bold">GitHub Profile Explorer</h1>
      <Form action="/user" className="flex gap-2">
        <input
          name="username"
          placeholder="GitHub username"
          aria-label="GitHub username"
          required
          className="min-w-0 flex-1 rounded-lg border border-[#30363d] bg-[#161b22] px-3 py-2"
        />
        <button className="rounded-lg bg-[#238636] px-4 py-2 font-semibold text-white">
          Search
        </button>
      </Form>
      <Link href="/compare" className="mt-4 inline-block text-[#58a6ff] hover:underline">
        Compare two users →
      </Link>
      <NotesList />
    </main>
  );
}