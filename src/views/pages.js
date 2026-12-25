import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { portfolioData } from "../data/portfolio.js";
import { escapeHtml } from "../lib/markdown.js";
import { renderLayout, withLang } from "./layout.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OVERLAYS_DIR = path.resolve(__dirname, "../../public/overlays");

const UI_TEXT = {
  en: {
    backHome: "[ ← RETURN TO HOME ]",
    backProjects: "← Back to Projects",
    backBlog: "← Back to Blog",
    allPosts: "← All posts",
    projectsTitle: "PROJECT SHOWCASE",
    projectsSubtitle: "Platforms, civic systems, and interfaces Arviansyah has designed and built.",
    visitLink: "Visit Project →",
    liveDemoLink: "Open Live Demo →",
    worksTitle: "PROFESSIONAL WORKS",
    worksSubtitle: "Organizations, engineering roles, and academic mentorship over the years.",
    credentialsTitle: "CREDENTIALS & STACK",
    credentialsSubtitle: "Academic foundation, national certification, and core technical capabilities.",
    consultancyTitle: "WORK WITH ARVIANSYAH",
    getInTouch: "GET IN TOUCH",
    formName: "Your name",
    formEmail: "Your email",
    formMessage: "Briefly describe what you are building or exploring...",
    formSubmit: "Send message →",
    blogTitle: "EDITORIAL NOTES",
    blogIntro: "Essays and working notes on design systems, privacy-first AI interfaces, and full-stack engineering.",
    readEssay: "Read Full Essay →",
    copyContent: "Copy content",
    copiedContent: "Copied!",
    viewMarkdown: "View markdown",
    shareOnX: "Share on X →",
    writtenBy: "Written by",
    findPrefix: "Find Arviansyah on",
    orWriteTo: "or write to",
    notFoundTitle: "Page not found",
    notFoundBody: "The page you are looking for does not exist or has moved."
  },
  id: {
    backHome: "[ ← KEMBALI KE BERANDA ]",
    backProjects: "← Kembali ke Proyek",
    backBlog: "← Kembali ke Catatan",
    allPosts: "← Semua tulisan",
    projectsTitle: "GALERI PROYEK",
    projectsSubtitle: "Platform layanan publik, sistem operasional, dan antarmuka yang telah dirancang dan dibangun.",
    visitLink: "Kunjungi Situs →",
    liveDemoLink: "Buka Demo Interaktif →",
    worksTitle: "PENGALAMAN KERJA",
    worksSubtitle: "Organisasi, peran rekayasa perangkat lunak, dan pembimbingan akademik.",
    credentialsTitle: "KREDENSIAL & KEAHLIAN",
    credentialsSubtitle: "Pendidikan tinggi, sertifikasi profesi nasional, serta kompetensi teknis utama.",
    consultancyTitle: "KOLABORASI",
    getInTouch: "HUBUNGI LANGSUNG",
    formName: "Nama Anda",
    formEmail: "Alamat surel",
    formMessage: "Ceritakan secara singkat produk atau kolaborasi yang ingin dibangun...",
    formSubmit: "Kirim pesan →",
    blogTitle: "CATATAN EDITORIAL",
    blogIntro: "Tulisan dan catatan kerja seputar sistem desain, antarmuka AI berorientasi privasi, dan rekayasa web.",
    readEssay: "Baca Tulisan Lengkap →",
    copyContent: "Salin isi",
    copiedContent: "Tersalin!",
    viewMarkdown: "Lihat markdown",
    shareOnX: "Bagikan di X →",
    writtenBy: "Ditulis oleh",
    findPrefix: "Temukan Arviansyah di",
    orWriteTo: "atau kirim surel ke",
    notFoundTitle: "Halaman tidak ditemukan",
    notFoundBody: "Halaman yang Anda tuju tidak tersedia atau telah berpindah."
  }
};

/**
 * Shared 3D Orbital Card Shell over the live Homepage NeuralCanvas Background.
 */
