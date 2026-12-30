import React from 'react';
import sizesData from '../../data/image-sizes.json';

// Intrinsic sizes and generated widths, written by scripts/make-responsive-images.py.
const SIZES = sizesData as Record<string, { width: number; height: number; widths?: number[] }>;

type ImgProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'>;

export interface ResponsiveImageProps extends ImgProps {
  src: string;
  alt: string;
  /** The `sizes` attribute: how wide the image renders. Defaults to its intrinsic width. */
  sizes?: string;
  width?: number;
  height?: number;
}

/** Intrinsic size of a site image, if it is in the manifest. */
export const imageSize = (src: string) => SIZES[src] ?? null;

/**
 * <picture> with AVIF and WebP at the generated widths, plus width/height so the browser
 * reserves space before the file arrives. Images without variants render as a plain <img>.
 */
export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({ src, alt, sizes, width, height, loading = 'lazy', decoding = 'async', fetchPriority, ...rest }) => {
  const info = SIZES[src];
  const w = width ?? info?.width;
  const h = height ?? info?.height;
  // React 18 only passes this attribute through in lower case.
  const priority = fetchPriority ? { fetchpriority: fetchPriority } : undefined;
  const img = <img src={src} alt={alt} width={w} height={h} loading={loading} decoding={decoding} {...priority} {...rest} />;
  if (!info?.widths?.length) return img;
  const base = src.replace(/\.[a-z0-9]+$/i, '');
  const set = (ext: string) => info.widths!.map((size) => `${base}-${size}.${ext} ${size}w`).join(', ');
  const media = sizes ?? `${info.width}px`;
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={media} />
      <source type="image/webp" srcSet={set('webp')} sizes={media} />
      {img}
    </picture>
  );
};

export default ResponsiveImage;
