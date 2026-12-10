import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const schema = z.object({
  code: z.string().min(1).max(30000),
  language: z.string().min(1).max(30),
  reviewType: z.string().max(80).default("Interview-ready")
});

export async function POST(request: NextRequest) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Gemini is not configured. Add GEMINI_API_KEY to the server environment." },
      { status: 503 }
    );
  }

  try {
    const raw = await request.text();
    if (raw.length > 40000) {
      return NextResponse.json({ error: "Request too large. Keep code under 30,000 characters." }, { status: 413 });
    }

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please provide valid code and language." }, { status: 400 });
    }

    const { code, language, reviewType } = parsed.data;
    const prompt = `You are DevCollab, a senior software engineer and patient coding mentor.
Review mode: ${reviewType}. Language: ${language}.
Give practical, accurate, beginner-friendly feedback. Use these sections:
## 1. Quick summary
## 2. Bugs and edge cases
## 3. Correctness and security
## 4. Time and space complexity
## 5. Improvements
## 6. Suggested corrected code (only if a real issue exists; preserve the language)
## 7. What to learn next
Do not claim code was executed. Clearly label assumptions. Use concise examples.
Code:
\`\`\`${language}
${code}
\`\`\``;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 4096,
            thinkingConfig: { thinkingLevel: "MEDIUM" }
          }
        }),
        signal: AbortSignal.timeout(45000)
      }
    );

    const payload = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: payload.error?.message || "Gemini request failed." },
        { status: response.status }
      );
    }

    const review = payload.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("\n")
      .trim();

    if (!review) {
      return NextResponse.json({ error: "The AI reviewer returned an empty response. Try again." }, { status: 502 });
    }

    return NextResponse.json({ review });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "AI review timed out. Please try again."
      : "Unable to complete the AI review.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
