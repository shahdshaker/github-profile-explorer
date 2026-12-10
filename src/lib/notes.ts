import { useSyncExternalStore } from "react";

const KEY = "notes";
const EVENT = "notes-change";

// Keys are "username" for profiles and "username/repo" for repositories
export type Notes = Record<string, string>;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readRaw() {
  try {
    return localStorage.getItem(KEY) ?? "{}";
  } catch {
    return "{}";
  }
}

function parse(raw: string): Notes {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function useNotes() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "{}");
  return parse(raw);
}

export function saveNote(target: string, text: string) {
  const notes = parse(readRaw());
  if (text.trim()) notes[target] = text.trim();
  else delete notes[target];

  try {
    localStorage.setItem(KEY, JSON.stringify(notes));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    alert("Could not save the note in this browser.");
  }
}