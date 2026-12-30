import { DYE, draftFor, noise, type Dye } from './drafts';

/** Draws a cloth at the canvas's own size, thread by thread. */
export function weave(canvas: HTMLCanvasElement, slug: string, pitch: number) {
  const { clientWidth: width, clientHeight: height } = canvas;
  const context = canvas.getContext('2d');
  if (!context || !width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const cols = Math.round(width / pitch);
  const rows = Math.round(height / pitch);
  const px = canvas.width / cols;
  const py = canvas.height / rows;
  const gap = Math.max(1, Math.round(Math.min(px, py) * 0.12));
  const draft = draftFor(slug);

  const strand = (x: number, y: number, horizontal: boolean, dye: Dye, below: boolean) => {
    const left = Math.round(x * px);
    const top = Math.round(y * py);
    const w = Math.round((x + 1) * px) - left;
    const h = Math.round((y + 1) * py) - top;
    context.fillStyle = DYE[dye];
    if (horizontal) context.fillRect(left, top + gap, w, h - gap);
    else context.fillRect(left + gap, top, w - gap, h);
    // Light catches the top of a raised thread and falls off where it dips under the next one.
    const uneven = noise(horizontal ? y : x, horizontal ? 7 : 11) * 0.09;
    context.fillStyle = below ? `rgba(12,8,30,${0.3 + uneven})` : `rgba(12,8,30,${uneven})`;
    if (horizontal) context.fillRect(left, top + gap, w, h - gap);
    else context.fillRect(left + gap, top, w - gap, h);
    if (below) return;
    const edge = Math.max(1, Math.round(gap * 0.9));
    context.fillStyle = 'rgba(255,255,255,.2)';
    if (horizontal) context.fillRect(left, top + gap, w, edge);
    else context.fillRect(left + gap, top, edge, h);
    context.fillStyle = 'rgba(12,8,30,.2)';
    if (horizontal) context.fillRect(left, top + h - edge, w, edge);
    else context.fillRect(left + w - edge, top, edge, h);
  };

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const { over, warp, weft } = draft.cell(x, y, cols, rows);
      if (warp && weft) {
        strand(x, y, !over, over ? warp : weft, true);
        strand(x, y, over, over ? weft : warp, false);
      } else if (warp) strand(x, y, false, warp, false);
      else if (weft) strand(x, y, true, weft, false);
    }
  }
}
