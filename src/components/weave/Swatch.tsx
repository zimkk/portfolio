import { useEffect, useRef } from 'react';
import { weave } from './weave';

/** A fabric sample. Drawn when it comes near the viewport and again if its size changes. */
export default function Swatch({ slug, pitch = 6, className = '' }: { slug: string; pitch?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let near = false;
    const visible = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near = true;
      weave(canvas, slug, pitch);
      visible.disconnect();
    }, { rootMargin: '400px' });
    const resized = new ResizeObserver(() => near && weave(canvas, slug, pitch));
    visible.observe(canvas);
    resized.observe(canvas);
    return () => { visible.disconnect(); resized.disconnect(); };
  }, [slug, pitch]);
  return <canvas ref={ref} className={`swatch ${className}`.trim()} aria-hidden="true" />;
}
