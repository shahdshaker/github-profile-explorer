"use client";

import Link from "next/link";
import { saveNote, useNotes } from "@/lib/notes";

export default function NotesList() {
  const entries = Object.entries(useNotes());
  if (entries.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xl font-bold">Your notes ({entries.length})</h2>
      <ul className="space-y-3">
        {entries.map(([target, text]) => (
          <li
            key={target}
            className="rounded-xl border border-[#30363d] bg-[#161b22] p-4"
          >
            <Link
              href={`/user?username=${target.split("/")[0]}`}
              className="font-bold text-[#58a6ff] hover:underline"
            >
              {target}
            </Link>
            <p className="whitespace-pre-wrap break-words">{text}</p>
            <button
              onClick={() => saveNote(target, "")}
              className="mt-2 text-sm text-red-400"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}