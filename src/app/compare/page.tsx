import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import {
  COMMIT_WEEKS,
  getUserStats,
  type UserStats,
} from "@/lib/github";

type Props = {
  searchParams: Promise<{ first?: string; second?: string }>;
};

const inputClass =
  "min-w-0 flex-1 rounded-xl border border-[#30363d] bg-[#0d1117] px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:border-blue-500 focus:outline-none";

export default function ComparePage({ searchParams }: Props) {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-8 sm:px-8">
      <header className="flex items-center justify-between">
        <Link
          href="/"
          className="text-sm text-gray-400 transition hover:text-white"
        >
          ← Back to Home
        </Link>

        <span className="text-sm font-semibold text-green-400">
          GitHub Explorer
        </span>
      </header>

      <section className="mx-auto mt-12 max-w-2xl text-center">
        <span className="text-sm font-medium text-green-400">
          Developer Comparison
        </span>

        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Compare GitHub Profiles
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-400">
          Compare repositories, followers, stars, programming languages,
          and recent contribution activity.
        </p>

        <Form
          action="/compare"
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <input
            name="first"
            placeholder="First GitHub username"
            aria-label="First GitHub username"
            required
            maxLength={39}
            className={inputClass}
          />

          <input
            name="second"
            placeholder="Second GitHub username"
            aria-label="Second GitHub username"
            required
            maxLength={39}
            className={inputClass}
          />

          <button
            type="submit"
            className="rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-500"
          >
            Compare →
          </button>
        </Form>
      </section>

      <Suspense
        fallback={
          <p className="mt-10 text-center text-sm text-gray-400">
            Loading comparison...
          </p>
        }
      >
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ searchParams }: Props) {
  const params = await searchParams;

  const first = params.first?.trim().toLowerCase() ?? "";
  const second = params.second?.trim().toLowerCase() ?? "";

  if (!first || !second) return null;

  const valid = /^[a-z\d-]{1,39}$/;

  if (!valid.test(first) || !valid.test(second)) {
    return (
      <p className="mt-8 text-center text-sm text-red-400">
        Please enter valid GitHub usernames.
      </p>
    );
  }

  if (first === second) {
    return (
      <p className="mt-8 text-center text-sm text-yellow-400">
        Please enter two different GitHub usernames.
      </p>
    );
  }

  let a: UserStats | null;
  let b: UserStats | null;

  try {
    [a, b] = await Promise.all([
      getUserStats(first),
      getUserStats(second),
    ]);
  } catch {
    return (
      <p className="mt-8 text-center text-sm text-red-400">
        Could not load the comparison. Please try again later.
      </p>
    );
  }

  if (!a || !b) {
    const missing = [...(a ? [] : [first]), ...(b ? [] : [second])];

    return (
      <div className="mt-8 text-center text-sm">
        <p className="text-red-400">
          No GitHub user found with the{" "}
          {missing.length > 1 ? "usernames" : "username"}{" "}
          <span className="font-semibold">
            {missing.map((name) => `@${name}`).join(" and ")}
          </span>
          .
        </p>
        <p className="mt-1 text-gray-500">
          Comparison works for personal accounts, not organizations.
        </p>
      </div>
    );
  }

  const rows: [string, (u: UserStats) => string | number][] = [
    ["Public repositories", (u) => u.repos],
    ["Followers", (u) => u.followers],
    ["Stars (top 100 repos)", (u) => u.stars],
    ["Top programming language", (u) => u.topLanguage],
    [`Commits (last ${COMMIT_WEEKS} weeks)`, (u) => u.commits],
    [
      "Average commits per week",
      (u) => (u.commits / COMMIT_WEEKS).toFixed(1),
    ],
  ];

  return (
    <section className="mt-12">
      <div className="mb-5">
        <h2 className="text-xl font-semibold">Comparison Results</h2>
        <p className="mt-1 text-sm text-gray-400">
          A side-by-side look at both developers.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#30363d] bg-[#161b22]">
        <table className="w-full min-w-[520px] text-left">
          <thead>
            <tr className="border-b border-[#30363d]">
              <th className="p-4 text-sm font-medium text-gray-400">
                Metric
              </th>
              <th className="p-4 text-sm font-semibold text-green-400">
                @{a.login}
              </th>
              <th className="p-4 text-sm font-semibold text-blue-400">
                @{b.login}
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map(([label, value]) => (
              <tr
                key={label}
                className="border-b border-[#30363d] last:border-0"
              >
                <td className="p-4 text-sm text-gray-400">{label}</td>
                <td className="p-4 text-sm font-medium">{value(a)}</td>
                <td className="p-4 text-sm font-medium">{value(b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs leading-5 text-gray-500">
        Note: Star counts and top languages are calculated from the top
        100 public repositories returned by GitHub. Commit averages are
        based on the last {COMMIT_WEEKS} weeks.
      </p>
    </section>
  );
}