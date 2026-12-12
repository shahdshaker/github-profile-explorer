
"use client";

import Link from "next/link";
import { saveNote, useNotes } from "@/lib/notes";

export default function NotesList() {
  const notes = useNotes();
  const entries = Object.entries(notes);

  if (entries.length === 0) return null;

  return (
    <section className="mt-12">
      <div className="mb-5">
        <h2 className="text-xl font-semibold">Your Saved Notes</h2>
        <p className="mt-1 text-sm text-gray-400">
          Your notes about GitHub profiles and repositories.
        </p>
      </div>

      <ul className="space-y-3">
        {entries.map(([target, text]) => {
          const owner = target.split("/")[0];
          const isRepoNote = target.includes("/");

          return (
            <li
              key={target}
              className="rounded-2xl border border-[#30363d] bg-[#161b22] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/user?username=${encodeURIComponent(owner)}`}
                  className="break-all font-semibold text-blue-400 transition hover:text-blue-300 hover:underline"
                >
                  {isRepoNote ? target : `@${owner}`}
                </Link>

                <span className="rounded-full border border-[#30363d] px-3 py-1 text-xs text-gray-400">
                  {isRepoNote ? "Repository note" : "Profile note"}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-300">
                {text}
              </p>

              <button
                type="button"
                onClick={() => saveNote(target, "")}
                className="mt-4 text-sm text-red-400 transition hover:text-red-300"
                aria-label={`Delete note for ${target}`}
              >
                Delete note
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
