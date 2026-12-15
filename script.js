(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeBtn");

  // Theme toggle
  themeBtn.addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    root.setAttribute("data-theme", isDark ? "light" : "dark");
    themeBtn.textContent = isDark ? "Dark Mode" : "Light Mode";
  });

  // Presentation / Slide Mode
  const sections = Array.from(document.querySelectorAll(".section-block"));
  const presentBtn = document.getElementById("presentBtn");
  const slideBar = document.getElementById("slideBar");
  const slideCounter = document.getElementById("slideCounter");
  const prevSlideBtn = document.getElementById("prevSlideBtn");
  const nextSlideBtn = document.getElementById("nextSlideBtn");
  const exitSlideBtn = document.getElementById("exitSlideBtn");

  let slideMode = false;
  let currentSlide = 0;

  function renderSlideState() {
    if (!slideMode) {
      slideBar.classList.add("hidden");
      sections.forEach((sec) => sec.classList.remove("slide-hidden"));
      presentBtn.textContent = "Presentation Mode";
      return;
    }

    slideBar.classList.remove("hidden");
    presentBtn.textContent = "Exit Slides";
    sections.forEach((sec, idx) => {
      sec.classList.toggle("slide-hidden", idx !== currentSlide);
    });
    const title = sections[currentSlide].dataset.slideTitle || "";
    slideCounter.textContent = `Slide ${currentSlide + 1} of ${sections.length} — ${title}`;
    prevSlideBtn.disabled = currentSlide === 0;
    nextSlideBtn.disabled = currentSlide === sections.length - 1;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  presentBtn.addEventListener("click", () => {
    slideMode = !slideMode;
    currentSlide = 0;
    renderSlideState();
  });

  exitSlideBtn.addEventListener("click", () => {
    slideMode = false;
    renderSlideState();
  });

  prevSlideBtn.addEventListener("click", () => {
    if (currentSlide > 0) {
      currentSlide -= 1;
      renderSlideState();
    }
  });

  nextSlideBtn.addEventListener("click", () => {
    if (currentSlide < sections.length - 1) {
      currentSlide += 1;
      renderSlideState();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!slideMode) return;
    if (e.key === "ArrowRight" && currentSlide < sections.length - 1) {
      currentSlide += 1;
      renderSlideState();
    } else if (e.key === "ArrowLeft" && currentSlide > 0) {
      currentSlide -= 1;
      renderSlideState();
    } else if (e.key === "Escape") {
      slideMode = false;
      renderSlideState();
    }
  });

  // SQL Injection Conceptual Parser Visualizer (Strictly Conceptual / Non-Exploit)
  const sqliNormalBtn = document.getElementById("sqliNormalBtn");
  const sqliUnexpectedBtn = document.getElementById("sqliUnexpectedBtn");
  const unsafeQueryPreview = document.getElementById("unsafeQueryPreview");
  const safeQueryPreview = document.getElementById("safeQueryPreview");
  const unsafeTokenStrip = document.getElementById("unsafeTokenStrip");
  const safeTokenStrip = document.getElementById("safeTokenStrip");
  const unsafeOutcome = document.getElementById("unsafeOutcome");
  const safeOutcome = document.getElementById("safeOutcome");

  function renderSqliScenario(mode) {
    sqliNormalBtn.classList.toggle("active", mode === "normal");
    sqliUnexpectedBtn.classList.toggle("active", mode === "unexpected");

    if (mode === "normal") {
      unsafeQueryPreview.innerHTML =
        `<span class="tok-kw">SELECT</span> id, role <span class="tok-kw">FROM</span> users <span class="tok-kw">WHERE</span> username = <span class="tok-data">'alice'</span>;`;
      unsafeTokenStrip.innerHTML =
        `<span class="token-chip chip-cmd">Command: SELECT / FROM / WHERE</span>` +
        `<span class="token-chip chip-data">Data: "alice"</span>`;
      unsafeOutcome.textContent =
        "Result: Standard text happens to preserve the intended query structure, masking the underlying flaw.";

      safeQueryPreview.innerHTML =
        `<span class="tok-kw">SELECT</span> id, role <span class="tok-kw">FROM</span> users <span class="tok-kw">WHERE</span> username = <span class="tok-param">?</span><br>` +
        `Bound Parameter [1] = <span class="tok-data">"alice"</span>`;
      safeTokenStrip.innerHTML =
        `<span class="token-chip chip-cmd">Pre-compiled AST: SELECT ... WHERE username = ?</span>` +
        `<span class="token-chip chip-data">Literal Parameter: "alice"</span>`;
      safeOutcome.textContent =
        "Result: Query structure is fixed before input arrives; parameter is matched strictly as a literal string.";
    } else {
      unsafeQueryPreview.innerHTML =
        `<span class="tok-kw">SELECT</span> id, role <span class="tok-kw">FROM</span> users <span class="tok-kw">WHERE</span> username = <span class="tok-warn">&lt;untrusted input altering query syntax&gt;</span>;`;
      unsafeTokenStrip.innerHTML =
        `<span class="token-chip chip-cmd">Command: SELECT / FROM / WHERE</span>` +
        `<span class="token-chip chip-mixed">Boundary Failure: Input interpreted as SQL logic</span>`;
      unsafeOutcome.textContent =
        "Result: Because code and data share one string, special syntax characters in input can reshape the query's AST.";

      safeQueryPreview.innerHTML =
        `<span class="tok-kw">SELECT</span> id, role <span class="tok-kw">FROM</span> users <span class="tok-kw">WHERE</span> username = <span class="tok-param">?</span><br>` +
        `Bound Parameter [1] = <span class="tok-data">"&lt;raw literal text&gt;"</span>`;
      safeTokenStrip.innerHTML =
        `<span class="token-chip chip-cmd">Pre-compiled AST: Locked</span>` +
        `<span class="token-chip chip-data">Literal Parameter Only (Never Parsed as SQL)</span>`;
      safeOutcome.textContent =
        "Result: Safe! The database engine treats any special syntax inside the parameter purely as plain text data.";
    }
  }

  sqliNormalBtn.addEventListener("click", () => renderSqliScenario("normal"));
  sqliUnexpectedBtn.addEventListener("click", () => renderSqliScenario("unexpected"));
  renderSqliScenario("normal");

  // Defensive Code Snippets Tabs
  // Defensive SQLi Code Snippets Tabs
  const snippets = {
    python: `# Python (sqlite3) — Parameterized Query + Allow-list Sorting
ALLOWED_SORT_COLUMNS = {"username": "username", "created": "created_at"}

def find_user(conn, submitted_username: str, sort_key: str = "username"):
    if not isinstance(submitted_username, str) or len(submitted_username) > 64:
        raise ValueError("Invalid username input")

    order_column = ALLOWED_SORT_COLUMNS.get(sort_key, "username")
    query = f"SELECT id, role FROM users WHERE username = ? ORDER BY {order_column} ASC"

    cursor = conn.cursor()
    cursor.execute(query, (submitted_username,))
    return cursor.fetchone()`,
    node: `// Node.js (pg) — Parameterized Query + Input Bounds
const ALLOWED_ROLES = new Set(["student", "faculty", "guest"]);

async function getAccountProfile(pool, username, roleFilter) {
  if (typeof username !== "string" || username.length > 64) {
    throw new Error("Invalid username length");
  }
  const safeRole = ALLOWED_ROLES.has(roleFilter) ? roleFilter : "student";

  const sql = "SELECT id, username, role FROM users WHERE username = $1 AND role = $2";
  const { rows } = await pool.query(sql, [username, safeRole]);
  return rows[0] || null;
}`,
    php: `<?php
// PHP (PDO) — Disable Emulated Prepares & Bind Parameters
$pdo = new PDO($dsn, $dbUser, $dbPass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_EMULATE_PREPARES => false, // Enforce native prepared statements
]);

$stmt = $pdo->prepare("SELECT id, role FROM users WHERE username = :username");
$stmt->bindValue(":username", $submittedUsername, PDO::PARAM_STR);
$stmt->execute();
$userRecord = $stmt->fetch(PDO::FETCH_ASSOC);`,
    java: `// Java (JDBC) — PreparedStatement with Try-With-Resources
String sql = "SELECT id, role FROM users WHERE username = ?";
try (PreparedStatement ps = connection.prepareStatement(sql)) {
    ps.setString(1, submittedUsername); // Bound strictly as VARCHAR data
    try (ResultSet rs = ps.executeQuery()) {
        if (rs.next()) {
            return new UserSummary(rs.getInt("id"), rs.getString("role"));
        }
    }
}`
  };

  const langSnippet = document.getElementById("langSnippet");
  const sqliTabButtons = Array.from(document.querySelectorAll(".sqli-tab"));

  function setSnippet(lang) {
    langSnippet.textContent = snippets[lang];
    sqliTabButtons.forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  sqliTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => setSnippet(btn.dataset.lang));
  });
  setSnippet("python");

  // DoS & DDoS Defensive Code Snippets Tabs
  const dosSnippets = {
    node: `// Node.js — Fixed-Window Rate Limiter & Slow-Client Timeouts (server.js)
const RATE_LIMIT_MAX = 5;
const RATE_WINDOW_MS = 10_000;
const clientBuckets = new Map();

function checkRateLimit(clientIp) {
  const now = Date.now();
  const entry = clientBuckets.get(clientIp);
  if (!entry || now - entry.windowStart >= RATE_WINDOW_MS) {
    clientBuckets.set(clientIp, { windowStart: now, count: 1 });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 };
  }
  entry.count += 1;
  return { allowed: true, remaining: RATE_LIMIT_MAX - entry.count };
}

server.headersTimeout = 10_000; // Drop slow header stalls
server.requestTimeout = 15_000; // Bound total request lifetime`,
    nginx: `# Nginx — Edge Rate Limiting, Connection Caps & Body Limits
limit_req_zone  $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_conn_zone $binary_remote_addr zone=conn_limit:10m;

server {
    client_max_body_size    1m;   # Reject oversized payloads early
    client_header_timeout   10s;  # Mitigate slow-header exhaustion
    client_body_timeout     10s;

    location /api/ {
        limit_req  zone=api_limit burst=20 nodelay;
        limit_conn conn_limit 15;
        limit_req_status 429;
        proxy_pass http://app_upstream;
    }
}`,
    python: `# Python — Sliding-Window Rate Limiter Guard
import time
from collections import defaultdict, deque

REQUEST_LOG = defaultdict(deque)
MAX_REQUESTS = 30
WINDOW_SECONDS = 60

def allow_request(client_ip: str) -> tuple[bool, int]:
    now = time.monotonic()
    timestamps = REQUEST_LOG[client_ip]

    while timestamps and now - timestamps[0] >= WINDOW_SECONDS:
        timestamps.popleft()

    if len(timestamps) >= MAX_REQUESTS:
        retry_after = int(WINDOW_SECONDS - (now - timestamps[0])) + 1
        return False, retry_after

    timestamps.append(now)
    return True, 0`,
    headers: `// HTTP Caching & Backpressure Headers to Shield Origin Servers
// 1. Offload read-heavy responses to Anycast CDN edge nodes:
res.setHeader("Cache-Control", "public, max-age=60, s-maxage=300, stale-while-revalidate=30");

// 2. Signal legitimate clients cleanly when throttled:
res.writeHead(429, {
  "Content-Type": "application/json",
  "Retry-After": "10",
  "X-RateLimit-Limit": "5",
  "X-RateLimit-Remaining": "0"
});`
  };

  const dosSnippet = document.getElementById("dosSnippet");
  const dosTabButtons = Array.from(document.querySelectorAll(".dos-tab"));

  function setDosSnippet(key) {
    dosSnippet.textContent = dosSnippets[key];
    dosTabButtons.forEach((btn) => {
      const active = btn.dataset.dos === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  }

  dosTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => setDosSnippet(btn.dataset.dos));
  });
  setDosSnippet("node");

  // Copy Code buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent);
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = orig;
        }, 1400);
      } catch {
        btn.textContent = "Select & Copy";
      }
    });
  });

  // DoS & DDoS Conceptual Canvas Diagram
  const canvas = document.getElementById("trafficCanvas");
  const ctx = canvas.getContext("2d");
  const modeButtons = Array.from(document.querySelectorAll("[data-mode]"));
  const defenseToggle = document.getElementById("defenseToggle");
  const loadVal = document.getElementById("loadVal");
  const loadBar = document.getElementById("loadBar");
  const availVal = document.getElementById("availVal");
  const availBar = document.getElementById("availBar");
  const simSummary = document.getElementById("simSummary");

  let simMode = "normal";
  let defenseEnabled = false;

  const packets = [];
  let frameTick = 0;

  function updateTelemetry() {
    let load = 18;
    let avail = 100;
    let summary =
      "Baseline state: Normal user requests flow cleanly to the application server with ample capacity headroom.";

    if (simMode === "dos" && !defenseEnabled) {
      load = 96;
      avail = 12;
      summary =
        "Unprotected DoS: One high-rate source saturates worker threads and connection queues, starving legitimate users.";
    } else if (simMode === "dos" && defenseEnabled) {
      load = 28;
      avail = 97;
      summary =
        "Mitigated DoS: Per-IP rate limiting and connection timeouts drop excess requests from the single source at the edge.";
    } else if (simMode === "ddos" && !defenseEnabled) {
      load = 100;
      avail = 4;
      summary =
        "Unprotected DDoS: Traffic from many distributed hosts overwhelms bandwidth and origin compute simultaneously.";
    } else if (simMode === "ddos" && defenseEnabled) {
      load = 34;
      avail = 94;
      summary =
        "Mitigated DDoS: Anycast CDN and scrubbing filters absorb distributed spikes upstream, forwarding clean traffic to origin.";
    }

    loadVal.textContent = `${load}%`;
    loadBar.style.width = `${load}%`;
    loadBar.className = `meter-fill ${load > 80 ? "fill-danger" : load > 50 ? "fill-warn" : "fill-safe"}`;

    availVal.textContent = `${avail}%`;
    availBar.style.width = `${avail}%`;
    availBar.className = `meter-fill ${avail < 40 ? "fill-danger" : avail < 80 ? "fill-warn" : "fill-safe"}`;

    simSummary.textContent = summary;
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      simMode = btn.dataset.mode;
      modeButtons.forEach((b) => b.classList.toggle("active", b === btn));
      packets.length = 0;
      updateTelemetry();
    });
  });

  defenseToggle.addEventListener("change", () => {
    defenseEnabled = defenseToggle.checked;
    updateTelemetry();
  });

  function spawnPackets() {
    // Legitimate user nodes on left
    if (frameTick % 24 === 0) {
      packets.push({
        x: 92,
        y: 80 + (Math.random() * 40 - 20),
        kind: "legit",
        blocked: false,
        speed: 3.1
      });
    }

    if (simMode === "dos" && frameTick % 4 === 0) {
      packets.push({
        x: 92,
        y: 235,
        kind: "flood",
        blocked: false,
        speed: 4.3
      });
    }

    if (simMode === "ddos" && frameTick % 2 === 0) {
      const origins = [150, 200, 245, 285];
      const y = origins[frameTick % origins.length];
      packets.push({
        x: 92,
        y,
        kind: "flood",
        blocked: false,
        speed: 4.5
      });
    }
  }

  function drawNode(x, y, r, label, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue("--text").trim() || "#0f172a";
    ctx.font = "600 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x, y + r + 16);
  }

  function animateCanvas() {
    frameTick += 1;
    spawnPackets();

    const style = getComputedStyle(document.body);
    const bg = style.getPropertyValue("--surface").trim() || "#ffffff";
    const border = style.getPropertyValue("--border").trim() || "#e2e8f0";
    const textCol = style.getPropertyValue("--text").trim() || "#0f172a";
    const safeCol = style.getPropertyValue("--safe").trim() || "#047857";
    const dangerCol = style.getPropertyValue("--danger").trim() || "#b91c1c";
    const accentCol = style.getPropertyValue("--accent").trim() || "#3730a3";

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const shieldX = 415;
    const serverX = 640;
    const serverY = 160;

    // Connection lines
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    [80, 235].forEach((sy) => {
      ctx.beginPath();
      ctx.moveTo(92, sy);
      ctx.lineTo(serverX, serverY);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Defense Shield Layer
    if (defenseEnabled) {
      ctx.fillStyle = "rgba(99, 102, 241, 0.12)";
      ctx.strokeStyle = accentCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(shieldX - 24, 34, 48, 252, 12);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.translate(shieldX, 160);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = accentCol;
      ctx.font = "700 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(simMode === "ddos" ? "ANYCAST + WAF SCRUBBING" : "RATE LIMITER / WAF", 0, 4);
      ctx.restore();
    }

    // Source nodes
    drawNode(70, 80, 18, "Legitimate Users", "rgba(4, 120, 87, 0.15)", safeCol);

    if (simMode === "normal") {
      drawNode(70, 235, 16, "Idle Node", "rgba(148, 163, 184, 0.15)", border);
    } else if (simMode === "dos") {
      drawNode(70, 235, 18, "Single Overload Source", "rgba(185, 28, 28, 0.18)", dangerCol);
    } else {
      [155, 205, 255].forEach((ny, idx) => {
        drawNode(70, ny, 13, idx === 2 ? "Distributed Hosts" : "", "rgba(185, 28, 28, 0.18)", dangerCol);
      });
    }

    // Update & render moving request dots
    for (let i = packets.length - 1; i >= 0; i -= 1) {
      const p = packets[i];
      const progress = (p.x - 92) / (serverX - 92);
      const currentY = p.y + (serverY - p.y) * progress;

      if (defenseEnabled && p.kind === "flood" && p.x >= shieldX - 20) {
        // Visually absorb excess flood traffic at defense layer
        ctx.beginPath();
        ctx.arc(shieldX - 18, currentY, 6, 0, Math.PI * 2);
        ctx.strokeStyle = dangerCol;
        ctx.lineWidth = 2;
        ctx.stroke();
        packets.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(p.x, currentY, p.kind === "legit" ? 5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = p.kind === "legit" ? safeCol : dangerCol;
      ctx.fill();

      p.x += p.speed;
      if (p.x >= serverX - 26) {
        packets.splice(i, 1);
      }
    }

    // Origin Server Node
    const overloaded = (simMode === "dos" || simMode === "ddos") && !defenseEnabled;
    drawNode(
      serverX,
      serverY,
      28,
      overloaded ? "Origin Server (Saturated)" : "Origin Server (Healthy)",
      overloaded ? "rgba(185, 28, 28, 0.18)" : "rgba(4, 120, 87, 0.15)",
      overloaded ? dangerCol : safeCol
    );

    // Legend
    ctx.fillStyle = textCol;
    ctx.font = "600 11px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Green = Legitimate Requests   |   Red = Excessive Traffic Spike", 16, 20);

    requestAnimationFrame(animateCanvas);
  }

  updateTelemetry();
  animateCanvas();

  // Single-request defensive rate-limiter check against localhost /api/health
  const testRateLimitBtn = document.getElementById("testRateLimitBtn");
  const rateLimitOutput = document.getElementById("rateLimitOutput");

  if (testRateLimitBtn && rateLimitOutput) {
    testRateLimitBtn.addEventListener("click", async () => {
      rateLimitOutput.classList.remove("hidden");
      if (window.location.protocol === "file:") {
        rateLimitOutput.className = "outcome-banner outcome-danger";
        rateLimitOutput.textContent =
          "Open this presentation via http://localhost (using node server.js) to test the live /api/health rate-limiter endpoint.";
        return;
      }

      try {
        const response = await fetch("/api/health", { cache: "no-store" });
        const data = await response.json();
        if (response.status === 429) {
          rateLimitOutput.className = "outcome-banner outcome-danger";
          rateLimitOutput.textContent = `${data.message} Retry in ${data.retryAfterSeconds}s.`;
        } else {
          rateLimitOutput.className = "outcome-banner outcome-safe";
          rateLimitOutput.textContent =
            `HTTP 200 OK — Server healthy. Remaining quota in 10s window: ${data.remainingInWindow}/${data.windowLimit}.`;
        }
      } catch (err) {
        rateLimitOutput.className = "outcome-banner outcome-danger";
        rateLimitOutput.textContent = `Could not reach /api/health: ${err.message}`;
      }
    });
  }
})();
