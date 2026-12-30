// Renders 1200x630 JPEG social cards into public/images/og/.
// Social platforms (LinkedIn, X, Facebook, Slack) don't render SVG og:images, and several
// blog covers are SVG, so every route gets a rasterized card. Run locally after adding
// posts (`npm run og:images`) and commit the output; the Vercel build only references them.
import { mkdir, readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
import matter from 'gray-matter';
import { chromium } from 'playwright';

const root = path.resolve('.');
const publicDir = path.join(root, 'public');
const outDir = path.join(publicDir, 'images', 'og');
const blogDir = path.join(root, 'data', 'blog');
const force = process.argv.includes('--force');

const services = {
  'forward-deployed-engineer': 'Forward Deployed Engineering',
  'applied-ai-consulting': 'Applied AI Consulting',
  'ai-agent-development': 'AI Agent & RAG Development',
  'n8n-automation-consultant': 'AI Automations & n8n Consulting',
  'full-stack-software-development': 'Full-Stack Software Development',
};

const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const mimeTypes = { '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
const dataUris = new Map();
// setContent pages can't load file:// URLs, so images are inlined as data URIs.
const fileUrl = (publicPath) => dataUris.get(publicPath);
async function preload(publicPath) {
  if (!publicPath || dataUris.has(publicPath)) return;
  const bytes = await readFile(path.join(publicDir, publicPath));
  dataUris.set(publicPath, `data:${mimeTypes[path.extname(publicPath)]};base64,${bytes.toString('base64')}`);
}

// Image-only card: the cover already carries the post's visual title.
const coverCard = (image) => `<!doctype html><html><body style="margin:0;width:1200px;height:630px;background:#08090c;overflow:hidden">
  <img src="${fileUrl(image)}" style="width:1200px;height:630px;object-fit:cover;object-position:center"></body></html>`;

// Brand fonts, inlined so the card renders exactly like the site.
const fontFace = async (file, family, weight) => `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${(await readFile(path.join(publicDir, 'fonts', file))).toString('base64')}) format('woff2')}`;
const fonts = [
  await fontFace('anek-latin-var.woff2', 'Anek Latin', '100 800;font-stretch:75% 125%'),
].join('');

// The site's own weaving code, so a card shows the same cloth as the page it links to.
const weaver = (await build({
  stdin: { contents: "import { weave } from './src/components/weave/weave.ts'; document.querySelectorAll('canvas').forEach((c) => weave(c, c.dataset.cloth, +c.dataset.pitch));", resolveDir: root },
  bundle: true, write: false, minify: true,
})).outputFiles[0].text;

// Text card in the site's own system: white ground, wide type, selvedge along the bottom,
// and either an image or the project's cloth on the right.
const textCard = (label, title, { image, cloth, subtitle = '' } = {}) => {
  const side = image || cloth;
  const size = title.length > 80 ? 46 : title.length > 50 ? 56 : title.length > 24 ? 70 : 88;
  return `<!doctype html><html><head><style>${fonts}</style></head>
<body style="margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#FFFFFF;color:#1B1830;font-family:'Anek Latin',Arial,sans-serif">
  ${image ? `<img src="${fileUrl(image)}" style="position:absolute;right:0;top:0;width:440px;height:594px;object-fit:cover;object-position:top">` : ''}
  ${cloth ? `<canvas data-cloth="${cloth}" data-pitch="10" style="position:absolute;right:0;top:0;width:440px;height:594px"></canvas>` : ''}
  <div style="position:absolute;left:64px;top:60px;width:${side ? 650 : 1040}px">
    <div style="font-size:26px;color:#57536B">${escapeHtml(label)}</div>
    <div data-fit style="margin-top:18px;font-stretch:114%;font-weight:640;font-size:${size}px;line-height:1;letter-spacing:-.03em;text-wrap:balance">${escapeHtml(title)}</div>
    ${subtitle ? `<div style="margin-top:24px;font-size:28px;line-height:1.34;text-wrap:pretty">${escapeHtml(subtitle)}</div>` : ''}
  </div>
  <div style="position:absolute;left:64px;bottom:64px;font-size:26px"><b style="font-weight:640;font-stretch:112%">Hassan Nazir</b> &nbsp;hassannazir.dev</div>
  <canvas data-cloth="footer-selvedge" data-pitch="6" style="position:absolute;left:0;bottom:0;width:1200px;height:36px"></canvas>
  <script>${weaver}</script>
</body></html>`;
};

const work = JSON.parse(await readFile(path.join(root, 'src', 'data', 'work.json'), 'utf8')).projects;
const blogFiles = (await readdir(blogDir)).filter((f) => /.mdx?$/.test(f));
const blogMeta = await Promise.all(blogFiles.map(async (file) => ({ file, data: matter(await readFile(path.join(blogDir, file), 'utf8')).data })));
for (const p of ['/images/profile-hero.webp', ...work.map((w) => w.image).filter(Boolean), ...blogMeta.map(({ data }) => data.image || '/images/forward-deployed-services.svg')]) await preload(p);

const jobs = [
  { key: 'default', html: textCard('Forward deployed engineer', 'Hassan Nazir', { image: '/images/profile-hero.webp', subtitle: 'AI automation, AI agents and full-stack software, built inside the teams that use them.' }) },
  { key: 'services', html: textCard('Services', 'Pick the problem. Not the buzzword.', { image: '/images/profile-hero.webp', subtitle: 'Forward deployed engineering, applied AI, agents and RAG, n8n automation, full-stack software.' }) },
  { key: 'blogs', html: textCard('Field notes', 'Field notes from production work.', { image: '/images/profile-hero.webp', subtitle: 'Applied AI, agents, RAG, automation and security engineering.' }) },
  { key: 'about', html: textCard('About', 'QA, full-stack, architecture, AI. Same person.', { image: '/images/profile-hero.webp', subtitle: 'AI Environment Engineer at Outsentia. ML Researcher at Anthology. AI Architect at Uno OS.' }) },
  { key: 'work', html: textCard('Work', 'Products and code, running in production.', { image: '/images/projects/n8nhub.webp', subtitle: 'Live products and public source, each with its own write-up.' }) },
  { key: 'contact', html: textCard('Contact', 'Tell me what needs to work.', { image: '/images/profile-hero.webp', subtitle: 'Send a short brief or book a 30 minute call.' }) },
  ...work.map((w) => ({ key: `work-${w.slug}`, html: textCard(w.kind === 'repo' ? 'Public source' : w.live ? 'Live product' : 'Product', w.name, { image: w.image, cloth: w.image ? undefined : w.slug, subtitle: w.summary }) })),
  ...Object.entries(services).map(([slug, title]) => ({ key: `service-${slug}`, html: textCard('Services', title, { cloth: slug }) })),
];

for (const file of (await readdir(blogDir)).filter((f) => /\.mdx?$/.test(f))) {
  const { data } = matter(await readFile(path.join(blogDir, file), 'utf8'));
  const slug = file.replace(/\.mdx?$/, '');
  const image = data.image || '/images/forward-deployed-services.svg';
  // Bespoke per-post covers live in /images/blogs; shared covers get a titled card instead.
  jobs.push({ key: slug, html: image.startsWith('/images/blogs/') ? coverCard(image) : textCard(data.category || 'Field notes', data.title || slug, { image }) });
}

await mkdir(outDir, { recursive: true });
// Fall back to the system Chrome when Playwright's bundled browser build isn't downloaded.
const browser = await chromium.launch()
  .catch(() => chromium.launch({ channel: 'chrome' }))
  .catch(() => chromium.launch({ channel: 'msedge' }));
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let rendered = 0;
for (const job of jobs) {
  const out = path.join(outDir, `${job.key}.jpg`);
  if (!force && await stat(out).then(() => true, () => false)) continue;
  await page.setContent(job.html, { waitUntil: 'load' });
  // A single long word cannot wrap, so shrink the title until it fits its column.
  await page.evaluate(async () => {
    await document.fonts.ready;
    const title = document.querySelector('[data-fit]');
    if (!title) return;
    let size = parseFloat(title.style.fontSize);
    while (title.scrollWidth > title.clientWidth && size > 40) title.style.fontSize = `${size -= 2}px`;
  });
  await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
  rendered += 1;
}
await browser.close();
console.log(`Rendered ${rendered} of ${jobs.length} social cards into public/images/og/.`);
