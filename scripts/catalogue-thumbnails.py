"""Regenerate catalogue thumbnails with Python 3 and Pillow (WebP support).

Run from any directory: python3 scripts/catalogue-thumbnails.py
The committed thumbnails are used directly; this is not a build dependency.
"""

from pathlib import Path

from PIL import Image, ImageOps


catalogue = Path(__file__).resolve().parents[1] / "public/images/catalogue"
thumbnails = catalogue / "thumbs"
thumbnails.mkdir(exist_ok=True)
original_bytes = 0
thumbnail_bytes = 0
sources = sorted(catalogue.glob("*.jpg"))

for source in sources:
    target = thumbnails / (source.stem + ".webp")
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
        width = min(image.width, 640)
        height = round(image.height * width / image.width)
        image = image.resize((width, height), Image.Resampling.LANCZOS)
        image.save(target, "WEBP", quality=80, method=6)
    with Image.open(target) as check:
        check.load()
        assert check.format == "WEBP" and check.size == (width, height), target
    original_bytes += source.stat().st_size
    thumbnail_bytes += target.stat().st_size

print(f"Generated {len(sources)} thumbnails: {original_bytes:,} → {thumbnail_bytes:,} bytes")
