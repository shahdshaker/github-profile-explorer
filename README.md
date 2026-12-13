# GitHub Profile Explorer

A Next.js app for exploring GitHub profiles. Search for a user, browse their repositories, compare two developers, and get AI-powered insights.

**Live demo:** https://github-profile-explorer-ai.vercel.app

## Features

- **Profile search:** enter a username to see the avatar, bio, followers, following, and public repository count.
- **Repository list:** paginated (30 per page) with description, language, stars, and forks.
- **Compare two users:** repositories, followers, stars, top language, and commit frequency over the last 12 weeks.
- **AI profile summary:** the app calculates the statistics, and an LLM summarizes strengths and suggestions from them.
- **AI repository chat:** ask questions about a repository. Answers are grounded in its README, file structure, and recent commits. Responses stream in, and the history is saved per repository.
- **Notes:** save notes about a profile or a repository. All notes are shown on the home page.

## Tech stack

- Next.js (App Router) and TypeScript
- Tailwind CSS
- GitHub REST and GraphQL APIs
- Groq API (`openai/gpt-oss-120b`) for the AI features
- Deployed on Vercel

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the project root:

```bash
GITHUB_TOKEN=your_github_token
GROQ_API_KEY=your_groq_api_key
```

- `GITHUB_TOKEN`: a fine-grained personal access token with public repository read access. It raises the GitHub rate limit from 60 to 5,000 requests per hour.
- `GROQ_API_KEY`: an API key from the Groq console.

3. Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Design decisions

- **Server-side API calls.** GitHub and Groq requests run on the server, so tokens never reach the browser.
- **Caching.** GitHub responses are cached for a few minutes, and AI summaries are cached for a day, which reduces API usage.
- **Parallel requests.** The profile and repositories are fetched together, and both users in a comparison are fetched at the same time.
- **One request for statistics.** Comparison metrics come from a single GraphQL query instead of many REST calls.
- **Grounded AI answers.** The chat prompt includes the repository's real data and instructs the model to say when the context is not enough. Repository text is treated as data, not as instructions.
- **Streaming.** Chat responses stream from the Groq API through a route handler to the UI.
- **Input validation.** Usernames and repository names are validated on the client and on the server.
- **Notes and chat history in `localStorage`.** They persist per browser without accounts or a database. They are not synced across devices.

## Limitations

- Comparison and AI summaries work for personal accounts, not organizations.
- Stars and top language are calculated from a user's top 100 repositories.
- Commit counts come from GitHub's contribution data for the last 12 weeks.
- The Groq free tier has request limits, so AI features may be temporarily unavailable under heavy use.