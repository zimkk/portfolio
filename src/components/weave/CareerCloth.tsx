import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CRAFT_LABEL, jobs, period, type Craft } from '../../data/career';
import { noise } from './drafts';

/** Months since January 2020; the end month of a stint is worked through to its last day. */
const months = (value: string) => {
  const [year, month] = value.split('-').map(Number);
  return (year - 2020) * 12 + month - 1;
};
const today = new Date();
const NOW = (today.getFullYear() - 2020) * 12 + today.getMonth() + today.getDate() / 31;
const START = months(jobs[0].stints[0].start);
const YEARS = Array.from({ length: today.getFullYear() - 2020 }, (_, index) => 2021 + index);
/** Share of the width given to the past; the rest is for loose ends. */
const WOVEN = 0.87;

const at = (month: number) => ((month - START) / (NOW - START)) * WOVEN;
const lanes = jobs.map((job) => ({
  ...job,
  spans: job.stints.map(({ start, end }) => ({ from: at(months(start)), to: end ? at(Math.min(months(end) + 1, NOW)) : null })),
}));

const CRAFTS: Craft[] = ['qa', 'software', 'ai'];

/** Where a job's sewn-on label goes: before its band if there is room, otherwise after it. */
function labelSide(lane: (typeof lanes)[number]) {
  const first = lane.spans[0].from;
  if (first > 0.1) return { side: 'before' as const, at: first };
  return { side: 'after' as const, at: lane.spans[lane.spans.length - 1].to ?? WOVEN };
}

type Loom = { setActive: (index: number | null) => void; destroy: () => void };

function createLoom(canvas: HTMLCanvasElement): Loom {
  const context = canvas.getContext('2d')!;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let pitch = 6;
  let laneHeight = 0;
  let bandTop = 0;
  let threads = 5;
  let warpX: number[] = [];
  let warpShift = new Float32Array(0);
  let warpSpeed = new Float32Array(0);
  let ink = { warp: '', year: '', qa: '', software: '', ai: '' };
  let active: number | null = null;
  let progress = still ? 1 : 0;
  let began = 0;
  let frame = 0;
  let pointer: { x: number; y: number } | null = null;
  let settleY = 0;

  const readInk = () => {
    const style = getComputedStyle(canvas);
    const get = (name: string) => style.getPropertyValue(name).trim();
    ink = { warp: get('--warp'), year: get('--warp-year'), qa: get('--qa'), software: get('--software'), ai: get('--ai') };
  };

  const measure = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const style = getComputedStyle(canvas);
    laneHeight = parseFloat(style.getPropertyValue('--lane'));
    bandTop = parseFloat(style.getPropertyValue('--band-top'));
    threads = parseInt(style.getPropertyValue('--threads'), 10);
    pitch = parseFloat(style.getPropertyValue('--pitch'));
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    const count = Math.round((width * WOVEN) / pitch);
    warpX = Array.from({ length: count + 1 }, (_, index) => (index / count) * width * WOVEN);
    warpShift = new Float32Array(count + 1);
    warpSpeed = new Float32Array(count + 1);
    readInk();
  };

  /** How strongly a pluck at settleY is felt at height y. */
  const reach = (y: number) => Math.exp(-(((y - settleY) / 62) ** 2));

  const paint = () => {
    context.clearRect(0, 0, width, height);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const front = progress * width;

    // Warp: one thread every few weeks, a heavier one each January.
    const yearAt = new Set(YEARS.map((year) => Math.round((at((year - 2020) * 12) / WOVEN) * (warpX.length - 1))));
    warpX.forEach((x, index) => {
      const isYear = yearAt.has(index);
      const shift = warpShift[index];
      context.beginPath();
      context.strokeStyle = isYear ? ink.year : ink.warp;
      context.lineWidth = isYear ? 1.5 : 1;
      const bottom = height - 2 - noise(index) * 14;
      context.moveTo(x, 0);
      if (Math.abs(shift) < 0.05) context.lineTo(x, bottom);
      else for (let y = 0; y <= bottom; y += 7) context.lineTo(x + shift * reach(y), y);
      context.stroke();
    });

    lanes.forEach((lane, laneIndex) => {
      const color = ink[lane.craft];
      context.globalAlpha = active === null || active === laneIndex ? 1 : 0.16;
      const top = laneIndex * laneHeight + bandTop;
      lane.spans.forEach((span, spanIndex) => {
        const from = span.from * width;
        const to = (span.to ?? WOVEN) * width;
        for (let row = 0; row < threads; row += 1) {
          const y = top + row * pitch + pitch / 2;
          const seed = laneIndex * 31 + spanIndex * 7 + row;
          const start = Math.max(from - 3 - noise(seed) * 9, -2);
          const end = to + (span.to === null ? 0 : 3 + noise(seed, 1) * 13);
          if (front < start) continue;
          context.beginPath();
          context.strokeStyle = color;
          context.lineWidth = pitch - 0.9;
          context.lineCap = 'butt';
          context.moveTo(start, y);
          context.lineTo(Math.min(end, front), y);
          context.stroke();

          // Still employed: the thread leaves the cloth and runs off the page.
          if (span.to === null && front > to) {
            const spread = (row - (threads - 1) / 2) * (3.5 + noise(seed, 5) * 4);
            const fall = (noise(seed, 2) - 0.35) * laneHeight * 0.75;
            const run = width - to;
            context.save();
            context.beginPath();
            context.rect(to - 1, 0, front - to + 1, height);
            context.clip();
            context.beginPath();
            context.lineWidth = pitch - 2.4;
            context.moveTo(to - 1, y);
            context.bezierCurveTo(to + run * 0.35, y, to + run * 0.45, y + spread + fall, width + 6, y + spread * 1.6 + fall * (0.5 + noise(seed, 3)));
            context.stroke();
            context.restore();
          }
        }

        // Two over, two under, stepping one thread each row: a twill, in a paler shade of the weft.
        const limit = Math.min(to, front);
        const gauge = warpX[1] - warpX[0];
        for (let row = 0; row < threads; row += 1) {
          const y = top + row * pitch;
          const push = reach(y + pitch / 2);
          for (let index = Math.max(Math.ceil(from / gauge), 0); index < warpX.length && warpX[index] <= limit; index += 1) {
            const x = warpX[index] + warpShift[index] * push;
            // Where the weft dips under its neighbour it falls into shade.
            context.fillStyle = 'rgba(12, 8, 30, .2)';
            context.fillRect(x + gauge * 0.36, y + 0.7, gauge * 0.28, pitch - 1.4);
            if ((index + row) % 4 > 1) continue;
            context.fillStyle = color;
            context.fillRect(x - gauge * 0.36, y - 0.4, gauge * 0.72, pitch + 0.8);
            context.fillStyle = 'rgba(255, 255, 255, .58)';
            context.fillRect(x - gauge * 0.36, y - 0.4, gauge * 0.72, pitch + 0.8);
            context.fillStyle = 'rgba(12, 8, 30, .16)';
            context.fillRect(x + gauge * 0.2, y - 0.4, gauge * 0.16, pitch + 0.8);
          }
        }
      });
      context.globalAlpha = 1;
    });
  };

  const tick = (time: number) => {
    frame = 0;
    let busy = false;
    if (progress < 1) {
      if (!began) began = time;
      const t = Math.min((time - began) / 2200, 1);
      progress = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      busy = progress < 1;
    }
    if (pointer) settleY += (pointer.y - settleY) * 0.35;
    warpX.forEach((x, index) => {
      let target = 0;
      if (pointer) {
        const distance = x - pointer.x;
        if (Math.abs(distance) < 90) target = Math.sign(distance || 1) * 11 * Math.exp(-((distance / 34) ** 2));
      }
      warpSpeed[index] = (warpSpeed[index] + (target - warpShift[index]) * 0.16) * 0.8;
      warpShift[index] += warpSpeed[index];
      if (Math.abs(warpSpeed[index]) > 0.02 || Math.abs(target - warpShift[index]) > 0.05) busy = true;
    });
    if (pointer && Math.abs(pointer.y - settleY) > 0.5) busy = true;
    paint();
    if (busy) wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

  const onMove = (event: PointerEvent) => {
    if (still || event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    const next = { x: event.clientX - box.left, y: event.clientY - box.top };
    if (!pointer) settleY = next.y;
    pointer = next;
    wake();
  };
  const onLeave = () => { pointer = null; wake(); };
  const onTheme = () => { readInk(); wake(); };
  const host = canvas.parentElement!;
  const observer = new ResizeObserver(() => { measure(); paint(); });

  measure();
  observer.observe(canvas);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);
  window.addEventListener('hn-theme', onTheme);
  wake();

  return {
    setActive: (index) => { active = index; wake(); },
    destroy: () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('hn-theme', onTheme);
    },
  };
}

