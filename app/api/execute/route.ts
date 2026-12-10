import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
export const runtime = "nodejs";
const schema = z.object({
 language: z.enum(["javascript","python","java","cpp"]),
 code: z.string().min(1).max(30000),
 testCases: z.array(z.object({ id: z.number(), input: z.string().max(3000), expected: z.string().max(3000) })).min(1).max(5)
});
const runtimes = {
 javascript: { language: "javascript", filename: "main.js" },
 python: { language: "python", filename: "main.py" },
 java: { language: "java", filename: "Main.java" },
 cpp: { language: "c++", filename: "main.cpp" }
} as const;
export async function POST(request: NextRequest) {
 try {
  const raw = await request.text();
  if (raw.length > 50000) return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  const parsed = schema.safeParse(JSON.parse(raw));
  if (!parsed.success) return NextResponse.json({ error: "Invalid code or test cases. Use 1–5 test cases." }, { status: 400 });
  const { language, code, testCases } = parsed.data;
  const runtime = runtimes[language];
  const endpoint = process.env.PISTON_API_URL || "https://emkc.org/api/v2/piston/execute";
  const results = [];
  for (const test of testCases) {
   const response = await fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language: runtime.language, version: "*", files: [{ name: runtime.filename, content: code }], stdin: test.input, compile_timeout: 10000, run_timeout: 3000, compile_memory_limit: -1, run_memory_limit: 128000000 }),
    signal: AbortSignal.timeout(20000)
   });
   const payload = await response.json();
   if (!response.ok) {
    results.push({ id: test.id, passed: false, stdout: "", stderr: payload.message || payload.error || "Runner rejected the request.", compileOutput: "", message: "Execution service error." });
    break;
   }
   const compile = payload.compile || null;
   const run = payload.run || {};
   const compileOutput = compile ? (compile.output || [compile.stdout, compile.stderr].filter(Boolean).join("\n")) : "";
   const stdout = run.stdout || "", stderr = run.stderr || "";
   const compileFailed = Boolean(compile && (compile.code !== 0 || compile.signal));
   const runFailed = run.code !== 0 || Boolean(run.signal);
   const passed = !compileFailed && !runFailed && stdout.trim() === test.expected.trim();
   results.push({ id: test.id, passed, stdout, stderr, compileOutput, exitCode: run.code, message: compileFailed ? "Compilation failed." : runFailed ? "Program exited with an error." : passed ? "Output matches expected output." : "Output does not match expected output." });
   if (compileFailed) break;
  }
  const passed = results.filter(result => result.passed).length;
  return NextResponse.json({ results, summary: { total: testCases.length, passed, failed: testCases.length - passed } });
 } catch (error) {
  const message = error instanceof Error && error.name === "TimeoutError" ? "Execution timed out. Try a smaller program." : "The code runner is unavailable. Please retry.";
  return NextResponse.json({ error: message }, { status: 502 });
 }
}