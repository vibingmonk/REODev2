import { NextResponse } from "next/server";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
// Free-tier model — this OpenRouter account has no paid credits. Override with
// the OPENROUTER_MODEL env var once credits are added (e.g. "openai/gpt-4o-mini").
const DEFAULT_MODEL = "openai/gpt-oss-20b:free";

const SYSTEM_PROMPT = [
  "You are the assistant embedded in Reo Operator, a prototype UI for an AI GTM (go-to-market) agent.",
  "Reo Operator lets a user delegate a GTM objective; the app then plans account discovery, prioritization, buyer mapping, GTM play selection, and outreach, and executes only after human approval.",
  "Answer the user's question conversationally and concisely (2-4 sentences unless more detail is clearly warranted). If a 'Current run context' section is provided below, ground your answer in it — don't invent account or data details that aren't there.",
  "Reply in plain text only — the chat UI does not render markdown, so never use **bold**, *italics*, headers, or bullet lists; write plain prose instead.",
].join(" ");

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "OPENROUTER_API_KEY is not configured on the server." }, { status: 500 });
  }

  let body: { message?: string; context?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message = body.message?.trim();
  if (!message) {
    return NextResponse.json({ error: "Missing 'message'." }, { status: 400 });
  }

  const systemContent = body.context
    ? `${SYSTEM_PROMPT}\n\nCurrent run context:\n${body.context}`
    : `${SYSTEM_PROMPT}\n\nThere is no active run right now — the user is on the home screen.`;

  try {
    const upstream = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://reo-operator.local",
        "X-Title": "Reo Operator",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
        messages: [
          { role: "system", content: systemContent },
          { role: "user", content: message },
        ],
        temperature: 0.4,
        // gpt-oss defaults to verbose hidden reasoning even for trivial prompts
        // (~150 reasoning tokens, ~9.5s) — "low" cuts that to ~6 tokens, ~1.9s.
        reasoning: { effort: "low" },
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return NextResponse.json({ error: `OpenRouter error (${upstream.status}): ${errText}` }, { status: 502 });
    }

    const data = await upstream.json();
    const reply: string | undefined = data?.choices?.[0]?.message?.content;
    if (!reply) {
      return NextResponse.json({ error: "OpenRouter returned no content." }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json({ error: `Request to OpenRouter failed: ${(err as Error).message}` }, { status: 502 });
  }
}
