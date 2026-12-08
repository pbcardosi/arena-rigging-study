# -*- coding: utf-8 -*-
"""Generates every raster icon target from the approved AI-rendered master art
(icon-candidate-4.jpg - approved 2026-12: book risen up behind the shackle,
pages visible through the bow opening; replaces icon-candidate-3.jpg).
Run: python scripts/gen-icons.py
"""
import os
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, "..", "icon-candidate-4.jpg")
ACCENT = (184, 74, 8)

def out_dir(name):
    return os.path.join(BASE, "..", name)

def master():
    return Image.open(SRC).convert("RGB")

def paste_maskable(size, src):
    """Maskable: full-bleed accent canvas with the art inside the central 78% safe zone."""
    img = Image.new("RGB", (size, size), ACCENT)
    content = int(size * 0.78)
    art = src.resize((content, content), Image.LANCZOS)
    off = (size - content) // 2
    img.paste(art, (off, off))
    return img

master = master()
for name, size in [("icon-512.png", 512), ("icon-192.png", 192)]:
    master.resize((size, size), Image.LANCZOS).save(out_dir(name))

for name, size in [("icon-maskable-512.png", 512), ("icon-maskable-192.png", 192)]:
    paste_maskable(size, master).save(out_dir(name))

master.resize((180, 180), Image.LANCZOS).save(out_dir("apple-touch-icon.png"))

ico = master.resize((64, 64), Image.LANCZOS)
ico.save(out_dir("favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])
print("all icon targets written from the approved master art")
