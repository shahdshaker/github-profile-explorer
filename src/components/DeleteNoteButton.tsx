"use client";

import { useState } from "react";
import { saveNote } from "@/lib/notes";

export default function DeleteNoteButton({ target }: { target: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="text-sm text-red-400 transition hover:text-red-300"
        aria-label={`Delete note for ${target}`}
      >
        Delete note
      </button>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-label="Confirm note deletion"
      className="mt-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3"
    >
      <p className="text-sm font-semibold text-red-300">
        Delete this note?
      </p>
      <p className="mt-1 text-sm text-gray-300">
        This action cannot be undone.
      </p>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="rounded-lg border border-[#30363d] px-3 py-1 text-sm text-gray-300 transition hover:border-gray-400"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => {
            saveNote(target, "");
            setConfirming(false);
          }}
          className="rounded-lg bg-red-600 px-3 py-1 text-sm font-semibold text-white transition hover:bg-red-500"
        >
          Yes, delete
        </button>
      </div>
    </div>
  );
}