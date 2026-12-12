import { getSummary } from "@/lib/ai";

export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username") ?? "";

  if (!/^[a-z\d-]{1,39}$/i.test(username)) {
    return Response.json({ error: "Invalid username." }, { status: 400 });
  }

  try {
    const summary = await getSummary(username.toLowerCase());
    if (!summary) {
      return Response.json(
        { error: "Summaries are available for personal accounts only." },
        { status: 404 },
      );
    }
    return Response.json({ summary });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Could not create the summary. Try again later." },
      { status: 502 },
    );
  }
}