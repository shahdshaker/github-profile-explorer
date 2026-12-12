"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-xl p-8 text-center">
      <div className="rounded-2xl border border-[#30363d] bg-[#161b22] p-8">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-gray-400">
          We could not reach GitHub right now. Please try again in a moment.
        </p>
        <button
          onClick={reset}
          className="mt-5 rounded-lg bg-[#238636] px-4 py-2 font-semibold text-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}