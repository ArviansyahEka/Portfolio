/**
 * Static Site Exporter (`npm run build:static`)
 * Pre-renders every SSR editorial route & Markdown post into `./dist`
 * so the portfolio can also be deployed to GitHub Pages, Vercel, or Cloudflare Pages.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getAllPosts, getAllTags } from "../src/lib/blog.js";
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
} from "../src/views/pages.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const DIST_DIR = path.join(ROOT_DIR, "dist");

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function writePage(relFilePath, content) {
  const outPath = path.join(DIST_DIR, relFilePath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, content, "utf8");
}

if (fs.existsSync(DIST_DIR)) {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
}

copyDirRecursive(PUBLIC_DIR, DIST_DIR);

const posts = getAllPosts();
const tags = getAllTags(posts);

writePage("index.html", renderHomePage("en"));
writePage("projects/index.html", renderProjectsPage("en"));
writePage("projects/streamer-donation-overlays/index.html", renderStreamerOverlaysPage("en"));
writePage("professional-works/index.html", renderExperiencePage("en"));
writePage("credentials/index.html", renderCredentialsPage("en"));
writePage("consultancy/index.html", renderConsultancyPage("en"));
writePage("blog/index.html", renderBlogIndexPage({ posts, tags, lang: "en" }));
writePage("404.html", renderNotFoundPage("en"));

for (const post of posts) {
  writePage(`blog/${post.slug}/index.html`, renderBlogPostPage({ post, lang: "en" }));
  writePage(`blog/${post.slug}.md`, post.rawMarkdown);
}

console.log(`✦ Static portfolio exported successfully to ${DIST_DIR}`);