function renderOrbitShell({
  pathname,
  lang = "en",
  watermark = "P.01",
  heading,
  metaDescription,
  activeCards = [],
  placeholderCount = 8,
  extraTopLeftHtml = ""
}) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const { navigation } = portfolioData;

  const realCardsHtml = activeCards
    .map(
      (card, idx) => `
      <article
        class="orbit-card"
        data-placeholder="false"
        data-title="${escapeHtml(card.chin)}"
        ${card.tagsAttr ? `data-tags="${escapeHtml(card.tagsAttr)}"` : ""}
        role="button"
        tabindex="0"
        aria-label="${escapeHtml(card.chin)}"
      >
        <div class="orbit-card-screen">
          ${card.screenHtml}
        </div>
        <div class="orbit-card-chin">${escapeHtml(card.chin)}</div>
        <template class="orbit-detail-template">
          ${card.detailHtml}
        </template>
      </article>`
    )
    .join("\n");

  const placeholdersHtml = Array.from({ length: placeholderCount })
    .map(
      (_, i) => `
      <div class="orbit-card is-placeholder" data-placeholder="true" data-title="ARCHIVE_SLOT_0${i + 1}" aria-hidden="true">
        <div class="orbit-card-screen">
          <div class="orbit-placeholder-screen">Coming Soon</div>
        </div>
        <div class="orbit-card-chin">Coming Soon</div>
      </div>`
    )
    .join("\n");

  const sectionDockHtml = navigation
    .map(
      (nav) =>
        `<a href="${escapeHtml(withLang(nav.href, lang))}" class="${
          nav.href === pathname ? "current" : ""
        }">${escapeHtml(nav.label[lang])}</a>`
    )
    .join("");

  const statusText =
    lang === "id"
      ? `ARSIP DIAKSES / ${activeCards.length} KARTU AKTIF`
      : `ARCHIVE_ACCESSED / ${activeCards.length} ENTRIES FOUND`;

  const bodyHtml = `
  <main id="orbit-stage" class="orbit-page-shell">
    <!-- Subtle Vignette over Homepage #1c1c1f Canvas -->
    <div class="orbit-bg-neural" aria-hidden="true">
      <div class="orbit-radial-vignette"></div>
    </div>

    <!-- 3D Interactive Neural Dendrite Network (Anchor Structure) -->
    <canvas id="orbit-wireframe" aria-hidden="true"></canvas>

    <!-- Left Watermark -->
    <div class="orbit-watermark" aria-hidden="true">${escapeHtml(watermark)}</div>

    <!-- Top-Left Header HUD -->
    <header class="orbit-hud orbit-hud-tl animate-enter stagger-1">
      <h1 class="orbit-hud-title">${escapeHtml(heading)}</h1>
      <p class="orbit-hud-status"><span class="dot">●</span>${escapeHtml(statusText)}</p>
      ${extraTopLeftHtml}
    </header>

    <!-- Top-Right Return & Interaction Protocol HUD -->
    <aside class="orbit-hud orbit-hud-tr animate-enter stagger-2">
      <a href="${escapeHtml(withLang("/", lang))}" class="orbit-return-link">${escapeHtml(
    t.backHome
  )}</a>
      <div class="orbit-protocol-box" aria-hidden="true">
        <div class="proto-head">INTERACTION_PROTOCOL</div>
        <div><b>MOUSE_1</b> · ORBIT</div>
        <div><b>WHEEL</b> &nbsp; · DEPTH</div>
        <div><b>CLICK</b> &nbsp; · INSPECT</div>
      </div>
    </aside>

    <!-- 3D Floating Cards Constellation -->
    <section id="orbit-cards-root" aria-label="${escapeHtml(heading)}">
      ${realCardsHtml}
      ${placeholdersHtml}
    </section>

    <!-- Bottom-Left Telemetry & Section Switcher -->
    <footer class="orbit-hud orbit-hud-bl animate-enter stagger-3">
      <div class="active-line">ACTIVE_NODE: <span id="hud-active-node">STANDBY</span></div>
      <nav class="orbit-section-dock" aria-label="Sections">
        ${sectionDockHtml}
      </nav>
    </footer>

    <!-- Focused Card Inspector Modal -->
    <div id="orbit-inspector" class="orbit-inspector-backdrop" hidden>
      <div class="orbit-inspector-modal" role="dialog" aria-modal="true">
        <div class="inspector-topbar">
          <button type="button" id="inspector-close-btn" class="inspector-icon-btn" aria-label="Close">×</button>
        </div>
        <div id="inspector-body" class="inspector-scroll-body"></div>
      </div>
    </div>
  </main>`;

  return renderLayout({
    title: heading,
    description: metaDescription,
    pathname,
    lang,
    bodyHtml,
    includeNeuralCanvas: false,
    includeOrbitStage: true
  });
}

/* ==========================================================================
   1 & 2. UNIFIED SINGLE-CANVAS STAGE: HOMEPAGE (/) ↔ PROJECTS (/projects)
   Zero-reload cinematic morph of the same 3D dendrite between Home & Projects
   ========================================================================== */