/**
 * Every job since 2020 as one piece of cloth. Time runs left to right, each job is a band of weft,
 * and the jobs that are still going leave their threads loose at the right-hand edge.
 */
export default function CareerCloth() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const loom = useRef<Loom | null>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    loom.current = createLoom(canvas.current);
    return () => loom.current?.destroy();
  }, []);
  useEffect(() => loom.current?.setActive(active), [active]);

  const job = active === null ? null : lanes[active];
  return (
    <figure className="cloth" aria-label="Career timeline since 2020">
      <div className="cloth-years" aria-hidden="true">
        {YEARS.map((year) => <span key={year} style={{ left: `${at((year - 2020) * 12) * 100}%` }}>{year}</span>)}
        <span className="cloth-now" style={{ left: `${WOVEN * 100}%` }}>Now</span>
      </div>
      <div className="cloth-loom" style={{ height: `calc(var(--lane) * ${lanes.length} + 22px)` }} onPointerLeave={() => setActive(null)}>
        <canvas ref={canvas} aria-hidden="true" />
        <ol>
          {lanes.map((lane, index) => {
            const label = labelSide(lane);
            return (
              <li key={lane.org} onPointerEnter={(event) => event.pointerType !== 'touch' && setActive(index)}>
                <button
                  type="button"
                  className={`cloth-label is-${label.side}${lane.spans[0].from > 0.5 ? ' is-late' : ''}`}
                  style={{ '--at': `${label.at * 100}%`, '--from': `${lane.spans[0].from * 100}%` } as CSSProperties}
                  aria-label={`${lane.org}, ${lane.role}, ${period(lane)}`}
                  aria-pressed={active === index}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(index)}
                >
                  <b>{lane.org}</b>
                  <span>{lane.role.split(' & ')[0]}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="cloth-caption" aria-live="polite">
        {job ? (
          <p key={job.org}><b>{job.org}</b> {period(job)}. {job.type}. {job.detail}</p>
        ) : (
          <>
            <p>Every job since 2020, woven month by month. The loose threads are the ones I'm still working on.</p>
            <ul>{CRAFTS.map((craft) => <li key={craft} data-craft={craft}>{CRAFT_LABEL[craft]}</li>)}</ul>
          </>
        )}
      </figcaption>
    </figure>
  );
}
