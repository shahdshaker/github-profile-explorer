"use client";

import { NoteIcon } from "@/components/Icons";
import { saveNote, useNotes } from "@/lib/notes";

export default function NoteBox({ target }: { target: string }) {
  const saved = useNotes()[target] ?? "";

  return (
    <details className="mt-3">
      <summary className="flex cursor-pointer items-center gap-1.5 text-sm text-[#58a6ff]">
        <NoteIcon />
        {saved ? "Note saved (edit)" : "Add note"}
      </summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          saveNote(target, String(data.get("note")));
        }}
        className="mt-2"
      >
        <textarea
          key={saved}
          name="note"
          defaultValue={saved}
          aria-label={`Note about ${target}`}
          rows={3}
          className="w-full rounded-lg border border-[#30363d] bg-[#0d1117] p-2"
        />
        <button className="rounded-lg bg-[#238636] px-3 py-1 text-sm font-semibold text-white">
          Save note
        </button>
      </form>
    </details>
  );
}