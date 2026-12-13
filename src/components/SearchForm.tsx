"use client";

import { useActionState } from "react";
import { searchUser, type SearchState } from "@/app/actions";

const initialState: SearchState = { error: "", username: "" };

export default function SearchForm() {
  const [state, formAction, pending] = useActionState(
    searchUser,
    initialState,
  );

  return (
    <form action={formAction} className="mt-10 w-full">
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <input
          name="username"
          defaultValue={state.username}
          placeholder="Enter a GitHub username..."
          aria-label="GitHub username"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "search-error" : undefined}
          required
          maxLength={39}
          className={`min-w-0 flex-1 rounded-xl border bg-[#161b22] px-5 py-4 text-white outline-none transition placeholder:text-gray-500 focus:ring-2 ${
            state.error
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-[#30363d] focus:border-green-500 focus:ring-green-500/20"
          }`}
        />

        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-green-600 px-7 py-4 font-semibold text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Searching..." : "Explore Profile →"}
        </button>
      </div>

      {state.error && (
        <p
          id="search-error"
          role="alert"
          className="mt-3 text-center text-sm text-red-400"
        >
          {state.error}
        </p>
      )}
    </form>
  );
}