import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { COMMIT_WEEKS, getUserStats, type UserStats } from "@/lib/github";

type Props = {
  searchParams: Promise<{ first?: string; second?: string }>;
};

const inputClass =
  "min-w-0 flex-1 rounded-lg border border-[#30363d] bg-[#161b22] px-3 py-2";

export default function ComparePage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <Link href="/" className="text-[#58a6ff] hover:underline">
        ← Home
      </Link>
      <h1 className="my-6 text-3xl font-bold">Compare two users</h1>

      <Form action="/compare" className="flex flex-col gap-2 sm:flex-row">
        <input name="first" placeholder="First username" aria-label="First username" required className={inputClass} />
        <input name="second" placeholder="Second username" aria-label="Second username" required className={inputClass} />
        <button className="rounded-lg bg-[#238636] px-4 py-2 font-semibold text-white">
          Compare
        </button>
      </Form>

      <Suspense fallback={<p className="mt-6">Loading...</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ searchParams }: Props) {
  const { first, second } = await searchParams;
  if (!first || !second) return null;

  const valid = /^[a-z\d-]{1,39}$/i;
  if (!valid.test(first) || !valid.test(second)) {
    return <p className="mt-6">Please enter valid usernames.</p>;
  }

  const [a, b] = await Promise.all([getUserStats(first), getUserStats(second)]);
  if (!a || !b) return <p className="mt-6">One of these users was not found.</p>;

  const rows: [string, (u: UserStats) => string | number][] = [
    ["Public repos", (u) => u.repos],
    ["Followers", (u) => u.followers],
    ["Stars (top 100 repos)", (u) => u.stars],
    ["Top language", (u) => u.topLanguage],
    [`Commits (${COMMIT_WEEKS} weeks)`, (u) => u.commits],
    ["Commits per week", (u) => (u.commits / COMMIT_WEEKS).toFixed(1)],
  ];

  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-[#30363d] bg-[#161b22]">
      <table className="w-full text-left">
        <thead>
          <tr>
            <th className="p-3">Metric</th>
            <th className="p-3">{a.login}</th>
            <th className="p-3">{b.login}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-t border-[#30363d]">
              <td className="p-3">{label}</td>
              <td className="p-3">{value(a)}</td>
              <td className="p-3">{value(b)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}