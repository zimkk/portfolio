// Builds the blog index (metadata only, no post bodies) for the `virtual:blog-index` module in vite.config.ts.
// Post bodies are loaded per article, so the blog list never downloads every post.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** The same small frontmatter reader the client used before: `key: value` lines and JSON-style arrays. */
export function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, content: raw };
  const data = {};
  for (const line of match[1].split('\n')) {
    const colon = line.indexOf(':');
    if (colon < 1) continue;
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (!value) continue;
    if (value.startsWith('[')) {
      try { data[key] = JSON.parse(value.replace(/'/g, '"')); } catch { data[key] = []; }
    } else {
      data[key] = value.replace(/^['"]|['"]$/g, '');
    }
  }
  return { data, content: match[2] ?? '' };
}

// Display math ($$…$$) or inline math ($x$, $\alpha$); currency like "$5" does not count.
const MATH = /\$\$|(^|[^\\$0-9A-Za-z])\$[^ $0-9][^$\n]*[^ \\]\$/m;

export function readBlogIndex(dir) {
  const files = readdirSync(dir).filter((file) => /\.mdx?$/.test(file)).sort();
  const posts = files.map((file, index) => {
    const { data, content } = parseFrontmatter(readFileSync(path.join(dir, file), 'utf8'));
    const body = content.trim();
    const image = data.image || '/images/forward-deployed-services.svg';
    return {
      id: index + 1,
      slug: file.replace(/\.mdx?$/, ''),
      title: data.title || '',
      seoTitle: data.seoTitle,
      category: data.category || 'Engineering',
      readTime: data.readTime || '8 min read',
      publishedAt: data.publishedAt || '2026-09-01',
      excerpt: data.excerpt || '',
      tags: data.tags || [],
      seoKeywords: data.seoKeywords || [],
      image,
      wordCount: body.split(/\s+/).length,
      hasMath: MATH.test(body),
      imageInContent: body.includes(image),
    };
  });
  return posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}