function renderUnifiedStagePage(lang = "en", initialMode = "home") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const { profile, navigation, socials, projects } = portfolioData;
  const isProjects = initialMode === "projects";

  const bioHtml = profile.bio[lang]
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join("\n          ");

  const homeHref = withLang("/", lang);
  const projectsHref = withLang("/projects", lang);

  const navHtml = navigation
    .map((item) => {
      const targetHref = withLang(item.href, lang);
      if (item.href === "/projects") {
        return `<button type="button" id="home-projects-btn" class="nav-link nav-btn-projects" data-href="${escapeHtml(
          targetHref
        )}">${escapeHtml(item.label[lang])} <span class="arrow">→</span></button>`;
      }
      return `<a href="${escapeHtml(targetHref)}" class="nav-link">${escapeHtml(
        item.label[lang]
      )} <span class="arrow">→</span></a>`;
    })
    .join("\n          ");

  const socialLinksHtml = socials
    .map(
      (s) =>
        `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
          s.label
        )}</a>`
    )
    .join(", ");

  const activeCardsHtml = projects
    .map((project) => {
      const isInternal = project.url && project.url.startsWith("/");
      const stackHtml = project.stack
        .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
        .join("");

      const actionBtnHtml = project.url
        ? isInternal
          ? `<a href="${escapeHtml(withLang(project.url, lang))}" class="btn-claude">${escapeHtml(
              t.liveDemoLink
            )}</a>`
          : `<a href="${escapeHtml(
              project.url
            )}" target="_blank" rel="noopener noreferrer" class="btn-claude">${escapeHtml(
              t.visitLink
            )}</a>`
        : `<span class="status-badge badge-active">${escapeHtml(project.status.label[lang])}</span>`;

      const detailHtml = `
        <div class="inspector-thumb">
          <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}" />
        </div>
        <p class="inspector-eyebrow">${escapeHtml(project.category[lang])}</p>
        <h2 class="inspector-title">${escapeHtml(project.title)}</h2>
        <p class="inspector-meta">${escapeHtml(project.period[lang])} · ${escapeHtml(
        project.organization
      )}</p>
        <p class="inspector-desc">${escapeHtml(project.description[lang])}</p>
        <div class="project-stack">${stackHtml}</div>
        <div class="inspector-cta-row">
          <span class="status-badge ${
            project.status.type === "active" ? "badge-active" : "badge-past"
          }">${escapeHtml(project.status.label[lang])}</span>
          ${actionBtnHtml}
        </div>`;

      return `
      <article
        class="orbit-card"
        data-placeholder="false"
        data-title="${escapeHtml(project.title)}"
        role="button"
        tabindex="0"
        aria-label="${escapeHtml(project.title)}"
      >
        <div class="orbit-card-chin">${escapeHtml(project.title)}</div>
        <template class="orbit-detail-template">
          ${detailHtml}
        </template>
      </article>`;
    })
    .join("\n");

  const placeholdersHtml = Array.from({ length: 9 })
    .map(
      (_, i) => `
      <div class="orbit-card is-placeholder" data-placeholder="true" data-title="ARCHIVE_SLOT_0${
        i + 1
      }" aria-hidden="true"></div>`
    )
    .join("\n");

  const sectionDockHtml = navigation
    .map((nav) => {
      if (nav.href === "/projects") {
        return `<a href="${escapeHtml(withLang(nav.href, lang))}" class="current">${escapeHtml(
          nav.label[lang]
        )}</a>`;
      }
      return `<a href="${escapeHtml(withLang(nav.href, lang))}">${escapeHtml(
        nav.label[lang]
      )}</a>`;
    })
    .join("");

  const statusText =
    lang === "id"
      ? `ARSIP DIAKSES / ${projects.length} KARTU AKTIF`
      : `ARCHIVE_ACCESSED / ${projects.length} ENTRIES FOUND`;

  const homeDocTitle = `${profile.fullName} — ${profile.roleSummary[lang]}`;
  const projectsDocTitle = `${t.projectsTitle} — ${profile.shortName}`;

  const bodyHtml = `
  <main
    id="orbit-stage"
    class="orbit-page-shell unified-stage"
    data-mode="${isProjects ? "projects" : "home"}"
    data-home-href="${escapeHtml(homeHref)}"
    data-projects-href="${escapeHtml(projectsHref)}"
    data-home-title="${escapeHtml(homeDocTitle)}"
    data-projects-title="${escapeHtml(projectsDocTitle)}"
  >
    <!-- Subtle Vignette + Homepage Right Scrim -->
    <div class="orbit-bg-neural" aria-hidden="true">
      <div class="orbit-radial-vignette"></div>
      <div class="neural-scrim unified-home-scrim"></div>
    </div>

    <!-- Single Shared 3D Neural Dendrite Network Canvas -->
    <canvas id="orbit-wireframe" aria-hidden="true"></canvas>

    <!-- HOMEPAGE LAYER (Bio & Navigation on Right) -->
    <div class="home-content-wrap unified-home-layer">
      <div class="home-column">
        <header class="animate-enter stagger-1 home-header">
          <h1 class="home-title">
            <span>${escapeHtml(profile.displayLines[0])}</span>
            <span>${escapeHtml(profile.displayLines[1])}</span>
          </h1>
          <p class="eyebrow">${escapeHtml(profile.eyebrow[lang])}</p>
        </header>

        <article class="animate-enter stagger-2 bio-prose">
          ${bioHtml}
        </article>

        <nav class="animate-enter stagger-3 inline-nav" aria-label="Primary">
          ${navHtml}
        </nav>

        <footer class="animate-enter stagger-4 home-footer">
          ${escapeHtml(t.findPrefix)} ${socialLinksHtml}, ${escapeHtml(t.orWriteTo)}
          <a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a>.
        </footer>
      </div>
    </div>

    <!-- PROJECTS HUD LAYER (Cross-fades in smoothly in projects mode) -->
    <header class="orbit-hud orbit-hud-tl unified-projects-layer">
      <h1 class="orbit-hud-title">${escapeHtml(t.projectsTitle)}</h1>
      <p class="orbit-hud-status"><span class="dot">●</span>${escapeHtml(statusText)}</p>
    </header>

    <aside class="orbit-hud orbit-hud-tr unified-projects-layer">
      <button type="button" id="orbit-return-home-btn" class="orbit-return-link">${escapeHtml(
        t.backHome
      )}</button>
    </aside>

    <!-- Interactive White-Gold Dots & Clickable Central Soma Core (Active only in Projects mode) -->
    <section id="orbit-cards-root" class="unified-projects-layer" aria-label="${escapeHtml(
      t.projectsTitle
    )}">
      <button
        type="button"
        id="orbit-soma-btn"
        class="orbit-soma-hotspot"
        aria-label="${lang === "id" ? "Kembali ke Profil" : "Return to Profile"}"
      >
        <span class="orbit-card-chin">${escapeHtml(profile.shortName)} · ${
    lang === "id" ? "Beranda" : "Home"
  }</span>
      </button>
      ${activeCardsHtml}
      ${placeholdersHtml}
    </section>

    <footer class="orbit-hud orbit-hud-bl unified-projects-layer" aria-hidden="true">
      <div class="orbit-protocol-box">
        <div class="proto-head">INTERACTION_PROTOCOL</div>
        <div><b>MOUSE_1</b> · ORBIT</div>
        <div><b>WHEEL</b> &nbsp; · DEPTH</div>
        <div><b>CLICK</b> &nbsp; · INSPECT</div>
      </div>
    </footer>

    <!-- Right-Side Rounded Frosted Glass Card Panel -->
    <div id="orbit-inspector" class="orbit-inspector-backdrop" hidden>
      <div class="orbit-inspector-modal" role="dialog" aria-modal="true">
        <div class="inspector-topbar">
          <button type="button" id="inspector-close-btn" class="inspector-icon-btn" aria-label="Close">×</button>
        </div>
        <div id="inspector-body" class="inspector-scroll-body"></div>
      </div>
    </div>
  </main>`;

  return renderLayout({
    title: isProjects ? t.projectsTitle : null,
    description: isProjects ? t.projectsSubtitle : undefined,
    pathname: isProjects ? "/projects" : "/",
    lang,
    bodyHtml,
    includeNeuralCanvas: false,
    includeOrbitStage: true
  });
}

