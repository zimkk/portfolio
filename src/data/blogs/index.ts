/// <reference types="vite/client" />
import blogIndex from 'virtual:blog-index';
import type { BlogPost } from './types';

export * from './types';

// Metadata for every post, newest first (built from data/blog/*.mdx by vite.config.ts).
export const blogPosts: BlogPost[] = blogIndex;

// Field-note numbers: the oldest post is #001, the newest has the highest number.
const noteNumbers = new Map(blogPosts.map((post, index) => [post.slug, blogPosts.length - index]));
export const noteLabel = (slug: string) => `#${String(noteNumbers.get(slug) ?? 0).padStart(3, '0')}`;

// Post bodies: one small chunk per post, fetched only when that article is opened.
const bodies = import.meta.glob('/data/blog/*.mdx', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

export type MathPlugins = typeof import('../../components/blog/math');
export interface LoadedArticle {
  slug: string;
  content: string;
  math: MathPlugins | null;
}

const loaded = new Map<string, LoadedArticle>();
const pending = new Map<string, Promise<LoadedArticle | null>>();

export const getLoadedArticle = (slug: string) => loaded.get(slug) ?? null;

/** Fetches a post's body (and the math renderer, only for posts that use it). Cached per slug. */
export function loadArticle(slug: string): Promise<LoadedArticle | null> {
  const ready = loaded.get(slug);
  if (ready) return Promise.resolve(ready);
  const inFlight = pending.get(slug);
  if (inFlight) return inFlight;
  const meta = blogPosts.find((post) => post.slug === slug);
  const loader = bodies[`/data/blog/${slug}.mdx`];
  if (!meta || !loader) return Promise.resolve(null);
  const promise = Promise.all([
    loader(),
    meta.hasMath ? import('../../components/blog/math') : Promise.resolve(null),
  ]).then(([raw, math]) => {
    const content = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim();
    const article = { slug, content, math };
    loaded.set(slug, article);
    pending.delete(slug);
    return article;
  });
  pending.set(slug, promise);
  return promise;
}
