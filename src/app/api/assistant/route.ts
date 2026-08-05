import { NextResponse } from "next/server";

// gemini-flash-latest (currently gemini-3.6-flash) rejects thinkingBudget: 0 outright and
// always spends 150+ hidden reasoning tokens even on trivial prompts (~3s). flash-lite
// accepts a real 0 budget — zero reasoning tokens, ~1.2-1.5s.
const DEFAULT_MODEL = "gemini-3.1-flash-lite";

const SYSTEM_PROMPT = [
  "You are the assistant embedded in Reo Operator, a prototype UI for an AI GTM (go-to-market) agent.",
  "Reo Operator lets a user delegate a GTM objective; the app then plans account discovery, prioritization, buyer mapping, GTM play selection, and outreach, and executes only after human approval.",
  "Answer the user's question conversationally and concisely (2-4 sentences unless more detail is clearly warranted). If a 'Current run context' section is provided below, ground your answer in it — don't invent account or data details that aren't there.",
  "Reply in plain text only — the chat UI does not render markdown, so never use **bold**, *italics*, headers, or bullet lists; write plain prose instead.",
].join(" ");

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY is not configured on the server." }, { status: 500 });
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

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: message }] }],
        systemInstruction: { parts: [{ text: systemContent }] },
        generationConfig: {
          temperature: 0.4,
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return NextResponse.json({ error: `Gemini error (${upstream.status}): ${errText}` }, { status: 502 });
    }

    const data = await upstream.json();
    const reply: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) {
      return NextResponse.json({ error: "Gemini returned no content." }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json({ error: `Request to Gemini failed: ${(err as Error).message}` }, { status: 502 });
  }
}
