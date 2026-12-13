"use client";

import { useEffect, useState } from "react";
import DeleteNoteButton from "@/components/DeleteNoteButton";
import { NoteIcon } from "@/components/Icons";
import { saveNote, useNotes } from "@/lib/notes";

type Status = "" | "saved" | "removed" | "failed";

export default function NoteBox({ target }: { target: string }) {
  const saved = useNotes()[target] ?? "";
  const [status, setStatus] = useState<Status>("");

  // Hide the confirmation after a few seconds
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <div className="mt-3">
      {saved && (
        <div className="mb-2 rounded-lg border border-[#30363d] bg-[#0d1117] p-3">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#58a6ff]">
            <NoteIcon className="h-3.5 w-3.5" />
            Your note
          </p>
          <p className="whitespace-pre-wrap break-words text-sm text-gray-300">
            {saved}
          </p>
          <div className="mt-2">
            <DeleteNoteButton target={target} />
          </div>
        </div>
      )}

      <details>
        <summary className="flex cursor-pointer items-center gap-1.5 text-sm text-[#58a6ff]">
          <NoteIcon />
          {saved ? "Edit note" : "Add note"}
        </summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = String(
              new FormData(e.currentTarget).get("note"),
            ).trim();
            const ok = saveNote(target, text);
            setStatus(!ok ? "failed" : text ? "saved" : "removed");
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
          <div className="mt-2 flex items-center gap-3">
            <button className="rounded-lg bg-[#238636] px-3 py-1 text-sm font-semibold text-white">
              Save note
            </button>

            <span role="status" aria-live="polite" className="text-sm">
              {status === "saved" && (
                <span className="text-green-400">Note saved</span>
              )}
              {status === "removed" && (
                <span className="text-gray-400">Note removed</span>
              )}
              {status === "failed" && (
                <span className="text-red-400">
                  Could not save the note in this browser.
                </span>
              )}
            </span>
          </div>
        </form>
      </details>
    </div>
  );
}