export function renderHomePage(lang = "en") {
  return renderUnifiedStagePage(lang, "home");
}

export function renderProjectsPage(lang = "en") {
  return renderUnifiedStagePage(lang, "projects");
}

/* ==========================================================================
   3. PROFESSIONAL WORKS (/professional-works) — Original Editorial Layout
   ========================================================================== */
export function renderExperiencePage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const backLabel = lang === "id" ? "← Kembali" : "← Back";
  const pageHeading = lang === "id" ? "Pengalaman Kerja" : "Professional Works";
  const { experiences } = portfolioData;

  const rowsHtml = experiences
    .map((exp) => {
      const bullets = (exp.highlights?.[lang] || [])
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");

      const companyHtml = exp.companyUrl
        ? `<a href="${escapeHtml(exp.companyUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            exp.company
          )}</a>`
        : escapeHtml(exp.company);

      return `
      <article class="timeline-row">
        <div class="timeline-meta">
          <p class="timeline-period">${escapeHtml(exp.period[lang])}</p>
          <p class="timeline-company">${companyHtml}</p>
          <p class="timeline-location">${escapeHtml(exp.location)}</p>
        </div>
        <div class="timeline-body">
          <h2 class="timeline-role">${escapeHtml(exp.role[lang])}</h2>
          <p class="timeline-summary">${escapeHtml(exp.summary[lang])}</p>
          ${bullets ? `<ul class="timeline-highlights">${bullets}</ul>` : ""}
        </div>
      </article>`;
    })
    .join("\n");

  const bodyHtml = `
  <main class="subpage-shell container-5xl">
    <a href="${escapeHtml(withLang("/", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    backLabel
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(pageHeading)}</h1>
      <p class="subpage-subtitle">${escapeHtml(t.worksSubtitle)}</p>
    </header>

    <section class="timeline-list animate-enter stagger-3">
      ${rowsHtml}
    </section>
  </main>`;

  return renderLayout({
    title: pageHeading,
    description: t.worksSubtitle,
    pathname: "/professional-works",
    lang,
    bodyHtml
  });
}

/* ==========================================================================
   4. CREDENTIALS (/credentials) — Original Editorial Layout
   ========================================================================== */
export function renderCredentialsPage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const backLabel = lang === "id" ? "← Kembali" : "← Back";
  const pageHeading = lang === "id" ? "Kredensial" : "Credentials";
  const headings =
    lang === "id"
      ? { edu: "PENDIDIKAN", cert: "SERTIFIKASI", skills: "KETERAMPILAN UTAMA", langs: "BAHASA" }
      : { edu: "EDUCATION", cert: "CERTIFICATION", skills: "CORE COMPETENCIES", langs: "LANGUAGES" };
  const { education, certifications, skills, languages } = portfolioData.credentials;

  const renderDots = (level, max = 5) => {
    const dots = [];
    for (let i = 1; i <= max; i++) {
      dots.push(`<span class="proficiency-dot ${i <= level ? "filled" : ""}"></span>`);
    }
    return `<span class="proficiency-dots" aria-label="${level} out of ${max}">${dots.join("")}</span>`;
  };

  const eduHtml = education
    .map(
      (ed) => `
      <article class="timeline-row">
        <div class="timeline-meta">
          <p class="timeline-period">${escapeHtml(ed.period[lang])}</p>
          <p class="timeline-company">${escapeHtml(ed.institution)}</p>
          <p class="timeline-location">${escapeHtml(ed.location)}</p>
        </div>
        <div class="timeline-body">
          <h3 class="timeline-role">${escapeHtml(ed.degree[lang])}</h3>
          <p class="timeline-summary">${escapeHtml(ed.details[lang])}</p>
        </div>
      </article>`
    )
    .join("");

  const certHtml = certifications
    .map(
      (cert) => `
      <article class="timeline-row">
        <div class="timeline-meta">
          <p class="timeline-period">${escapeHtml(cert.year)}</p>
          <p class="timeline-company">${escapeHtml(cert.issuer)}</p>
        </div>
        <div class="timeline-body">
          <h3 class="timeline-role">${escapeHtml(cert.title)}</h3>
          <p class="timeline-summary">${escapeHtml(cert.details[lang])}</p>
        </div>
      </article>`
    )
    .join("");

  const skillsHtml = skills
    .map(
      (skill) => `
      <div class="capability-card">
        <div class="capability-top">
          <h3>${escapeHtml(skill.name[lang])}</h3>
          ${renderDots(skill.level, skill.max)}
        </div>
        <p class="capability-tools">${escapeHtml(skill.tools)}</p>
      </div>`
    )
    .join("");

  const langHtml = languages
    .map(
      (item) => `
      <div class="language-row">
        <div>
          <span class="language-name">${escapeHtml(item.name[lang])}</span>
          <span class="language-note">— ${escapeHtml(item.proficiency[lang])}</span>
        </div>
        ${renderDots(item.level, 5)}
      </div>`
    )
    .join("");

  const bodyHtml = `
  <main class="subpage-shell container-5xl">
    <a href="${escapeHtml(withLang("/", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    backLabel
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(pageHeading)}</h1>
      <p class="subpage-subtitle">${escapeHtml(t.credentialsSubtitle)}</p>
    </header>

    <section class="credentials-block animate-enter stagger-3">
      <h2 class="section-eyebrow">${escapeHtml(headings.edu)}</h2>
      ${eduHtml}
    </section>

    <section class="credentials-block animate-enter stagger-4">
      <h2 class="section-eyebrow">${escapeHtml(headings.cert)}</h2>
      ${certHtml}
    </section>

    <section class="credentials-block animate-enter stagger-5">
      <h2 class="section-eyebrow">${escapeHtml(headings.skills)}</h2>
      <div class="capabilities-grid">
        ${skillsHtml}
      </div>
    </section>

    <section class="credentials-block animate-enter stagger-6">
      <h2 class="section-eyebrow">${escapeHtml(headings.langs)}</h2>
      <div class="languages-list">
        ${langHtml}
      </div>
    </section>
  </main>`;

  return renderLayout({
    title: pageHeading,
    description: t.credentialsSubtitle,
    pathname: "/credentials",
    lang,
    bodyHtml
  });
}

