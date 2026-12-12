"use client";

import { useState } from "react";
import { SparklesIcon } from "@/components/Icons";

export default function AiSummary({ username }: { username: string }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function summarize() {
    setLoading(true);
    setText("");
    setError("");

    try {
      const res = await fetch(
        `/api/summary?username=${encodeURIComponent(username)}`,
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate AI summary.");
      }

      setText(data.summary ?? "No summary was returned.");
    } catch (caught) {
      // A TypeError from fetch means the request never reached the server
      setError(
        caught instanceof TypeError
          ? "Could not connect. Check your internet connection and try again."
          : caught instanceof Error
            ? caught.message
            : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[#8957e5]/40 bg-[#161b22] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#a371f7]">
            <SparklesIcon className="h-5 w-5" />
            <h2 className="text-lg font-semibold text-white">
              AI Profile Summary
            </h2>
          </div>

          <p className="mt-1 text-sm text-gray-400">
            Get AI-powered insights about the GitHub profile of @{username}.
          </p>
        </div>

        <button
          type="button"
          onClick={summarize}
          disabled={loading}
          className="rounded-xl bg-[#8957e5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a371f7] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Generate Summary →"}
        </button>
      </div>

      {loading && (
        <div
          className="mt-5 rounded-xl border border-[#30363d] bg-[#0d1117] p-5"
          role="status"
        >
          <p className="animate-pulse text-sm text-gray-400">
            Analyzing GitHub profile and generating insights...
          </p>
        </div>
      )}

      {error && !loading && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {error}
        </p>
      )}

      {text && !loading && (
        <div
          className="mt-5 rounded-xl border border-[#30363d] bg-[#0d1117] p-5"
          aria-live="polite"
        >
          <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-[#a371f7]">
            <SparklesIcon className="h-4 w-4" />
            AI Analysis
          </h3>

          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-300">
            {text}
          </p>
        </div>
      )}
    </section>
  );
}