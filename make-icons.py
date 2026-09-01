#!/usr/bin/env python3
"""Generates pack/icon-*.png from the same emblem as icon.svg.

Run once and commit the output; it is not part of `npm run ship`.
    pip install pillow && python3 tools/make-icons.py
"""
import os
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "pack")
S = 1024
VOID, EDGE, TITLE, BODY = "#0a0c0b", "#2f3a3e", "#123f6d", "#10161a"
AMBER, TEAL, EXEC = "#ffb02e", "#46d3c0", "#e9e9e4"


def bezier(p0, p1, p2, p3, n=48):
    pts = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        x = u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0]
        y = u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


def emblem(rounded=True):
    """The mark on a transparent canvas, drawn at S x S."""
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=192, fill=VOID)
    else:
        d.rectangle([0, 0, S - 1, S - 1], fill=VOID)
    d.rounded_rectangle([104, 104, S - 104, S - 104], radius=128, outline=EDGE, width=16)

    # node card
    d.rounded_rectangle([208, 392, 816, 760], radius=20, fill=BODY, outline="#000000", width=8)
    d.rounded_rectangle([208, 264, 816, 400], radius=20, fill=TITLE)
    d.rectangle([208, 340, 816, 400], fill=TITLE)
    d.rounded_rectangle([208, 264, 816, 296], radius=16, fill=AMBER)
    d.rectangle([208, 284, 816, 296], fill=AMBER)

    # execution pins
    for x in (272, 672):
        d.polygon([(x, 468), (x + 72, 512), (x, 556)], fill=EXEC)

    # wires, both kept inside the node body
    for pts, col in (
        (bezier((400, 560), (500, 560), (540, 676), (688, 676)), TEAL),
        (bezier((400, 496), (500, 496), (540, 432), (676, 432)), AMBER),
    ):
        d.line(pts, fill=col, width=20, joint="curve")

    # data pins at both ends of each wire
    for box, col in (
        ([664, 652, 712, 700], TEAL), ([376, 536, 424, 584], TEAL),
        ([652, 408, 700, 456], AMBER), ([376, 472, 424, 520], AMBER),
    ):
        d.ellipse(box, fill=col)
    return img


def save(img, name, size):
    img.resize((size, size), Image.LANCZOS).save(os.path.join(OUT, name), optimize=True)
    print("  ", name, f"{size}x{size}")


base = emblem(True)
save(base, "icon-32.png", 32)
save(base, "icon-180.png", 180)
save(base, "icon-192.png", 192)
save(base, "icon-512.png", 512)

# maskable: full bleed background, emblem inside the 80% safe zone
mask = Image.new("RGBA", (S, S), VOID)
inner = emblem(False).resize((int(S * 0.66), int(S * 0.66)), Image.LANCZOS)
off = (S - inner.width) // 2
mask.paste(inner, (off, off), inner)
save(mask, "icon-maskable-512.png", 512)
print("done")
