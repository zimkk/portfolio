"""Responsive image variants and the size manifest the site reads.

Run after adding or replacing a raster image:  python scripts/make-responsive-images.py

For each configured image it writes <name>-<width>.avif and <name>-<width>.webp next to the original,
and records every image's intrinsic size (rasters and SVGs) in src/data/image-sizes.json, which
src/components/ui/ResponsiveImage.tsx uses for srcset, sizes and width/height (no layout shift).
Outputs are committed; the Vercel build does not need Python.
"""
import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / 'public'
MANIFEST = ROOT / 'src' / 'data' / 'image-sizes.json'

# Widths are picked from the rendered sizes (desktop and mobile, at 1x and 2x).
VARIANTS = {
    'images/profile-hero.webp': [96, 384, 576, 768],
    'images/projects/*.webp': [400, 720, 1440],
    'images/blogs/*.jpg': [480, 800, 1376],
    'images/blogs/*.png': [480, 800, 1376],
    'images/blogs/*.webp': [480, 800, 1376],
}
VARIANT_NAME = re.compile(r'-\d+$')


def svg_size(path: Path):
    head = path.read_text(encoding='utf-8', errors='ignore')[:2000]
    box = re.search(r'viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)', head)
    if box:
        return round(float(box.group(1))), round(float(box.group(2)))
    w, h = re.search(r'\bwidth="([\d.]+)', head), re.search(r'\bheight="([\d.]+)', head)
    return (round(float(w.group(1))), round(float(h.group(1)))) if w and h else None


def main():
    manifest = {}
    for pattern, widths in VARIANTS.items():
        for src in sorted(PUBLIC.glob(pattern)):
            if VARIANT_NAME.search(src.stem):
                continue
            with Image.open(src) as image:
                image = image.convert('RGB') if image.mode not in ('RGB', 'RGBA') else image
                width, height = image.size
                done = []
                for target in widths:
                    if target > width:
                        continue
                    resized = image if target == width else image.resize((target, round(height * target / width)), Image.LANCZOS)
                    resized.save(src.with_name(f'{src.stem}-{target}.webp'), 'WEBP', quality=78, method=6)
                    resized.save(src.with_name(f'{src.stem}-{target}.avif'), 'AVIF', quality=55, speed=4)
                    done.append(target)
            manifest['/' + src.relative_to(PUBLIC).as_posix()] = {'width': width, 'height': height, 'widths': done}
            print(f'{src.relative_to(PUBLIC)} {width}x{height} -> {done}')

    # Intrinsic size of every other site image, for width/height attributes.
    for src in sorted((PUBLIC / 'images').rglob('*')):
        key = '/' + src.relative_to(PUBLIC).as_posix()
        if key in manifest or '/og/' in key or not src.is_file() or VARIANT_NAME.search(src.stem):
            continue
        if src.suffix == '.svg':
            size = svg_size(src)
        elif src.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp', '.avif'):
            with Image.open(src) as image:
                size = image.size
        else:
            size = None
        if size:
            manifest[key] = {'width': size[0], 'height': size[1]}

    MANIFEST.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + '\n', encoding='utf-8')
    print(f'{len(manifest)} images in {MANIFEST.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
