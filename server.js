const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3001;
const API_KEY = process.env.GEMINI_API_KEY;
const DIST_DIR = path.join(__dirname, "dist");

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json"
  });

  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise(function (resolve) {
    let body = "";

    req.on("data", function (chunk) {
      body += chunk;
    });

    req.on("end", function () {
      resolve(body);
    });
  });
}

function serveFile(req, res) {
  const requestedPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const safePath = requestedPath === "/" ? "/index.html" : requestedPath;
  const filePath = path.resolve(DIST_DIR, "." + safePath);

  if (!filePath.startsWith(DIST_DIR + path.sep) && filePath !== path.join(DIST_DIR, "index.html")) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, function (error, content) {
    if (error) {
      fs.readFile(path.join(DIST_DIR, "index.html"), function (fallbackError, fallbackContent) {
        if (fallbackError) {
          res.writeHead(404);
          res.end("Frontend build not found. Run npm run build first.");
          return;
        }
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(fallbackContent);
      });
      return;
    }

    const ext = path.extname(filePath);
    const types = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".svg": "image/svg+xml",
      ".json": "application/json"
    };

    res.writeHead(200, {
      "Content-Type": types[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable"
    });

    res.end(content);
  });
}

async function reviewCode(req, res) {
  if (!API_KEY) {
    sendJson(res, 500, {
      error: "Missing Gemini API key. Set GEMINI_API_KEY first."
    });
    return;
  }

  try {
    const body = await readBody(req);
    const data = JSON.parse(body);

    const prompt = `
You are DevCollab, a senior developer reviewing code for a beginner.

Language: ${data.language}
Review type: ${data.reviewType}

Review this code with:
1. Quick Summary
2. Bugs or Risks
3. Improvements
4. Better Version
5. What to Learn Next

Be clear, practical, and beginner-friendly.

Code:
${data.code}
`;

    const apiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ]
        })
      }
    );

    const result = await apiResponse.json();

    if (!apiResponse.ok) {
      sendJson(res, 500, {
        error: result.error?.message || "Gemini API request failed."
      });
      return;
    }

    const review =
      result.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Gemini did not return a review.";

    sendJson(res, 200, {
      review: review
    });
  } catch (error) {
    sendJson(res, 500, {
      error: error.message
    });
  }
}


async function executeCode(req, res) {
  try {
    const rawBody = await readBody(req);
    if (rawBody.length > 50000) {
      sendJson(res, 413, { error: "Request is too large. Keep code and test input within the size limit." });
      return;
    }

    const data = JSON.parse(rawBody);
    const languageMap = {
      javascript: { language: "javascript", filename: "main.js" },
      python: { language: "python", filename: "main.py" },
      java: { language: "java", filename: "Main.java" },
      cpp: { language: "c++", filename: "main.cpp" }
    };
    const runtime = languageMap[data.language];

    if (!runtime) {
      sendJson(res, 400, { error: "Execution is supported for JavaScript, Python, Java and C++ only." });
      return;
    }
    if (typeof data.code !== "string" || !data.code.trim() || data.code.length > 30000) {
      sendJson(res, 400, { error: "Add code to run (maximum 30,000 characters)." });
      return;
    }
    if (!Array.isArray(data.testCases) || data.testCases.length < 1 || data.testCases.length > 5) {
      sendJson(res, 400, { error: "Provide between 1 and 5 test cases." });
      return;
    }

    const endpoint = process.env.PISTON_API_URL || "https://emkc.org/api/v2/piston/execute";
    const results = [];

    for (const test of data.testCases) {
      const stdin = typeof test.input === "string" ? test.input : "";
      if (stdin.length > 3000) {
        sendJson(res, 400, { error: "Each test input must be 3,000 characters or less." });
        return;
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 18000);
      let payload;

      try {
        const pistonResponse = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            language: runtime.language,
            version: "*",
            files: [{ name: runtime.filename, content: data.code }],
            stdin,
            compile_timeout: 10000,
            run_timeout: 3000,
            compile_memory_limit: -1,
            run_memory_limit: 128000000
          })
        });
        payload = await pistonResponse.json();
        if (!pistonResponse.ok) {
          const message = payload.message || payload.error || "The code runner rejected this request.";
          results.push({ passed: false, stdout: "", stderr: message, compileOutput: "", message });
          break;
        }
      } catch (error) {
        const message = error.name === "AbortError"
          ? "Code execution timed out. Try a smaller or faster program."
          : "The external code runner is currently unavailable. Please try again later.";
        results.push({ passed: false, stdout: "", stderr: message, compileOutput: "", message });
        break;
      } finally {
        clearTimeout(timeout);
      }

      const compile = payload.compile || null;
      const run = payload.run || {};
      const compileOutput = compile ? (compile.output || [compile.stdout, compile.stderr].filter(Boolean).join("\n")) : "";
      const stdout = run.stdout || "";
      const stderr = run.stderr || "";
      const compileFailed = compile && (compile.code !== 0 || compile.signal);
      const runFailed = run.code !== 0 || run.signal;
      const expected = typeof test.expected === "string" ? test.expected.trim() : "";
      const actual = stdout.trim();
      const passed = !compileFailed && !runFailed && actual === expected;

      results.push({
        passed,
        stdout,
        stderr,
        compileOutput,
        exitCode: run.code,
        message: compileFailed ? "Compilation failed." : runFailed ? "Program exited with an error." : passed ? "Output matches expected output." : "Output does not match the expected output."
      });

      if (compileFailed) break;
    }

    const passed = results.filter((result) => result.passed).length;
    sendJson(res, 200, {
      results,
      summary: { total: data.testCases.length, passed, failed: data.testCases.length - passed }
    });
  } catch (error) {
    sendJson(res, 400, { error: "Invalid execution request: " + error.message });
  }
}

const server = http.createServer(function (req, res) {
  if (req.method === "POST" && req.url === "/api/review") {
    reviewCode(req, res);
    return;
  }

  if (req.method === "POST" && req.url === "/api/execute") {
    executeCode(req, res);
    return;
  }

  serveFile(req, res);
});

server.listen(PORT, function () {
  console.log("DevCollab running at http://localhost:" + PORT);
});
