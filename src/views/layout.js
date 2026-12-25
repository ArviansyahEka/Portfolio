import { escapeHtml } from "../lib/markdown.js";
import { portfolioData } from "../data/portfolio.js";

export function withLang(href, lang) {
  if (lang !== "id") return href;
  if (href.startsWith("http") || href.startsWith("mailto:")) return href;
  return href.includes("?") ? `${href}&lang=id` : `${href}?lang=id`;
}

export function renderLayout({
  title,
  description,
  pathname = "/",
  lang = "en",
  bodyHtml = "",
  includeNeuralCanvas = false,
  includeOrbitStage = false
}) {
  const fullTitle = title
    ? `${title} — ${portfolioData.profile.shortName}`
    : `${portfolioData.profile.fullName} — ${portfolioData.profile.roleSummary[lang]}`;

  const metaDesc =
    description ||
    "UI/UX Designer, Fullstack Developer, AI Trainer & Researcher based in Surabaya & Yogyakarta, Indonesia. Applied Software Engineering Technology at Universitas Gadjah Mada.";

  const enHref = `${pathname}?lang=en`;
  const idHref = `${pathname}?lang=id`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#1c1c1f" />
  <meta name="msapplication-TileColor" content="#1c1c1f" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}" />
  <meta property="og:title" content="${escapeHtml(fullTitle)}" />
  <meta property="og:description" content="${escapeHtml(metaDesc)}" />
  <meta property="og:type" content="website" />
  <link rel="icon" type="image/svg+xml" href="/images/favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/css/style.css?v=16" />
</head>
<body>
  <div class="grain-overlay" aria-hidden="true"></div>

  <div class="lang-switcher" aria-label="Language switcher">
    <a href="${escapeHtml(enHref)}" class="${lang === "en" ? "active" : ""}" data-lang-link="en">EN</a>
    <span class="lang-dot">·</span>
    <a href="${escapeHtml(idHref)}" class="${lang === "id" ? "active" : ""}" data-lang-link="id">ID</a>
  </div>

  ${bodyHtml}

  ${includeNeuralCanvas ? `<script src="/js/neural-canvas.js?v=14" defer></script>` : ""}
  ${includeOrbitStage ? `<script src="/js/orbit-stage.js?v=17" defer></script>` : ""}
  <script src="/js/main.js?v=14" defer></script>
</body>
</html>`;
}
