"""Генерирует иконки Skillport (PNG и ICO) без внешних зависимостей, кроме Pillow."""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
BUILD_DIR = ROOT / "build"
PUBLIC_DIR = ROOT / "public"

SIZE = 2048
MARGIN = 92
RADIUS = 448
INK = (9, 16, 24, 255)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def mix(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        round(lerp(c1[0], c2[0], t)),
        round(lerp(c1[1], c2[1], t)),
        round(lerp(c1[2], c2[2], t)),
    )


def build_gradient() -> Image.Image:
    """Диагональный лаймово-бирюзовый градиент с мягким бликом."""
    c1 = (218, 253, 146)
    c_mid = (173, 242, 112)
    c2 = (96, 226, 208)
    small = 256
    gradient = Image.new("RGB", (small, small))
    pixels = gradient.load()

    for y in range(small):
        for x in range(small):
            t = (x * 0.58 + y * 0.42) / (small - 1)
            if t < 0.5:
                color = mix(c1, c_mid, t / 0.5)
            else:
                color = mix(c_mid, c2, (t - 0.5) / 0.5)

            # Мягкий светлый блик в верхнем левом углу.
            highlight = max(0.0, 1.0 - (x * 0.55 + y * 0.45) / (small * 0.62)) * 0.20
            color = mix(color, (255, 255, 255), highlight)

            # Лёгкое затемнение к нижнему правому углу.
            shade = max(0.0, ((x * 0.35 + y * 0.65) / (small - 1) - 0.62) / 0.38) * 0.16
            color = mix(color, (10, 68, 76), shade)

            pixels[x, y] = color

    return gradient.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


def rounded_mask() -> Image.Image:
    mask = Image.new("L", (SIZE, SIZE), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle(
        (MARGIN, MARGIN, SIZE - MARGIN, SIZE - MARGIN),
        radius=RADIUS,
        fill=255,
    )
    return mask


def arc_points(cx: float, cy: float, r: float, start_deg: float, end_deg: float, steps: int = 72):
    points = []
    for index in range(steps + 1):
        angle = math.radians(lerp(start_deg, end_deg, index / steps))
        points.append((cx + r * math.cos(angle), cy + r * math.sin(angle)))
    return points


def s_centerline() -> list[tuple[float, float]]:
    points: list[tuple[float, float]] = [(41.5, 17.0), (28.5, 17.0)]
    points += arc_points(28.5, 24.5, 7.5, -90, -270)
    points += [(35.5, 32.0)]
    points += arc_points(35.5, 39.5, 7.5, -90, 90)
    points += [(22.5, 47.0)]
    return points


def draw_glyph(image: Image.Image) -> None:
    draw = ImageDraw.Draw(image)
    center = SIZE / 2
    scale = (SIZE - 2 * MARGIN) * 0.67 / 64.0
    stroke_width = round(6.3 * scale)

    points = [
        (center + (x - 32.0) * scale, center + (y - 32.0) * scale)
        for x, y in s_centerline()
    ]

    radius = stroke_width / 2.0
    for index in range(len(points) - 1):
        draw.line([points[index], points[index + 1]], fill=INK, width=stroke_width)

    # Круглые «штампы» в каждой точке делают сгибы и торцы идеально гладкими.
    for px, py in points:
        draw.ellipse((px - radius, py - radius, px + radius, py + radius), fill=INK)


def build_master() -> Image.Image:
    base = build_gradient().convert("RGBA")

    glyph_overlay = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw_glyph(glyph_overlay)

    # Тонкая внутренняя подсветка по контуру.
    contour = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    contour_draw = ImageDraw.Draw(contour)
    contour_draw.rounded_rectangle(
        (MARGIN + 5, MARGIN + 5, SIZE - MARGIN - 5, SIZE - MARGIN - 5),
        radius=RADIUS - 5,
        outline=(255, 255, 255, 46),
        width=9,
    )

    base = Image.alpha_composite(base, contour)
    base = Image.alpha_composite(base, glyph_overlay)

    mask = rounded_mask()
    result = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    result.paste(base, (0, 0), mask)
    return result


def main() -> None:
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

    master = build_master()

    icon_png = master.resize((512, 512), Image.Resampling.LANCZOS)
    icon_png.save(BUILD_DIR / "icon.png")

    square = master.resize((256, 256), Image.Resampling.LANCZOS)
    square.save(
        BUILD_DIR / "icon.ico",
        format="ICO",
        sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )

    favicon = master.resize((64, 64), Image.Resampling.LANCZOS)
    favicon.save(PUBLIC_DIR / "favicon.png")

    print("Иконки созданы:")
    print(" -", BUILD_DIR / "icon.png")
    print(" -", BUILD_DIR / "icon.ico")
    print(" -", PUBLIC_DIR / "favicon.png")


if __name__ == "__main__":
    main()
