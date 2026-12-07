"""Generate full-frame responsive plant images and their source-size manifest.

Requires Node.js and Python 3 with Pillow/WebP support. Run this script by its
path from any working directory. The generated WebP files and JSON manifest are
committed assets; this script is not required for the normal website build.
"""

import json
from pathlib import Path
import subprocess

from PIL import Image, ImageOps, features


root = Path(__file__).resolve().parents[1]
if not features.check("webp"):
    raise RuntimeError("Pillow must be installed with WebP support.")

catalogue = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    'import { plants } from "./src/data/plants.js";'
    'console.log(JSON.stringify(plants.filter(plant => plant.thumbnail)'
    '.map(({ id, image, thumbnail }) => ({ id, image, thumbnail }))));',
], cwd=root, text=True))

output = root / "public/images/responsive"
output.mkdir(parents=True, exist_ok=True)
manifest = {}
original_bytes = 0
responsive_bytes = 0

for plant in catalogue:
    source = root / "public" / plant["image"].lstrip("/")
    target = output / (plant["id"] + ".webp")
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert("RGB")
        original_size = image.size
        image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
        options = {"icc_profile": original.info["icc_profile"]} if original.info.get("icc_profile") else {}
        image.save(target, "WEBP", quality=85, method=6, **options)
        expected_size = image.size

    with Image.open(target) as check:
        check.load()
        assert check.format == "WEBP" and check.size == expected_size, target
        assert check.width <= original_size[0] and check.height <= original_size[1], target

    thumbnail = root / "public" / plant["thumbnail"].lstrip("/")
    with Image.open(thumbnail) as small:
        small = ImageOps.exif_transpose(small)
        thumbnail_size = small.size

    manifest[plant["id"]] = {
        "src": "/images/responsive/" + target.name,
        "width": expected_size[0],
        "height": expected_size[1],
        "thumbnailWidth": thumbnail_size[0],
        "thumbnailHeight": thumbnail_size[1],
    }
    original_bytes += source.stat().st_size
    responsive_bytes += target.stat().st_size
    if expected_size[0] <= thumbnail_size[0]:
        print(f"{plant['id']}: responsive source is no wider than the thumbnail; use one width candidate.")

(root / "src/data/plantImageSources.json").write_text(
    json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(f"Generated {len(manifest)} full-frame responsive images: {original_bytes:,} → {responsive_bytes:,} bytes")
