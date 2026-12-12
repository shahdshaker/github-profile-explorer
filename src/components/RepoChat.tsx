"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChatIcon, SparklesIcon } from "@/components/Icons";
import {
  saveChatHistory,
  useChatHistory,
  type ChatMessage,
} from "@/lib/chat-history";

type Props = {
  owner: string;
  repo: string;
};

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`rounded-xl p-3 ${
        isUser
          ? "ml-6 bg-[#1c2d41]"
          : "mr-6 border border-[#8957e5]/40 bg-[#161b22]"
      }`}
    >
      <p
        className={`mb-1 flex items-center gap-1 text-xs font-semibold ${
          isUser ? "text-gray-400" : "text-[#a371f7]"
        }`}
      >
        {!isUser && <SparklesIcon className="h-3.5 w-3.5" />}
        {isUser ? "You" : "AI Assistant"}
      </p>
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-200">
        {message.content}
      </p>
    </div>
  );
}

export default function RepoChat({ owner, repo }: Props) {
  const target = `${owner}/${repo}`;
  const messages = useChatHistory(target);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamingAnswer, setStreamingAnswer] = useState("");
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest text in view
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length, streamingAnswer]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const question = input.trim();
    if (!question || loading) return;

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: question },
    ];

    setInput("");
    setError("");
    setStreamingAnswer("");
    setLoading(true);
    saveChatHistory(target, updatedMessages);

    let answer = "";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner,
          repo,
          messages: updatedMessages.slice(-20),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || "Could not get an AI response.");
      }

      if (!response.body) {
        throw new Error("The AI response stream is unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const eventText of events) {
          const dataLines = eventText
            .split("\n")
            .filter((line) => line.startsWith("data:"))
            .map((line) => line.slice(5).trim());

          for (const data of dataLines) {
            if (!data || data === "[DONE]") continue;

            try {
              const chunk = JSON.parse(data);
              const content = chunk.choices?.[0]?.delta?.content;

              if (typeof content === "string" && content) {
                answer += content;
                setStreamingAnswer(answer);
              }
            } catch {
              // Ignore incomplete or invalid stream chunks.
            }
          }
        }
      }

      if (!answer) {
        throw new Error("The AI returned an empty response.");
      }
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
      // Save once, even if the stream stopped halfway
      if (answer) {
        saveChatHistory(target, [
          ...updatedMessages,
          { role: "assistant", content: answer },
        ]);
      }
      setStreamingAnswer("");
      setLoading(false);
    }
  }

  function clearChat() {
    if (loading) return;
    setError("");
    saveChatHistory(target, []);
  }

  return (
    <section className="mt-5 rounded-2xl border border-[#8957e5]/40 bg-[#0d1117] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-[#a371f7]">
            <ChatIcon className="h-5 w-5" />
            Ask AI about this repository
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Chat with AI about the README, files, and recent commits.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={clearChat}
            disabled={loading}
            className="shrink-0 text-xs text-red-400 hover:text-red-300 disabled:opacity-50"
          >
            Clear chat
          </button>
        )}
      </div>

      <div ref={listRef} className="mt-4 max-h-96 space-y-3 overflow-y-auto">
        {messages.length === 0 && !loading ? (
          <div className="rounded-xl border border-dashed border-[#30363d] p-5 text-center">
            <p className="text-sm text-gray-400">Ask anything about {repo}.</p>
            <p className="mt-2 text-xs text-gray-500">
              For example: What is this project about?
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <Bubble key={`${index}-${message.role}`} message={message} />
          ))
        )}

        {streamingAnswer && (
          <Bubble message={{ role: "assistant", content: streamingAnswer }} />
        )}
      </div>

      <div role="status" aria-live="polite">
        {loading && !streamingAnswer && (
          <p className="mt-3 text-xs text-[#a371f7]">AI is thinking...</p>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <form onSubmit={sendMessage} className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask about this repository..."
          aria-label="Ask a question about this repository"
          maxLength={4000}
          disabled={loading}
          className="min-w-0 flex-1 rounded-xl border border-[#30363d] bg-[#161b22] px-3 py-3 text-sm text-white placeholder:text-gray-500 focus:border-[#a371f7] focus:outline-none disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-xl bg-[#8957e5] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#a371f7] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "..." : "Send"}
        </button>
      </form>

      <p className="mt-2 text-xs text-gray-500">
        Chat history is saved in this browser for this repository.
      </p>
    </section>
  );
}