/* ==========================================================================
   5. WORK WITH ARVIANSYAH (/consultancy) — Original Editorial Layout
   ========================================================================== */
export function renderConsultancyPage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const backLabel = lang === "id" ? "← Kembali" : "← Back";
  const pageHeading = lang === "id" ? "Kolaborasi" : "Work with Arviansyah";
  const sendBriefToggle =
    lang === "id" ? "Atau kirim pesan proyek secara langsung →" : "Or send a project note directly →";
  const { profile, consultancy } = portfolioData;

  const paragraphsHtml = consultancy.paragraphs[lang]
    .map((p) => `<p>${p}</p>`)
    .join("\n      ");

  const bodyHtml = `
  <main class="subpage-shell container-4xl">
    <a href="${escapeHtml(withLang("/", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    backLabel
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(pageHeading)}</h1>
      <p class="subpage-subtitle italic">${escapeHtml(consultancy.subtitle[lang])}</p>
    </header>

    <section class="consultancy-prose animate-enter stagger-3">
      ${paragraphsHtml}
    </section>

    <footer class="consultancy-footer animate-enter stagger-4">
      <p class="section-eyebrow">${escapeHtml(t.getInTouch)}</p>
      <a href="mailto:${escapeHtml(profile.email)}" class="cta-email">${escapeHtml(
    profile.email
  )}</a>

      <div class="consultancy-channels">
        <a href="${escapeHtml(profile.linkedinUrl)}" target="_blank" rel="noopener noreferrer">LinkedIn →</a>
        <a href="${escapeHtml(profile.whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp (${escapeHtml(
    profile.phone
  )}) →</a>
      </div>

      <details class="inquiry-drawer">
        <summary>${escapeHtml(sendBriefToggle)}</summary>
        <form id="contact-form" class="inquiry-form" novalidate>
          <div class="form-row">
            <input type="text" name="name" required placeholder="${escapeHtml(t.formName)}" autocomplete="name" />
            <input type="email" name="email" required placeholder="${escapeHtml(t.formEmail)}" autocomplete="email" />
          </div>
          <textarea name="message" rows="4" required placeholder="${escapeHtml(t.formMessage)}"></textarea>
          <div class="form-actions">
            <button type="submit" class="btn-editorial">${escapeHtml(t.formSubmit)}</button>
            <span id="contact-feedback" class="form-feedback" role="status" aria-live="polite"></span>
          </div>
        </form>
      </details>
    </footer>
  </main>`;

  return renderLayout({
    title: pageHeading,
    description: consultancy.subtitle[lang],
    pathname: "/consultancy",
    lang,
    bodyHtml
  });
}

/* ==========================================================================
   6. BLOG INDEX (/blog) — Original Editorial Layout
   ========================================================================== */
