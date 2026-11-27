"""Generate responsive images from content/ into static/img/.

Run after adding or changing a screenshot or the avatar (needs Pillow):
    python scripts/images.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "static" / "img"
NAVY = (10, 25, 47)


def variants(source, name, widths):
    image = Image.open(source)
    if image.mode == "RGBA":
        base = Image.new("RGB", image.size, NAVY)
        base.paste(image, mask=image.getchannel("A"))
        image = base
    image = image.convert("RGB")
    for width in sorted({min(w, image.width) for w in widths}):
        size = (width, round(image.height * width / image.width))
        resized = image.resize(size, Image.LANCZOS)
        stem = OUT / f"{name}-{width}"
        resized.save(f"{stem}.avif", quality=63)
        resized.save(f"{stem}.webp", quality=82, method=6)
        resized.save(f"{stem}.jpg", quality=82, optimize=True, progressive=True)
        print(stem.name, size)


OUT.mkdir(parents=True, exist_ok=True)
variants(ROOT / "content/about/me.jpg", "avatar", [320, 512])
for shot in sorted((ROOT / "content/projects/featured").glob("*/screenshot.*")):
    variants(shot, shot.parent.name, [400, 700, 1100])
