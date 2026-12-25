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
    backHome: "← Back",
    backProjects: "← Back to Projects",
    backBlog: "← Back to Blog",
    allPosts: "← All posts",
    projectsTitle: "Projects",
    projectsSubtitle: "Platforms, civic systems, and interfaces Arviansyah has designed and built.",
    visitLink: "Visit →",
    liveDemoLink: "Live Demo →",
    worksTitle: "Professional Works",
    worksSubtitle: "Organizations, engineering roles, and academic mentorship over the years.",
    credentialsTitle: "Credentials",
    credentialsSubtitle: "Academic foundation, national certification, and core technical capabilities.",
    educationHeading: "EDUCATION",
    certHeading: "CERTIFICATION",
    skillsHeading: "CORE COMPETENCIES",
    languagesHeading: "LANGUAGES",
    consultancyTitle: "Work with Arviansyah",
    getInTouch: "GET IN TOUCH",
    sendBriefToggle: "Or send a project note directly →",
    formName: "Your name",
    formEmail: "Your email",
    formMessage: "Briefly describe what you are building or exploring...",
    formSubmit: "Send message →",
    blogTitle: "Blog",
    blogIntro: "Essays and working notes on design systems, privacy-first AI interfaces, and full-stack engineering.",
    disclaimerLabel: "Disclaimer:",
    disclaimerBody:
      "Views expressed here are personal working reflections drawn from academic research and software projects, and do not represent past or current employers.",
    topicsLabel: "TOPICS",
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
    backHome: "← Kembali",
    backProjects: "← Kembali ke Proyek",
    backBlog: "← Kembali ke Catatan",
    allPosts: "← Semua tulisan",
    projectsTitle: "Proyek",
    projectsSubtitle: "Platform layanan publik, sistem operasional, dan antarmuka yang telah dirancang dan dibangun.",
    visitLink: "Kunjungi →",
    liveDemoLink: "Demo Interaktif →",
    worksTitle: "Pengalaman Kerja",
    worksSubtitle: "Organisasi, peran rekayasa perangkat lunak, dan pembimbingan akademik.",
    credentialsTitle: "Kredensial",
    credentialsSubtitle: "Pendidikan tinggi, sertifikasi profesi nasional, serta kompetensi teknis utama.",
    educationHeading: "PENDIDIKAN",
    certHeading: "SERTIFIKASI",
    skillsHeading: "KETERAMPILAN UTAMA",
    languagesHeading: "BAHASA",
    consultancyTitle: "Kolaborasi",
    getInTouch: "HUBUNGI LANGSUNG",
    sendBriefToggle: "Atau kirim pesan proyek secara langsung →",
    formName: "Nama Anda",
    formEmail: "Alamat surel",
    formMessage: "Ceritakan secara singkat produk atau kolaborasi yang ingin dibangun...",
    formSubmit: "Kirim pesan →",
    blogTitle: "Catatan",
    blogIntro: "Tulisan dan catatan kerja seputar sistem desain, antarmuka AI berorientasi privasi, dan rekayasa web.",
    disclaimerLabel: "Catatan:",
    disclaimerBody:
      "Seluruh tulisan di halaman ini merupakan refleksi pribadi dari pengalaman riset serta proyek perangkat lunak, dan tidak mewakili institusi mana pun.",
    topicsLabel: "TOPIK",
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

export function renderHomePage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const { profile, navigation, socials } = portfolioData;

  const bioHtml = profile.bio[lang]
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join("\n          ");

  const navHtml = navigation
    .map(
      (item) =>
        `<a href="${escapeHtml(withLang(item.href, lang))}" class="nav-link">${escapeHtml(
          item.label[lang]
        )} <span class="arrow">→</span></a>`
    )
    .join("\n          ");

  const socialLinksHtml = socials
    .map(
      (s) =>
        `<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
          s.label
        )}</a>`
    )
    .join(", ");

  const bodyHtml = `
  <main class="home-shell">
    <div class="neural-stage" aria-hidden="true">
      <canvas id="neural-canvas"></canvas>
      <div class="neural-scrim"></div>
    </div>

    <div class="home-content-wrap">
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
  </main>`;

  return renderLayout({
    title: null,
    pathname: "/",
    lang,
    bodyHtml,
    includeNeuralCanvas: true
  });
}

