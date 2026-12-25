import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter, renderMarkdown, estimateReadTime } from "./markdown.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BLOG_DIR = path.resolve(__dirname, "../../content/blog");

export function getAllPosts() {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".md"));

  const posts = files.map((filename) => {
    const slug = filename.replace(/\.md$/, "");
    const raw = fs.readFileSync(path.join(BLOG_DIR, filename), "utf8");
    const { attributes, body } = parseFrontmatter(raw);

    return {
      slug,
      title: attributes.title || slug,
      date: attributes.date || "2025-11-01",
      displayDate: attributes.displayDate || attributes.date || "Nov 2025",
      excerpt: attributes.excerpt || body.slice(0, 180) + "...",
      tags: Array.isArray(attributes.tags) ? attributes.tags : [],
      readTime: attributes.readTime || estimateReadTime(body),
      rawMarkdown: raw,
      bodyMarkdown: body,
      html: renderMarkdown(body)
    };
  });

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug) {
  const cleanSlug = String(slug || "").replace(/[^a-z0-9-]/gi, "");
  const filePath = path.join(BLOG_DIR, `${cleanSlug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { attributes, body } = parseFrontmatter(raw);

  return {
    slug: cleanSlug,
    title: attributes.title || cleanSlug,
    date: attributes.date || "2025-11-01",
    displayDate: attributes.displayDate || attributes.date || "Nov 2025",
    excerpt: attributes.excerpt || body.slice(0, 180) + "...",
    tags: Array.isArray(attributes.tags) ? attributes.tags : [],
    readTime: attributes.readTime || estimateReadTime(body),
    rawMarkdown: raw,
    bodyMarkdown: body,
    html: renderMarkdown(body)
  };
}

export function getAllTags(posts = getAllPosts()) {
  const tagSet = new Set();
  for (const post of posts) {
    for (const tag of post.tags) tagSet.add(tag);
  }
  return Array.from(tagSet).sort();
}
