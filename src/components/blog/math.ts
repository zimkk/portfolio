// Loaded only for posts that contain LaTeX, so KaTeX's script, styles and fonts stay off every other page.
import 'katex/dist/katex.min.css';

export { default as remarkMath } from 'remark-math';
export { default as rehypeKatex } from 'rehype-katex';
