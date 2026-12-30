// Small helpers shared by SEOHead and the pages. scripts/generate-route-shells.mjs mirrors them for the static shells.

/** Search results show about 155 characters; longer descriptions are cut at a word boundary. */
export const metaDescription = (text: string, max = 155): string => {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,.;:(\s]+$/, '')}…`;
};

/** Google truncates BlogPosting headlines over 110 characters. */
export const schemaHeadline = (title: string, seoTitle?: string): string => {
  if (title.length <= 110) return title;
  if (seoTitle && seoTitle.length <= 110) return seoTitle;
  return metaDescription(title, 110);
};

/**
 * JSON-LD text for a <script> tag. Ampersands are written as "and" so no consumer can
 * show them HTML-escaped, and "<" is escaped so the payload can never close the tag.
 */
export const serializeJsonLd = (data: unknown): string =>
  JSON.stringify(data).replace(/ & /g, ' and ').replace(/</g, '\\u003c');
