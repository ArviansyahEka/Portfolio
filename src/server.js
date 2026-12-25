import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { portfolioData } from "./data/portfolio.js";
import { getAllPosts, getAllTags, getPostBySlug } from "./lib/blog.js";
import {
  renderHomePage,
  renderProjectsPage,
  renderStreamerOverlaysPage,
  renderExperiencePage,
  renderCredentialsPage,
  renderConsultancyPage,
  renderBlogIndexPage,
  renderBlogPostPage,
  renderNotFoundPage
} from "./views/pages.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "../public");
const INQUIRIES_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), "inquiries.json")
  : path.resolve(__dirname, "../data/inquiries.json");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8"
};

function parseCookies(cookieHeader = "") {
  const cookies = {};
  for (const pair of cookieHeader.split(";")) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    const v = pair.slice(idx + 1).trim();
    cookies[k] = decodeURIComponent(v);
  }
  return cookies;
}

function resolveLanguage(req, urlObj) {
  const qLang = urlObj.searchParams.get("lang");
  if (qLang === "id" || qLang === "en") return qLang;
  const cookies = parseCookies(req.headers.cookie || "");
  if (cookies.lang === "id" || cookies.lang === "en") return cookies.lang;
  return "en";
}

function sendHtml(res, statusCode, html, setLangCookie = null) {
  const headers = {
    "Content-Type": "text/html; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin"
  };
  if (setLangCookie) {
    headers["Set-Cookie"] = `lang=${setLangCookie}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }
  res.writeHead(statusCode, headers);
  res.end(html);
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(payload, null, 2));
}

function serveStaticFile(res, pathname) {
  const safeRel = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, "");
  const filePath = path.join(PUBLIC_DIR, safeRel);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    return false;
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return false;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const fileBuffer = fs.readFileSync(filePath);

  const isProd = Boolean(process.env.VERCEL || process.env.NODE_ENV === "production");
  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": fileBuffer.length,
    "Cache-Control": isProd ? "public, max-age=3600" : "no-cache",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(fileBuffer);
  return true;
}

function readRequestBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function handleContactSubmission(req, res) {
  try {
    const raw = await readRequestBody(req);
    const payload = JSON.parse(raw || "{}");
    const name = String(payload.name || "").trim();
    const email = String(payload.email || "").trim();
    const message = String(payload.message || "").trim();

    if (!name || !email || !message) {
      return sendJson(res, 400, {
        ok: false,
        error: "Name, email, and message are required."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, {
        ok: false,
        error: "Please provide a valid email address."
      });
    }

    const dir = path.dirname(INQUIRIES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    let existing = [];
    if (fs.existsSync(INQUIRIES_FILE)) {
      try {
        existing = JSON.parse(fs.readFileSync(INQUIRIES_FILE, "utf8"));
        if (!Array.isArray(existing)) existing = [];
      } catch {
        existing = [];
      }
    }

    const entry = {
      id: `inq_${Date.now()}`,
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      message: message.slice(0, 4000),
      createdAt: new Date().toISOString()
    };

    existing.push(entry);
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(existing, null, 2), "utf8");

    return sendJson(res, 201, {
      ok: true,
      message: "Thank you — your note has been recorded.",
      id: entry.id
    });
  } catch (err) {
    return sendJson(res, 400, {
      ok: false,
      error: err.message || "Invalid request payload."
    });
  }
}

export async function handleRequest(req, res) {
  const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = urlObj.pathname.replace(/\/+$/, "") || "/";
  const lang = resolveLanguage(req, urlObj);
  const explicitLangParam = urlObj.searchParams.get("lang");
  const langCookieToSet =
    explicitLangParam === "en" || explicitLangParam === "id" ? explicitLangParam : null;

  // 1. POST API endpoints
  if (req.method === "POST" && pathname === "/api/contact") {
    return handleContactSubmission(req, res);
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendJson(res, 405, { ok: false, error: "Method Not Allowed" });
  }

  // 2. GET JSON API & Health endpoints
  if (pathname === "/health") {
    return sendJson(res, 200, {
      status: "ok",
      service: "arviansyah-portfolio",
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString()
    });
  }

  if (pathname === "/api/portfolio") {
    return sendJson(res, 200, portfolioData);
  }

  if (pathname === "/api/posts") {
    const posts = getAllPosts().map(({ rawMarkdown, html, ...meta }) => meta);
    return sendJson(res, 200, { count: posts.length, posts });
  }

  // 3. Raw Markdown blog post endpoint (/blog/:slug.md) — matching raflymaulana.com
  const rawMdMatch = pathname.match(/^\/blog\/([a-z0-9-]+)\.md$/i);
  if (rawMdMatch) {
    const post = getPostBySlug(rawMdMatch[1]);
    if (!post) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("404 — Markdown post not found.");
    }
    res.writeHead(200, {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Content-Type-Options": "nosniff"
    });
    return res.end(post.rawMarkdown);
  }

  // 4. Static assets from /public
  if (pathname !== "/" && serveStaticFile(res, pathname)) {
    return;
  }

  // 5. SSR Editorial Pages
  if (pathname === "/") {
    return sendHtml(res, 200, renderHomePage(lang), langCookieToSet);
  }

  if (pathname === "/projects") {
    return sendHtml(res, 200, renderProjectsPage(lang), langCookieToSet);
  }

  if (pathname === "/projects/streamer-donation-overlays") {
    return sendHtml(res, 200, renderStreamerOverlaysPage(lang), langCookieToSet);
  }

  if (pathname === "/professional-works") {
    return sendHtml(res, 200, renderExperiencePage(lang), langCookieToSet);
  }

  if (pathname === "/credentials") {
    return sendHtml(res, 200, renderCredentialsPage(lang), langCookieToSet);
  }

  if (pathname === "/consultancy") {
    return sendHtml(res, 200, renderConsultancyPage(lang), langCookieToSet);
  }

  if (pathname === "/blog") {
    const posts = getAllPosts();
    const tags = getAllTags(posts);
    return sendHtml(res, 200, renderBlogIndexPage({ posts, tags, lang }), langCookieToSet);
  }

  const blogSlugMatch = pathname.match(/^\/blog\/([a-z0-9-]+)$/i);
  if (blogSlugMatch) {
    const post = getPostBySlug(blogSlugMatch[1]);
    if (post) {
      return sendHtml(res, 200, renderBlogPostPage({ post, lang }), langCookieToSet);
    }
  }

  return sendHtml(res, 404, renderNotFoundPage(lang), langCookieToSet);
}

export const server = http.createServer(handleRequest);

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  server.listen(PORT, HOST, () => {
    console.log(
      `\n  ✦ Arviansyah Editorial Portfolio running at http://localhost:${PORT}\n`
    );
  });
}
