import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageShell } from '../components/site/chrome';
import { Closing } from '../components/site/sections';
import SEOHead from '../components/ui/SEOHead';
import { schemaIds, siteConfig } from '../config/metadata';
import { blogPosts, noteLabel, type BlogPost } from '../data/blogs';

const PAGE_SIZE = 20;
const TOP_TOPICS = 8;

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

/** Every tag and category, most used first, keyed by the slug used in ?tag=. */
const topics = (() => {
  const found = new Map<string, { slug: string; name: string; count: number }>();
  for (const post of blogPosts) {
    for (const [slug, name] of new Map([post.category, ...post.tags].map((name) => [slugify(name), name]))) {
      const topic = found.get(slug);
      if (topic) topic.count += 1;
      else found.set(slug, { slug, name, count: 1 });
    }
  }
  return [...found.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
})();

function byMonth(posts: BlogPost[]) {
  const months = new Map<string, BlogPost[]>();
  for (const post of posts) {
    const month = new Date(`${post.publishedAt}T00:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    months.set(month, [...(months.get(month) ?? []), post]);
  }
  return [...months];
}

export default function JournalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tag = slugify(searchParams.get('tag') ?? '');
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);

  const matches = useMemo(() => {
    const words = query.trim().toLowerCase();
    return blogPosts.filter((post) => {
      const names = [post.category, ...post.tags];
      if (tag && !names.some((name) => slugify(name) === tag)) return false;
      return !words || [post.title, post.excerpt, ...names].some((text) => text.toLowerCase().includes(words));
    });
  }, [tag, query]);

  const chooseTopic = (next: string) => {
    setSearchParams(next ? { tag: next } : {});
    setShown(PAGE_SIZE);
  };

  const articlesSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Applied AI and engineering blogs by Hassan Nazir',
    numberOfItems: blogPosts.length,
    itemListElement: blogPosts.map((post, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        url: `${siteConfig.url}/blogs/${post.slug}`,
        datePublished: `${post.publishedAt}T00:00:00Z`,
        author: { '@id': schemaIds.personId },
      },
    })),
  };

  return (
    <>
      <SEOHead page="blogs" image="/images/og/blogs.jpg" jsonLd={articlesSchema} />
      <PageShell closing={<Closing heading="Stuck on one of these in real life?" line="Tell me what it is, what it should do, and what it does instead." />}>
        <section className="journal-hero wrap">
          <h1 className="page-title">Field notes from production work.</h1>
          <div className="journal-tools">
            <label className="search">
              <span>Search {blogPosts.length} notes</span>
              <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setShown(PAGE_SIZE); }} />
            </label>
            <div className="topics" role="group" aria-label="Filter by topic">
              <button type="button" aria-pressed={!tag} onClick={() => chooseTopic('')}>Everything</button>
              {topics.slice(0, TOP_TOPICS).map((topic) => (
                <button key={topic.slug} type="button" aria-pressed={tag === topic.slug} onClick={() => chooseTopic(topic.slug)}>{topic.name}</button>
              ))}
              <select aria-label="More topics" value={topics.slice(TOP_TOPICS).some((topic) => topic.slug === tag) ? tag : ''} onChange={(event) => chooseTopic(event.target.value)}>
                <option value="">More topics</option>
                {topics.slice(TOP_TOPICS).map((topic) => <option key={topic.slug} value={topic.slug}>{topic.name} ({topic.count})</option>)}
              </select>
            </div>
          </div>
        </section>

        <section className="journal wrap" aria-label="Field notes">
          <p className="visually-hidden" role="status">{matches.length} notes</p>
          {byMonth(matches.slice(0, shown)).map(([month, posts]) => (
            <div key={month} className="journal-month">
              <h2>{month}</h2>
              <ul>
                {posts.map((post) => (
                  <li key={post.slug}>
                    <Link to={`/blogs/${post.slug}`}>
                      <h3>{post.title}</h3>
                      <p>{post.excerpt}</p>
                      <p className="journal-meta"><span>{noteLabel(post.slug)}</span><span>{post.category}</span><span>{post.readTime}</span></p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {matches.length === 0 && (
            <div className="journal-empty">
              <p>Nothing matches{query && ` "${query}"`}.</p>
              <button type="button" className="more" onClick={() => { setQuery(''); chooseTopic(''); }}>Show everything</button>
            </div>
          )}
          {matches.length > shown && (
            <button type="button" className="btn" onClick={() => setShown((count) => count + PAGE_SIZE)}>Show {Math.min(PAGE_SIZE, matches.length - shown)} older notes</button>
          )}
        </section>
      </PageShell>
    </>
  );
}
