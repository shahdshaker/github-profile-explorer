"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/github";

export type SearchState = { error: string; username: string };

export async function searchUser(
  _previous: SearchState,
  formData: FormData,
): Promise<SearchState> {
  const username = String(formData.get("username") ?? "").trim();

  if (!/^[a-z\d-]{1,39}$/i.test(username)) {
    return {
      error:
        "Invalid username. Use only letters, numbers and hyphens (up to 39 characters).",
      username,
    };
  }

  let user;
  try {
    user = await getUser(username);
  } catch {
    return {
      error: "Could not reach GitHub right now. Please try again.",
      username,
    };
  }

  if (!user) {
    return {
      error: `No GitHub user found with the username "${username}".`,
      username,
    };
  }

  redirect(`/user?username=${encodeURIComponent(user.login)}`);
}