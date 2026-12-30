/** Post metadata. The body is loaded separately with loadArticle(slug). */
export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  seoTitle?: string;
  category: string;
  readTime: string;
  publishedAt: string;
  excerpt: string;
  tags: string[];
  seoKeywords: string[];
  image: string;
  wordCount: number;
  hasMath: boolean;
  imageInContent: boolean;
}
