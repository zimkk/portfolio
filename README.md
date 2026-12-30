# Hassan Nazir: portfolio and field notes

The source for [hassannazir.dev](https://hassannazir.dev): my portfolio, services pages and engineering blog. I'm a forward deployed engineer, currently AI Environment Engineer at Outsentia, ML Researcher at Anthology and AI Architect at Uno OS.

![The home page: my name, one line, and every job since 2020 woven as one piece of cloth](./public/images/readme-hero.jpg)

## What is in here

- **Pages**: `/`, `/about`, `/work`, `/work/:slug`, `/services`, `/services/:slug`, `/blogs`, `/blogs/:slug` and `/contact`. Work, career and quick-answer content each come from one JSON file in `src/data/`.
- **Blog**: 80 field notes as `.mdx` files in `data/blog/`, indexed at build time with `import.meta.glob` and `gray-matter`. Posts support KaTeX maths, syntax-highlighted code blocks, GitHub-style callouts and a table of contents.
- **Weaving**: `src/components/weave/` draws the career cloth on the home page and a fabric sample for each public repo and service, thread by thread on a canvas.
- **Comments**: guest comments stored locally, or GitHub Discussions through Giscus.
- **Booking**: a Calendly drawer for 30 minute calls, themed for light and dark mode.
- **Search and AI crawlers**: 104 static HTML route shells with JSON-LD, plus `sitemap.xml`, RSS, Atom and JSON feeds, `llms.txt`, `portfolio.json`, an agent catalog and WebMCP tools (`src/utils/webmcp.ts`).

## Design

The site is built around cloth. Six years of overlapping jobs are already a set of threads, so the home page weaves them: time runs left to right, each job is a band, and the jobs I still have leave loose ends at the right-hand edge. Both the cloth and the career list on `/about` read `src/data/career.json`.

- **Colour means something.** Indigo is software, madder is AI, teal is automation, marigold is quality and security. The ground is white, the type is indigo-black, and every page ends on an indigo field.
- **Samples describe their project.** The NY Municipal Monitor has sixty windows, one per county. Anomaly Detection is plain cloth with one wrong thread. witty-404 has a hole. The patterns and the reasons are in `src/components/weave/drafts.ts`.
- **One typeface.** Anek Latin, self-hosted as one variable file: wide for headlines, normal for reading, narrow for labels. IBM Plex Mono is for code only.
- **Square corners.** No cards, pills or shadows.
- **Dark mode** follows the system until a visitor picks a theme in the footer.
- **Motion**: the cloth weaves itself once on load and parts under the cursor. Both respect `prefers-reduced-motion`.

The tokens and every component style live in `src/components/site/site.css`.

## Stack

| Area | Tools |
|---|---|
| App | React 18, TypeScript, Vite, React Router |
| Styling | Plain CSS (`src/components/site/site.css`) |
| Content | MDX, gray-matter, react-markdown, remark-gfm, remark-math, rehype-katex |
| Integrations | Calendly, EmailJS, Giscus |
| Build scripts | Route shells, feeds and sitemap, LLM and agent files, share images, IndexNow |

## Run it locally

```bash
git clone https://github.com/zimkk/portfolio.git
cd portfolio
npm install
npm run dev
```

The contact form and Giscus comments need keys. Copy `.env.example` to `.env` and fill them in; the site runs without them, and the form falls back to a `mailto:` link.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the Vite dev server |
| `npm run build` | Builds the bundle, then generates the route shells, search index, feeds, sitemap and the LLM and agent files in `public/` and `dist/` |
| `npm run preview` | Serves the production build |
| `npm run lint` | Runs ESLint |
| `npm run og:images` | Renders 1200x630 share images into `public/images/og/`. Add `-- --force` to re-render existing ones |
| `npm run screenshots` | Captures the project screenshots used on the work pages |
| `npm run seo:submit` | Submits URLs to IndexNow |

## Write a post

Add an `.mdx` file to `data/blog/`:

```yaml
---
title: "Your article title"
seoTitle: "Optional shorter search title, 60 characters or fewer"
publishedAt: '2026-09-03'
category: "Forward Deployed Engineering"
readTime: '10 min read'
excerpt: "Two sentences: the problem and what you did about it."
tags: ["Forward Deployed Engineering", "Enterprise AI"]
seoKeywords: ["Keyword 1", "Keyword 2"]
image: '/images/forward-deployed-services.svg'
---

# Your article title

Markdown or MDX, with LaTeX maths ($E=mc^2$), code fences and callouts.
```

The next build adds the route, the search entry, the feeds and the SEO metadata. Run `npm run og:images` to create its share image, and commit the output.

## Credits

- [Timothy Lin](https://github.com/timlrx)'s [tailwind-nextjs-starter-blog](https://github.com/timlrx/tailwind-nextjs-starter-blog), which shaped the blog layout, the tag pages and the feeds.
- [Anek](https://github.com/EkType/Anek) by Ek Type and [IBM Plex Mono](https://github.com/IBM/plex), both under the SIL Open Font License.
- [Giscus](https://giscus.app), [KaTeX](https://katex.org), [Calendly](https://calendly.com) and [Lucide](https://lucide.dev).

## License

MIT. See [`LICENSE`](./LICENSE).
