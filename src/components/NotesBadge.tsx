"use client";

import Link from "next/link";
import { NoteIcon } from "@/components/Icons";
import { useNotes } from "@/lib/notes";

export default function NotesBadge() {
  const count = Object.keys(useNotes()).length;
  if (count === 0) return null;

  return (
    <Link
      href="#notes"
      className="flex items-center gap-1.5 rounded-lg border border-[#30363d] px-3 py-2 text-sm text-[#58a6ff] transition hover:border-[#58a6ff]"
    >
      <NoteIcon />
      Notes ({count})
    </Link>
  );
}