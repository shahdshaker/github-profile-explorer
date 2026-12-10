import Form from "next/form";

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
    </main>
  );
}