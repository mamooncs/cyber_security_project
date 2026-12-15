const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PUBLIC_DIR = __dirname;
const PREFERRED_PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

// Simple in-memory fixed-window rate limiter for /api/health (defensive example)
const RATE_LIMIT_MAX = 5;
const RATE_WINDOW_MS = 10_000;
const clientBuckets = new Map();

function checkRateLimit(clientKey) {
  const now = Date.now();
  const entry = clientBuckets.get(clientKey);
  if (!entry || now - entry.windowStart >= RATE_WINDOW_MS) {
    const fresh = { windowStart: now, count: 1 };
    clientBuckets.set(clientKey, fresh);
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1, resetInMs: RATE_WINDOW_MS };
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return {
      allowed: false,
      remaining: 0,
      resetInMs: Math.max(0, RATE_WINDOW_MS - (now - entry.windowStart)),
    };
  }
  entry.count += 1;
  return {
    allowed: true,
    remaining: RATE_LIMIT_MAX - entry.count,
    resetInMs: Math.max(0, RATE_WINDOW_MS - (now - entry.windowStart)),
  };
}

function resolveSafeStaticPath(urlPathname) {
  const cleanPath = urlPathname === "/" ? "/index.html" : urlPathname;
  const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== path.join(PUBLIC_DIR, "index.html")) {
    return null;
  }
  const ext = path.extname(resolved).toLowerCase();
  if (!MIME_TYPES[ext] || path.basename(resolved) === "server.js") {
    return null;
  }
  return resolved;
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || "/", "http://127.0.0.1");

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (reqUrl.pathname === "/api/health" && req.method === "GET") {
    const clientIp = req.socket.remoteAddress || "local";
    const status = checkRateLimit(clientIp);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("X-RateLimit-Limit", String(RATE_LIMIT_MAX));
    res.setHeader("X-RateLimit-Remaining", String(status.remaining));

    if (!status.allowed) {
      res.writeHead(429);
      res.end(
        JSON.stringify({
          status: "rate_limited",
          message: "HTTP 429: Too many requests in 10s window (defensive rate limit active).",
          retryAfterSeconds: Math.ceil(status.resetInMs / 1000),
        })
      );
      return;
    }

    res.writeHead(200);
    res.end(
      JSON.stringify({
        status: "healthy",
        remainingInWindow: status.remaining,
        windowLimit: RATE_LIMIT_MAX,
      })
    );
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const filePath = resolveSafeStaticPath(reqUrl.pathname);
  if (!filePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(data);
  });
});

// Defensive server timeouts against slowloris / idle connection exhaustion
server.headersTimeout = 10_000;
server.requestTimeout = 15_000;

function startListening(port) {
  server.listen(port, "127.0.0.1", () => {
    const addr = server.address();
    console.log(`Presentation server running at http://localhost:${addr.port}`);
  });
}

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    startListening(0);
    return;
  }
  console.error(err);
  process.exit(1);
});

startListening(PREFERRED_PORT);
