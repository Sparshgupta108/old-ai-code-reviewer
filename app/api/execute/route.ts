import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const schema = z.object({
  language: z.enum(["javascript", "python", "java", "cpp"]),
  code: z.string().min(1).max(30000),
  testCases: z.array(
    z.object({
      id: z.number(),
      input: z.string().max(3000),
      expected: z.string().max(3000)
    })
  ).min(1).max(5)
});

type WandboxCompiler = {
  name: string;
  language: string;
  version?: string;
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9+#]/g, "");
}

function matchesLanguage(compiler: WandboxCompiler, language: string) {
  const actual = normalize(compiler.language || "");
  if (language === "javascript") return actual.includes("javascript") || actual === "nodejs";
  if (language === "python") return actual === "python" || actual.startsWith("python");
  if (language === "java") return actual === "java";
  return actual === "c++" || actual === "cpp";
}

export async function POST(request: NextRequest) {
  try {
    const raw = await request.text();
    if (raw.length > 50000) {
      return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    }

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid code or test cases. Use 1–5 test cases." }, { status: 400 });
    }

    const { language, code, testCases } = parsed.data;
    const baseUrl = (process.env.WANDBOX_API_URL || "https://wandbox.org/api").replace(/\/$/, "");

    // Resolve current compiler IDs from Wandbox rather than hard-coding versions that can disappear.
    const catalogResponse = await fetch(`${baseUrl}/list.json`, {
      signal: AbortSignal.timeout(12000),
      cache: "no-store"
    });
    if (!catalogResponse.ok) {
      return NextResponse.json({ error: "The online compiler catalog is temporarily unavailable. Please retry." }, { status: 502 });
    }

    const catalog = await catalogResponse.json() as WandboxCompiler[];
    const candidates = catalog.filter((item) => matchesLanguage(item, language));
    const compiler = candidates.find((item) => !/head|trunk|snapshot/i.test(item.name)) || candidates[0];

    if (!compiler) {
      return NextResponse.json(
        { error: `The online compiler currently has no available ${language} runtime.` },
        { status: 503 }
      );
    }

    const results = [];
    for (const test of testCases) {
      const response = await fetch(`${baseUrl}/compile.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          compiler: compiler.name,
          code,
          stdin: test.input,
          save: false
        }),
        signal: AbortSignal.timeout(25000)
      });

      const payload = await response.json();
      if (!response.ok) {
        results.push({
          id: test.id,
          passed: false,
          stdout: "",
          stderr: payload.message || payload.error || "Compiler rejected the request.",
          compileOutput: "",
          message: "Execution service error."
        });
        break;
      }

      const compileOutput = [payload.compiler_output, payload.compiler_error].filter(Boolean).join("\n").trim();
      const stdout = payload.program_output || "";
      const stderr = payload.program_error || "";
      const status = String(payload.status ?? "");
      const signal = payload.signal;
      const executionFailed = status !== "0" || Boolean(signal) || Boolean(payload.compiler_error);
      const passed = !executionFailed && stdout.trim() === test.expected.trim();

      results.push({
        id: test.id,
        passed,
        stdout,
        stderr,
        compileOutput,
        exitCode: status,
        message: executionFailed
          ? "Compilation or execution failed."
          : passed
            ? "Output matches expected output."
            : "Output does not match expected output."
      });
    }

    const passed = results.filter((result) => result.passed).length;
    return NextResponse.json({
      results,
      summary: { total: testCases.length, passed, failed: testCases.length - passed },
      runner: "Wandbox"
    });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Code execution timed out. Try a smaller program."
      : "The online code runner is unavailable. Please retry.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
