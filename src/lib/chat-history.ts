"use client";

import { useMemo, useSyncExternalStore } from "react";

const KEY = "repository-chat-history";
const EVENT = "chat-history-change";
const MAX_MESSAGES = 50;

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatHistory = Record<string, ChatMessage[]>;

const EMPTY: ChatMessage[] = [];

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

function isMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const message = value as Record<string, unknown>;

  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string"
  );
}

function parseHistory(raw: string): ChatHistory {
  try {
    const parsed: unknown = JSON.parse(raw);

    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const history: ChatHistory = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (Array.isArray(value)) history[key] = value.filter(isMessage);
    }
    return history;
  } catch {
    return {};
  }
}

export function useChatHistory(target: string): ChatMessage[] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "{}");

  // Same array between renders unless the stored data changes
  return useMemo(() => parseHistory(raw)[target] ?? EMPTY, [raw, target]);
}

export function saveChatHistory(
  target: string,
  messages: ChatMessage[],
): boolean {
  const history = parseHistory(readRaw());

  history[target] = messages.slice(-MAX_MESSAGES);

  try {
    localStorage.setItem(KEY, JSON.stringify(history));
    window.dispatchEvent(new Event(EVENT));
    return true;
  } catch {
    console.error("Could not save chat history.");
    return false;
  }
}