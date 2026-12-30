import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PageShell } from '../components/site/chrome';
import { Closing } from '../components/site/sections';
import SEOHead from '../components/ui/SEOHead';
import ResponsiveImage from '../components/ui/ResponsiveImage';
import { breadcrumbSchema, schemaIds, siteConfig } from '../config/metadata';
import { blogPosts, getLoadedArticle, loadArticle, noteLabel, type LoadedArticle } from '../data/blogs';
import { schemaHeadline } from '../utils/seo';
import CodeBlock from '../components/blog/CodeBlock';
import AlertBox, { AlertType } from '../components/blog/AlertBox';
import TOCInline, { extractHeadingsFromMarkdown } from '../components/blog/TOCInline';
import Comments from '../components/blog/Comments';
import NotFoundPage from './NotFoundPage';

const postDateTemplate: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
};

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

const getNodeText = (node: React.ReactNode): string => {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (React.isValidElement(node) && (node.props as any)?.children) {
    return getNodeText((node.props as any).children);
  }
  return '';
};

const stripAlertTag = (node: React.ReactNode): React.ReactNode => {
  if (typeof node === 'string') {
    return node.replace(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/gi, '').trimStart();
  }
  if (Array.isArray(node)) {
    return node.map((child, index) => (index === 0 ? stripAlertTag(child) : child));
  }
  if (React.isValidElement(node) && (node.props as any)?.children) {
    return React.cloneElement(node as React.ReactElement<any>, {
      children: stripAlertTag((node.props as any).children),
    });
  }
  return node;
};

/** The post body for `slug`, loaded on demand and cached. Null while it is being fetched. */
function useArticleBody(slug: string | undefined): LoadedArticle | null {
  const [article, setArticle] = useState<LoadedArticle | null>(() => (slug ? getLoadedArticle(slug) : null));
  useEffect(() => {
    if (!slug) return;
    const cached = getLoadedArticle(slug);
    if (cached) { setArticle(cached); return; }
    let alive = true;
    setArticle(null);
    void loadArticle(slug).then((result) => { if (alive) setArticle(result); });
    return () => { alive = false; };
  }, [slug]);
  return article && article.slug === slug ? article : null;
}

const ArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [copiedLink, setCopiedLink] = useState(false);
  // The contents list starts open beside the text and closed above it on small screens.
  const [wide] = useState(() => window.matchMedia('(min-width: 1101px)').matches);

  const currentIndex = blogPosts.findIndex((candidate) => candidate.slug === slug);
  const post = blogPosts[currentIndex];
  const body = useArticleBody(post?.slug);
  const content = body?.content ?? '';

  // Extract Table of Contents
  const tocHeadings = useMemo(() => (content ? extractHeadingsFromMarkdown(content) : []), [content]);
  const remarkPlugins = useMemo(() => (body?.math ? [remarkGfm, body.math.remarkMath] : [remarkGfm]), [body]);
  const rehypePlugins = useMemo(() => (body?.math ? [body.math.rehypeKatex] : []), [body]);

  const markdown = useMemo<Components>(() => {
    const heading = (Tag: 'h2' | 'h3') => ({ children }: { children?: React.ReactNode }) => {
      const id = slugify(getNodeText(children));
      return <Tag id={id}><a href={`#${id}`}>{children}</a></Tag>;
    };
    const SectionHeading = heading('h2');
    return {
      // The page header already shows the title, so a body H1 that repeats it is skipped.
      // Any other H1 (e.g. "Part I") is a real section heading, rendered as an H2.
      h1: ({ children }) => (getNodeText(children).trim().toLowerCase() === post?.title.trim().toLowerCase() ? null : <SectionHeading>{children}</SectionHeading>),
      h2: SectionHeading,
      h3: heading('h3'),
      img({ src, alt, title }) {
        const caption = title || alt;
        return (
          <figure>
            <ResponsiveImage src={String(src)} alt={alt || ''} sizes="(max-width: 860px) 100vw, 760px" />
            {/* When the caption repeats the alt text, hide it from screen readers so it is not read twice. */}
            {caption && <figcaption aria-hidden={caption === alt ? true : undefined}>{caption}</figcaption>}
          </figure>
        );
      },
      // Markdown wraps a lone image in a paragraph, and a figure cannot sit inside one.
      p: ({ node, children }) => (node?.children.length === 1 && node.children[0].type === 'element' && node.children[0].tagName === 'img' ? <>{children}</> : <p>{children}</p>),
      table: ({ children }) => <div className="table" tabIndex={0} role="region" aria-label="Table"><table>{children}</table></div>,
      blockquote({ children }) {
        const alert = getNodeText(children).match(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i);
        if (!alert) return <blockquote>{children}</blockquote>;
        return <AlertBox type={alert[1].toLowerCase() as AlertType}>{stripAlertTag(children)}</AlertBox>;
      },
      // GFM task-list checkboxes are read-only; give them a name screen readers can announce.
      input: ({ node: _node, ...props }) => <input {...props} disabled={props.type === 'checkbox'} aria-label={props.type === 'checkbox' ? (props.checked ? 'Done' : 'Not done') : undefined} />,
      pre: ({ children }) => <>{children}</>,
      code({ className, children }) {
        const text = String(children).replace(/\n$/, '');
        return className || text.includes('\n') ? <CodeBlock className={className}>{text}</CodeBlock> : <code>{children}</code>;
      },
    };
  }, [post]);

  if (!post) return <NotFoundPage />;

  const prevPost = currentIndex > 0 ? blogPosts[currentIndex - 1] : null;
  const nextPost = currentIndex < blogPosts.length - 1 ? blogPosts[currentIndex + 1] : null;
  const related = blogPosts.filter((c) => c.id !== post.id && c.category === post.category).slice(0, 3);

  const formattedDate = new Date(post.publishedAt).toLocaleDateString('en-GB', postDateTemplate);
  const articleUrl = `${siteConfig.url}/blogs/${post.slug}`;
  const publishedTime = `${post.publishedAt}T00:00:00Z`;
  const articleImage = post.image.startsWith('http') ? post.image : `${siteConfig.url}${post.image}`;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: post.excerpt,
        url: window.location.href,
      }).catch(() => undefined);
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${articleUrl}#article`,
    headline: schemaHeadline(post.title, post.seoTitle),
    description: post.excerpt,
    image: [`${siteConfig.url}/images/og/${post.slug}.jpg`, articleImage],
    url: articleUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
    datePublished: publishedTime,
    dateModified: publishedTime,
    inLanguage: 'en',
    author: {
      '@type': 'Person',
      name: 'Hassan Nazir',
      url: `${siteConfig.url}`,
      sameAs: [siteConfig.links.github, siteConfig.links.linkedin, siteConfig.links.twitter],
    },
    publisher: { '@id': schemaIds.personId },
    keywords: post.tags.join(', '),
    articleSection: post.category,
    wordCount: post.wordCount,
    about: post.tags.map((name) => ({ '@type': 'Thing', name })),
    isPartOf: { '@id': `${siteConfig.url}/blogs#collection` },
  };

  const articleBreadcrumbs = breadcrumbSchema([
    { name: 'Home', url: siteConfig.url },
    { name: 'Blogs', url: `${siteConfig.url}/blogs` },
    { name: post.title, url: articleUrl },
  ]);

  return (
    <>
      <SEOHead
        title={(() => {
          const base = post.seoTitle || post.title;
          return `${base} | Hassan Nazir`.length <= 65 ? `${base} | Hassan Nazir` : base;
        })()}
        description={post.excerpt}
        image={`/images/og/${post.slug}.jpg`}
        url={articleUrl}
        type="article"
        publishedTime={publishedTime}
        modifiedTime={publishedTime}
        jsonLd={[articleSchema, articleBreadcrumbs]}
        keywords={[...(post.seoKeywords || []), ...post.tags]}
      />
      <PageShell closing={<Closing heading="Working on something like this?" line="Thirty minutes is usually enough to tell whether I am the right person for it." />}>
        <article className="article wrap">
          <header>
            <Link to="/blogs" className="crumb">Field notes</Link>
            <h1>{post.title}</h1>
            <p className="article-meta">
              <span>{noteLabel(post.slug)}</span>
              <time dateTime={post.publishedAt}>{formattedDate}</time>
              <span>{post.readTime}</span>
              <Link to={`/blogs?tag=${slugify(post.category)}`}>{post.category}</Link>
            </p>
          </header>

          <aside className="article-side">
            {tocHeadings.length > 0 && (
              <details open={wide}>
                <summary>In this note</summary>
                <TOCInline headings={tocHeadings} />
              </details>
            )}
          </aside>

          <div className="article-body">
            {post.image && !post.imageInContent && (
              <ResponsiveImage src={post.image} alt={`${post.title} cover`} sizes="(max-width: 860px) 100vw, 760px" loading="eager" fetchPriority="high" className="article-cover" />
            )}
            {body ? (
              <div className="prose">
                <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={markdown}>{content}</ReactMarkdown>
              </div>
            ) : (
              <div className="article-loading" aria-busy="true" aria-label="Loading article" />
            )}

            <footer className="article-foot">
              <div className="author">
                <ResponsiveImage src="/images/profile-hero.webp" alt="" sizes="72px" />
                <p><b>Hassan Nazir</b> Forward deployed engineer. <Link to="/about">About me</Link></p>
              </div>
              <button type="button" className="more" onClick={handleShare}>{copiedLink ? 'Link copied' : 'Share this note'}</button>
              <ul className="tags" aria-label="Topics">
                {post.tags.map((tag) => <li key={tag}><Link to={`/blogs?tag=${slugify(tag)}`}>{tag}</Link></li>)}
              </ul>
            </footer>
            <Comments slug={post.slug} />
          </div>
        </article>

        {related.length > 0 && (
          <section className="section wrap" aria-labelledby="related-title">
            <h2 id="related-title" className="subtitle">Related reading</h2>
            <ul className="rows notes">
              {related.map((item) => (
                <li key={item.id}>
                  <Link to={`/blogs/${item.slug}`}><time dateTime={item.publishedAt}>{new Date(item.publishedAt).toLocaleDateString('en-GB', postDateTemplate)}</time><h3>{item.title}</h3><span>{item.readTime}</span></Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <nav className="pager wrap" aria-label="More field notes">
          {prevPost ? <Link to={`/blogs/${prevPost.slug}`}><span>Newer</span>{prevPost.title}</Link> : <span />}
          {nextPost && <Link to={`/blogs/${nextPost.slug}`}><span>Older</span>{nextPost.title}</Link>}
        </nav>
      </PageShell>
    </>
  );
};

export default ArticlePage;
