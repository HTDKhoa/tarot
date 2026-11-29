"""Ghép thử cảnh trong nhà và bìa rừng theo đúng toạ độ khung 640×360 của code (bỏ qua thị sai), để soi nhanh.

    python -X utf8 art/nguyet_v2/preview.py <thư mục ra>
"""
import json
import os
import sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = os.path.join(ROOT, "public", "assets")


def im(p):
    return Image.open(os.path.join(A, p)).convert("RGBA")


def put(canvas, img, cx, bottom):
    canvas.alpha_composite(img, (int(round(cx - img.width / 2)), int(round(bottom - img.height))))


def interior(meta, owl_feet):
    c = Image.new("RGBA", (640, 600), (8, 6, 13, 255))
    put(c, im("interior/room.png"), 320, 340)
    put(c, im("interior/props_front.png"), 320, 340)
    k = meta["keeper"]
    put(c, im("characters/keeper_idle_0.png"), 320, 252.5)
    owl = im("characters/owl_idle_0.png")
    left = 320 - k["w"] / 2
    top = 252.5 - k["h"]
    fx, fy = owl_feet
    sx, sy = meta.get("owl_feet_sprite", [owl.width // 2, owl.height - 1])
    c.alpha_composite(owl, (int(left + fx - sx), int(top + fy - sy)))
    tt = im("table/tabletop.png")
    put(c, tt, 320, 250 - meta["lip"] + tt.height)
    for (x, y) in meta.get("flames", []):
        put(c, im("interior/flame_0.png"), x, y)
    return c


def forest():
    c = Image.new("RGBA", (640, 360), (10, 11, 28, 255))
    for p, bottom in (("sky.png", 360), ("sky_glow.png", 360), ("house.png", 360), ("ground.png", 420), ("near.png", 360)):
        put(c, im(f"forest/{p}"), 320, bottom)
    return c


if __name__ == "__main__":
    out = sys.argv[1]
    meta = json.load(open(os.path.join(ROOT, "art", "nguyet_v2", "_meta.json")))
    feet = meta.get("owl_feet", meta["keeper"]["shoulder"])
    i = interior(meta, feet)
    i.crop((0, 0, 640, 360)).resize((1280, 720), Image.NEAREST).save(os.path.join(out, "prev_inside.png"))
    i.crop((0, 200, 640, 560)).resize((1280, 720), Image.NEAREST).save(os.path.join(out, "prev_table.png"))
    i.crop((210, 60, 430, 260)).resize((880, 800), Image.NEAREST).save(os.path.join(out, "prev_keeper.png"))
    forest().resize((1280, 720), Image.NEAREST).save(os.path.join(out, "prev_forest.png"))