export function renderBlogIndexPage({ posts = [], tags = [], lang = "en" }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const backLabel = lang === "id" ? "← Kembali" : "← Back";
  const pageHeading = lang === "id" ? "Catatan" : "Blog";
  const topicsLabel = lang === "id" ? "TOPIK" : "TOPICS";
  const disclaimerLabel = lang === "id" ? "Catatan:" : "Disclaimer:";
  const disclaimerBody =
    lang === "id"
      ? "Seluruh tulisan di halaman ini merupakan refleksi pribadi dari pengalaman riset serta proyek perangkat lunak, dan tidak mewakili institusi mana pun."
      : "Views expressed here are personal working reflections drawn from academic research and software projects, and do not represent past or current employers.";

  const filterButtonsHtml = tags
    .map(
      (tag) =>
        `<button type="button" class="topic-pill" data-topic="${escapeHtml(tag)}">${escapeHtml(
          tag
        )}</button>`
    )
    .join("\n        ");

  const postsHtml = posts
    .map((post) => {
      const tagAttr = post.tags.join(",");
      const tagLabels = post.tags
        .map((tg) => `<span>#${escapeHtml(tg)}</span>`)
        .join("");

      return `
      <article class="blog-list-item" data-tags="${escapeHtml(tagAttr)}">
        <a href="${escapeHtml(withLang(`/blog/${post.slug}`, lang))}" class="blog-item-link">
          <div class="blog-item-header">
            <h2>${escapeHtml(post.title)}</h2>
            <span class="blog-item-meta">${escapeHtml(post.displayDate)} · ${escapeHtml(
        post.readTime
      )}</span>
          </div>
          <p class="blog-item-excerpt">${escapeHtml(post.excerpt)}</p>
          <div class="blog-item-tags">${tagLabels}</div>
        </a>
      </article>`;
    })
    .join("\n");

  const bodyHtml = `
  <main class="subpage-shell container-4xl">
    <a href="${escapeHtml(withLang("/", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    backLabel
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(pageHeading)}</h1>
      <p class="subpage-subtitle">${escapeHtml(t.blogIntro)}</p>

      <aside class="blog-disclaimer">
        <b class="disclaimer-accent">${escapeHtml(disclaimerLabel)}</b> ${escapeHtml(
    disclaimerBody
  )}
      </aside>
    </header>

    <section class="topics-bar animate-enter stagger-3" aria-label="Filter by topic">
      <span class="section-eyebrow">${escapeHtml(topicsLabel)}</span>
      <div class="topics-pills">
        ${filterButtonsHtml}
      </div>
    </section>

    <section id="blog-posts-list" class="blog-list animate-enter stagger-4">
      ${postsHtml}
    </section>
  </main>`;

  return renderLayout({
    title: pageHeading,
    description: t.blogIntro,
    pathname: "/blog",
    lang,
    bodyHtml
  });
}

/* ==========================================================================
   7. DETAIL SUB-ROUTES OVER LIVE HOMEPAGE NEURAL BACKGROUND
   ========================================================================== */
export function renderBlogPostPage({ post, lang = "en" }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const { profile } = portfolioData;

  const tagsHtml = post.tags
    .map((tg) => `<span class="post-tag-pill">${escapeHtml(tg)}</span>`)
    .join("");

  const shareText = encodeURIComponent(`${post.title} — ${profile.fullName}`);

  const bodyHtml = `
  <div class="neural-card-subpage">
    <div class="neural-fixed-bg" aria-hidden="true">
      <canvas id="neural-canvas"></canvas>
      <div class="orbit-radial-vignette"></div>
    </div>

    <main class="subpage-shell container-3xl floating-editorial-card">
      <a href="${escapeHtml(withLang("/blog", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    t.backBlog
  )}</a>

      <header class="post-header animate-enter stagger-2">
        <h1 class="post-title">${escapeHtml(post.title)}</h1>
        <div class="post-meta-row">
          <span>${escapeHtml(post.displayDate)}</span>
          <span>·</span>
          <span>${escapeHtml(post.readTime)}</span>
        </div>
        <div class="post-tags-row">${tagsHtml}</div>
      </header>

      <div class="post-action-bar animate-enter stagger-3">
        <div class="post-actions-left">
          <button
            type="button"
            id="copy-markdown-btn"
            class="action-link"
            data-copied-label="${escapeHtml(t.copiedContent)}"
            data-default-label="${escapeHtml(t.copyContent)}"
          >${escapeHtml(t.copyContent)}</button>
          <a href="/blog/${escapeHtml(
            post.slug
          )}.md" target="_blank" rel="noopener noreferrer" class="action-link">${escapeHtml(
    t.viewMarkdown
  )}</a>
        </div>
        <a
          href="https://twitter.com/intent/tweet?text=${shareText}"
          target="_blank"
          rel="noopener noreferrer"
          class="action-link"
        >${escapeHtml(t.shareOnX)}</a>
      </div>

      <textarea id="raw-markdown-source" class="sr-only" readonly aria-hidden="true">${escapeHtml(
        post.bodyMarkdown
      )}</textarea>

      <article class="markdown-content animate-enter stagger-4">
        ${post.html}
      </article>

      <footer class="post-footer animate-enter stagger-5">
        <div>
          <p class="post-author-name">${escapeHtml(t.writtenBy)} ${escapeHtml(profile.fullName)}</p>
          <p class="post-author-role">${escapeHtml(profile.roleSummary[lang])}</p>
        </div>
        <a href="${escapeHtml(withLang("/blog", lang))}" class="action-link">${escapeHtml(
    t.allPosts
  )}</a>
      </footer>
    </main>
  </div>`;

  return renderLayout({
    title: post.title,
    description: post.excerpt,
    pathname: `/blog/${post.slug}`,
    lang,
    bodyHtml,
    includeNeuralCanvas: true
  });
}

