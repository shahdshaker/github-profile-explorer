import { useSyncExternalStore } from "react";

const KEY = "notes";
const EVENT = "notes-change";

// Keys are "username" for profiles and "username/repo" for repositories
export type Notes = Record<string, string>;

function subscribe(onChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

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
    const result = JSON.parse(raw);

    if (result && typeof result === "object" && !Array.isArray(result)) {
      return result as Notes;
    }

    return {};
  } catch {
    return {};
  }
}

export function useNotes() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "{}");

  return parse(raw);
}

// Returns true when the browser accepted the change
export function saveNote(target: string, text: string): boolean {
  const notes = parse(readRaw());
  const cleanedText = text.trim();

  if (cleanedText) {
    notes[target] = cleanedText;
  } else {
    delete notes[target];
  }

  try {
    localStorage.setItem(KEY, JSON.stringify(notes));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    return false;
  }
}