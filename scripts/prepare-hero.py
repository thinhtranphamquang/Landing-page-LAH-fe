"""Regenerate approved hero variants. Development only: Pillow 12.2.0 with WebP."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
folder = root / "src/assets/images"
image = Image.open(folder / "artist-intro.jpg")
image.save(folder / "artist-intro.webp", "WEBP", quality=82, method=6)
# For portrait viewports <= 3:4, object-fit: cover uses the original full height.
# Preserve the existing mobile object-position: 52% center, not a new art direction.
width = image.height * 3 // 4
left = round((image.width - width) * 0.52)
image.crop((left, 0, left + width, image.height)).save(
    folder / "artist-intro-portrait.webp", "WEBP", quality=82, method=6
)
for name in ("artist-intro.webp", "artist-intro-portrait.webp"):
    print(name, (folder / name).stat().st_size)