export function renderProjectsPage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const { projects } = portfolioData;

  const cardsHtml = projects
    .map((project) => {
      const badgeClass = project.status.type === "active" ? "badge-active" : "badge-past";
      const stackHtml = project.stack
        .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
        .join("");
      const isInternal = project.url && project.url.startsWith("/");
      const visitHtml = project.url
        ? isInternal
          ? `<a href="${escapeHtml(withLang(project.url, lang))}" class="visit-link">${escapeHtml(
              t.liveDemoLink
            )}</a>`
          : `<a href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer" class="visit-link">${escapeHtml(
              t.visitLink
            )}</a>`
        : "";

      return `
      <article class="project-card">
        <div class="project-thumb">
          <img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}" loading="lazy" />
          <div class="project-thumb-overlay">
            <span class="project-category">${escapeHtml(project.category[lang])}</span>
          </div>
        </div>

        <div class="project-title-row">
          <h2>${escapeHtml(project.title)}</h2>
          <span class="status-badge ${badgeClass}">${escapeHtml(project.status.label[lang])}</span>
        </div>

        <p class="project-desc">${escapeHtml(project.description[lang])}</p>

        <div class="project-stack">
          ${stackHtml}
        </div>

        <div class="project-meta">
          <span>${escapeHtml(project.period[lang])} · ${escapeHtml(project.organization)}</span>
          ${visitHtml}
        </div>
      </article>`;
    })
    .join("\n");

  const bodyHtml = `
  <main class="subpage-shell container-7xl">
    <a href="${escapeHtml(withLang("/", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    t.backHome
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(t.projectsTitle)}</h1>
      <p class="subpage-subtitle">${escapeHtml(t.projectsSubtitle)}</p>
    </header>

    <section class="projects-grid animate-enter stagger-3">
      ${cardsHtml}
    </section>
  </main>`;

  return renderLayout({
    title: t.projectsTitle,
    description: t.projectsSubtitle,
    pathname: "/projects",
    lang,
    bodyHtml
  });
}

export function renderExperiencePage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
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
    t.backHome
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(t.worksTitle)}</h1>
      <p class="subpage-subtitle">${escapeHtml(t.worksSubtitle)}</p>
    </header>

    <section class="timeline-list animate-enter stagger-3">
      ${rowsHtml}
    </section>
  </main>`;

  return renderLayout({
    title: t.worksTitle,
    description: t.worksSubtitle,
    pathname: "/professional-works",
    lang,
    bodyHtml
  });
}

export function renderCredentialsPage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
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
    t.backHome
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(t.credentialsTitle)}</h1>
      <p class="subpage-subtitle">${escapeHtml(t.credentialsSubtitle)}</p>
    </header>

    <section class="credentials-block animate-enter stagger-3">
      <h2 class="section-eyebrow">${escapeHtml(t.educationHeading)}</h2>
      ${eduHtml}
    </section>

    <section class="credentials-block animate-enter stagger-4">
      <h2 class="section-eyebrow">${escapeHtml(t.certHeading)}</h2>
      ${certHtml}
    </section>

    <section class="credentials-block animate-enter stagger-5">
      <h2 class="section-eyebrow">${escapeHtml(t.skillsHeading)}</h2>
      <div class="capabilities-grid">
        ${skillsHtml}
      </div>
    </section>

    <section class="credentials-block animate-enter stagger-6">
      <h2 class="section-eyebrow">${escapeHtml(t.languagesHeading)}</h2>
      <div class="languages-list">
        ${langHtml}
      </div>
    </section>
  </main>`;

  return renderLayout({
    title: t.credentialsTitle,
    description: t.credentialsSubtitle,
    pathname: "/credentials",
    lang,
    bodyHtml
  });
}

