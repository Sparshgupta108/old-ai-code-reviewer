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

const server = http.createServer(function (req, res) {
  if (req.method === "POST" && req.url === "/api/review") {
    reviewCode(req, res);
    return;
  }

  serveFile(req, res);
});

server.listen(PORT, function () {
  console.log("DevCollab running at http://localhost:" + PORT);
});