export function renderStreamerOverlaysPage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const midnightCode = fs.existsSync(path.join(OVERLAYS_DIR, "midnight-neon.html"))
    ? fs.readFileSync(path.join(OVERLAYS_DIR, "midnight-neon.html"), "utf8")
    : "";
  const solarCode = fs.existsSync(path.join(OVERLAYS_DIR, "solar-ember.html"))
    ? fs.readFileSync(path.join(OVERLAYS_DIR, "solar-ember.html"), "utf8")
    : "";
  const crimsonCode = fs.existsSync(path.join(OVERLAYS_DIR, "crimson-burst.html"))
    ? fs.readFileSync(path.join(OVERLAYS_DIR, "crimson-burst.html"), "utf8")
    : "";
  const esportsCode = fs.existsSync(path.join(OVERLAYS_DIR, "esports-tactical.html"))
    ? fs.readFileSync(path.join(OVERLAYS_DIR, "esports-tactical.html"), "utf8")
    : "";

  const copy =
    lang === "id"
      ? {
          subtitle:
            "Empat widget notifikasi donasi live-stream kustom untuk OBS Browser Source & Tako.id—mulai dari partikel api prosedural, efek ledakan logo, hingga HUD bergaya Esports Neo-Brutalist.",
          simTitle: "SIMULATOR ALERT INTERAKTIF",
          amountLabel: "Nominal",
          nameLabel: "Nama Pendonor",
          msgLabel: "Pesan Donasi",
          replayBtn: "Picu Ulang Animasi ↻",
          v1Title: "01 · Midnight Neon & Fire Sparks",
          v1Desc:
            "Gradasi indigo gelap (#080319 → #090531) dengan bayangan kartu ungu, aksen garis neon teal/pink, sapuan kilau kaca, dan partikel percikan api.",
          v2Title: "02 · Solar Ember Gold",
          v2Desc:
            "Gradasi emas-vulkanik hangat dengan teks nominal berpendar (moneyGlow), lencana terverifikasi Tako.id, dan partikel bara api.",
          v3Title: "03 · Crimson Rose Burst",
          v3Desc:
            "Gradasi merah-magenta intens (#220010 → #68001f) dengan border neon #ff1f75, animasi logo masuk elastis + ring shockwave + 16 partikel ledakan radial, dan teks bertahap.",
          v4Title: "04 · Esports Neo-Brutalist HUD",
          v4Desc:
            "Gaya broadcast turnamen Esports berbasis Tailwind CSS v4 & tipografi Poppins Italic kapital—header putih bertumpuk dengan solid drop-shadow kontras (#FF0046 & #00192A) di atas kartu pesan berpola garis diagonal.",
          viewSource: "Lihat & Salin Kode HTML/CSS/JS (OBS / Tako.id)",
          copyBtn: "Salin Kode",
          copiedBtn: "Tersalin!"
        }
      : {
          subtitle:
            "Four custom live-stream donation alert widgets built for OBS Browser Source & Tako.id—spanning procedural fire sparks, radial logo bursts, and an Esports Neo-Brutalist broadcast HUD.",
          simTitle: "INTERACTIVE ALERT SIMULATOR",
          amountLabel: "Amount",
          nameLabel: "Gifter Name",
          msgLabel: "Donation Message",
          replayBtn: "Trigger Alert ↻",
          v1Title: "01 · Midnight Neon & Fire Sparks",
          v1Desc:
            "Deep midnight-indigo gradient (#080319 → #090531) with offset purple shadow card, glowing teal/pink neon lines, glass shimmer sweep, and rising sparks.",
          v2Title: "02 · Solar Ember Gold",
          v2Desc:
            "Volcanic amber-gold aesthetic with pulsing golden currency glow, verified gifter badge support, frosted gold message card, and rising ember particles.",
          v3Title: "03 · Crimson Rose Burst",
          v3Desc:
            "High-energy crimson-magenta card (#220010 → #68001f) bordered in neon #ff1f75, featuring spring logo entrance, expanding ring burst, 16 radial particles, and staggered text reveal.",
          v4Title: "04 · Esports Neo-Brutalist HUD",
          v4Desc:
            "Esports broadcast aesthetic powered by Tailwind CSS v4 and uppercase italic Poppins typography—stacked white nameplate over a diagonal-striped slate card with hard #FF0046 offset shadows.",
          viewSource: "View & Copy Raw HTML/CSS/JS Template (OBS / Tako.id)",
          copyBtn: "Copy Code",
          copiedBtn: "Copied!"
        };

  const bodyHtml = `
  <div class="neural-card-subpage">
    <div class="neural-fixed-bg" aria-hidden="true">
      <canvas id="neural-canvas"></canvas>
      <div class="orbit-radial-vignette"></div>
    </div>

    <main class="subpage-shell container-5xl floating-editorial-card">
      <a href="${escapeHtml(withLang("/projects", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    t.backProjects
  )}</a>

      <header class="subpage-header animate-enter stagger-2">
        <p class="eyebrow" style="margin-bottom:0.75rem;">OBS STUDIO · TAKO.ID CUSTOM WIDGETS</p>
        <h1 class="subpage-title">Streamer Donation Overlays</h1>
        <p class="subpage-subtitle">${escapeHtml(copy.subtitle)}</p>
      </header>

      <section class="overlay-simulator animate-enter stagger-3" aria-label="Interactive Donation Simulator">
        <div class="simulator-header">
          <span class="section-eyebrow">${escapeHtml(copy.simTitle)}</span>
          <button type="button" id="overlay-replay-btn" class="btn-claude">${escapeHtml(
            copy.replayBtn
          )}</button>
        </div>
        <div class="simulator-inputs">
          <label>
            <span>${escapeHtml(copy.amountLabel)}</span>
            <input type="text" id="sim-amount" value="Rp 50.000" />
          </label>
          <label>
            <span>${escapeHtml(copy.nameLabel)}</span>
            <input type="text" id="sim-name" value="Standingmendoan" />
          </label>
          <label class="sim-msg-field">
            <span>${escapeHtml(copy.msgLabel)}</span>
            <input type="text" id="sim-message" value="Semangat terus live stream malam ini! GGWP 🔥" />
          </label>
        </div>
      </section>

      <section class="overlay-showcase-list animate-enter stagger-4">
        <article class="overlay-showcase-card">
          <div class="overlay-card-head">
            <h2>${escapeHtml(copy.v1Title)}</h2>
            <p>${escapeHtml(copy.v1Desc)}</p>
          </div>
          <div class="overlay-stage">
            <iframe
              id="overlay-frame-1"
              class="overlay-iframe"
              title="Midnight Neon Donation Overlay Preview"
              sandbox="allow-scripts allow-same-origin"
            ></iframe>
          </div>
          <details class="overlay-code-drawer">
            <summary>${escapeHtml(copy.viewSource)}</summary>
            <div class="code-drawer-toolbar">
              <span>midnight-neon.html</span>
              <button
                type="button"
                class="action-link copy-overlay-btn"
                data-target="overlay-raw-1"
                data-default-label="${escapeHtml(copy.copyBtn)}"
                data-copied-label="${escapeHtml(copy.copiedBtn)}"
              >${escapeHtml(copy.copyBtn)}</button>
            </div>
            <pre class="overlay-code-pre"><code id="overlay-raw-1">${escapeHtml(midnightCode)}</code></pre>
          </details>
        </article>

        <article class="overlay-showcase-card">
          <div class="overlay-card-head">
            <h2>${escapeHtml(copy.v2Title)}</h2>
            <p>${escapeHtml(copy.v2Desc)}</p>
          </div>
          <div class="overlay-stage">
            <iframe
              id="overlay-frame-2"
              class="overlay-iframe"
              title="Solar Ember Gold Donation Overlay Preview"
              sandbox="allow-scripts allow-same-origin"
            ></iframe>
          </div>
          <details class="overlay-code-drawer">
            <summary>${escapeHtml(copy.viewSource)}</summary>
            <div class="code-drawer-toolbar">
              <span>solar-ember.html</span>
              <button
                type="button"
                class="action-link copy-overlay-btn"
                data-target="overlay-raw-2"
                data-default-label="${escapeHtml(copy.copyBtn)}"
                data-copied-label="${escapeHtml(copy.copiedBtn)}"
              >${escapeHtml(copy.copyBtn)}</button>
            </div>
            <pre class="overlay-code-pre"><code id="overlay-raw-2">${escapeHtml(solarCode)}</code></pre>
          </details>
        </article>

        <article class="overlay-showcase-card">
          <div class="overlay-card-head">
            <h2>${escapeHtml(copy.v3Title)}</h2>
            <p>${escapeHtml(copy.v3Desc)}</p>
          </div>
          <div class="overlay-stage">
            <iframe
              id="overlay-frame-3"
              class="overlay-iframe"
              title="Crimson Rose Burst Donation Overlay Preview"
              sandbox="allow-scripts allow-same-origin"
            ></iframe>
          </div>
          <details class="overlay-code-drawer">
            <summary>${escapeHtml(copy.viewSource)}</summary>
            <div class="code-drawer-toolbar">
              <span>crimson-burst.html</span>
              <button
                type="button"
                class="action-link copy-overlay-btn"
                data-target="overlay-raw-3"
                data-default-label="${escapeHtml(copy.copyBtn)}"
                data-copied-label="${escapeHtml(copy.copiedBtn)}"
              >${escapeHtml(copy.copyBtn)}</button>
            </div>
            <pre class="overlay-code-pre"><code id="overlay-raw-3">${escapeHtml(crimsonCode)}</code></pre>
          </details>
        </article>

        <article class="overlay-showcase-card">
          <div class="overlay-card-head">
            <h2>${escapeHtml(copy.v4Title)}</h2>
            <p>${escapeHtml(copy.v4Desc)}</p>
          </div>
          <div class="overlay-stage">
            <iframe
              id="overlay-frame-4"
              class="overlay-iframe"
              title="Esports Neo-Brutalist HUD Donation Overlay Preview"
              sandbox="allow-scripts allow-same-origin"
            ></iframe>
          </div>
          <details class="overlay-code-drawer">
            <summary>${escapeHtml(copy.viewSource)}</summary>
            <div class="code-drawer-toolbar">
              <span>esports-tactical.html</span>
              <button
                type="button"
                class="action-link copy-overlay-btn"
                data-target="overlay-raw-4"
                data-default-label="${escapeHtml(copy.copyBtn)}"
                data-copied-label="${escapeHtml(copy.copiedBtn)}"
              >${escapeHtml(copy.copyBtn)}</button>
            </div>
            <pre class="overlay-code-pre"><code id="overlay-raw-4">${escapeHtml(esportsCode)}</code></pre>
          </details>
        </article>
      </section>
    </main>
  </div>`;

  return renderLayout({
    title: "Streamer Donation Overlays",
    description: copy.subtitle,
    pathname: "/projects/streamer-donation-overlays",
    lang,
    bodyHtml,
    includeNeuralCanvas: true
  });
}

export function renderNotFoundPage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;

  const bodyHtml = `
  <div class="neural-card-subpage">
    <div class="neural-fixed-bg" aria-hidden="true">
      <canvas id="neural-canvas"></canvas>
      <div class="orbit-radial-vignette"></div>
    </div>
    <main class="subpage-shell container-3xl floating-editorial-card">
      <a href="${escapeHtml(withLang("/", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    t.backHome
  )}</a>
      <header class="subpage-header animate-enter stagger-2">
        <p class="eyebrow">404</p>
        <h1 class="subpage-title">${escapeHtml(t.notFoundTitle)}</h1>
        <p class="subpage-subtitle">${escapeHtml(t.notFoundBody)}</p>
      </header>
    </main>
  </div>`;

  return renderLayout({
    title: "404",
    pathname: "/",
    lang,
    bodyHtml,
    includeNeuralCanvas: true
  });
}