export function renderConsultancyPage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const { profile, consultancy } = portfolioData;

  const paragraphsHtml = consultancy.paragraphs[lang]
    .map((p) => `<p>${p}</p>`)
    .join("\n      ");

  const bodyHtml = `
  <main class="subpage-shell container-4xl">
    <a href="${escapeHtml(withLang("/", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    t.backHome
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(t.consultancyTitle)}</h1>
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
        <summary>${escapeHtml(t.sendBriefToggle)}</summary>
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
    title: t.consultancyTitle,
    description: consultancy.subtitle[lang],
    pathname: "/consultancy",
    lang,
    bodyHtml
  });
}

export function renderBlogIndexPage({ posts = [], tags = [], lang = "en" }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;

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
    t.backHome
  )}</a>

    <header class="subpage-header animate-enter stagger-2">
      <h1 class="subpage-title">${escapeHtml(t.blogTitle)}</h1>
      <p class="subpage-subtitle">${escapeHtml(t.blogIntro)}</p>

      <aside class="blog-disclaimer">
        <b class="disclaimer-accent">${escapeHtml(t.disclaimerLabel)}</b> ${escapeHtml(
    t.disclaimerBody
  )}
      </aside>
    </header>

    <section class="topics-bar animate-enter stagger-3" aria-label="Filter by topic">
      <span class="section-eyebrow">${escapeHtml(t.topicsLabel)}</span>
      <div class="topics-pills">
        ${filterButtonsHtml}
      </div>
    </section>

    <section id="blog-posts-list" class="blog-list animate-enter stagger-4">
      ${postsHtml}
    </section>
  </main>`;

  return renderLayout({
    title: t.blogTitle,
    description: t.blogIntro,
    pathname: "/blog",
    lang,
    bodyHtml
  });
}

export function renderBlogPostPage({ post, lang = "en" }) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const { profile } = portfolioData;

  const tagsHtml = post.tags
    .map((tg) => `<span class="post-tag-pill">${escapeHtml(tg)}</span>`)
    .join("");

  const shareText = encodeURIComponent(`${post.title} — ${profile.fullName}`);

  const bodyHtml = `
  <main class="subpage-shell container-3xl">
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
        <a href="/blog/${escapeHtml(post.slug)}.md" target="_blank" rel="noopener noreferrer" class="action-link">${escapeHtml(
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
  </main>`;

  return renderLayout({
    title: post.title,
    description: post.excerpt,
    pathname: `/blog/${post.slug}`,
    lang,
    bodyHtml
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
  <main class="subpage-shell container-5xl">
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
        <button type="button" id="overlay-replay-btn" class="btn-editorial">${escapeHtml(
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
  </main>`;

  return renderLayout({
    title: "Streamer Donation Overlays",
    description: copy.subtitle,
    pathname: "/projects/streamer-donation-overlays",
    lang,
    bodyHtml
  });
}

export function renderNotFoundPage(lang = "en") {
  const t = UI_TEXT[lang] || UI_TEXT.en;

  const bodyHtml = `
  <main class="subpage-shell container-3xl">
    <a href="${escapeHtml(withLang("/", lang))}" class="back-link animate-enter stagger-1">${escapeHtml(
    t.backHome
  )}</a>
    <header class="subpage-header animate-enter stagger-2">
      <p class="eyebrow">404</p>
      <h1 class="subpage-title">${escapeHtml(t.notFoundTitle)}</h1>
      <p class="subpage-subtitle">${escapeHtml(t.notFoundBody)}</p>
    </header>
  </main>`;

  return renderLayout({
    title: "404",
    pathname: "/",
    lang,
    bodyHtml
  });
}
