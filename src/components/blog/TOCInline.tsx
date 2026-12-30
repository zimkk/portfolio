export interface TOCHeading {
  value: string;
  depth: number;
  url: string;
}

export const extractHeadingsFromMarkdown = (markdown: string): TOCHeading[] => {
  const headings: TOCHeading[] = [];
  // Comments in code samples also start with "#", so fenced blocks are dropped first.
  for (const [, marks, text] of markdown.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^(#{2,3})\s+(.+)$/gm)) {
    const value = text.trim().replace(/[*_`]/g, '');
    headings.push({ value, depth: marks.length, url: `#${value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}` });
  }
  return headings;
};

/** Contents list. Anchors land clear of the nav through scroll-margin in site.css. */
export default function TOCInline({ headings }: { headings: TOCHeading[] }) {
  return (
    <ul className="toc">
      {headings.map((heading, index) => (
        <li key={`${heading.url}-${index}`} data-depth={heading.depth}><a href={heading.url}>{heading.value}</a></li>
      ))}
    </ul>
  );
}
