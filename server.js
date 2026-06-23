const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3001;
const API_KEY = process.env.GEMINI_API_KEY;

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
  let filePath = req.url === "/" ? "index.html" : req.url.slice(1);
  filePath = path.join(__dirname, filePath);

  fs.readFile(filePath, function (error, content) {
    if (error) {
      res.writeHead(404);
      res.end("File not found");
      return;
    }

    const ext = path.extname(filePath);

    const types = {
      ".html": "text/html",
      ".css": "text/css",
      ".js": "text/javascript"
    };

    res.writeHead(200, {
      "Content-Type": types[ext] || "text/plain"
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
  console.log("DevCollab running at http://localhost:3001");
});
