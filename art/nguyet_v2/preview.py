"""Ghép thử cảnh trong nhà và bìa rừng theo đúng toạ độ khung 640×360 của code (bỏ qua thị sai), để soi nhanh.

    python -X utf8 art/nguyet_v2/preview.py <thư mục ra>
"""
import json
import os
import sys
import numpy as np
from PIL import Image
import table_objects

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = os.path.join(ROOT, "public", "assets")


def im(p):
    return Image.open(os.path.join(A, p)).convert("RGBA")


def put(canvas, img, cx, bottom):
    canvas.alpha_composite(img, (int(round(cx - img.width / 2)), int(round(bottom - img.height))))


def interior(meta, owl_feet):
    c = Image.new("RGBA", (640, 600), (8, 6, 13, 255))
    room = im("interior/room.png")
    put(c, room, 320, 340 + room.height - 360)  # phần sàn nối dài nằm dưới ảnh phòng gốc
    put(c, im("interior/props_front.png"), 320, 340)
    k = meta["keeper"]
    c.alpha_composite(Image.fromarray(table_objects.table_face(np.asarray(im("table/tabletop.png")))))
    # Nguyệt ngồi: cẳng tay trùng mép xa của bàn, vẽ sau mặt bàn để hai bàn tay nằm trên khăn
    top = 250 - k["forearm_row"]
    left = 320 - k["w"] / 2
    owl = im("characters/owl_idle_0.png")
    fx, fy = owl_feet
    sx, sy = meta.get("owl_feet_sprite", [owl.width // 2, owl.height - 1])
    pos = (int(left + fx - sx), int(top + fy - sy))
    c.alpha_composite(im("characters/owl_tail.png"), pos)  # đuôi rủ ra sau vai: vẽ trước Nguyệt nên nằm sau nàng
    shadow = im("characters/keeper_hand_shadow.png")
    shadow.putalpha(shadow.getchannel("A").point(lambda a: a * 11 // 20))
    put(c, shadow, 320, top + k["h"])
    c.alpha_composite(im("characters/keeper_head_idle.png"), (int(left), int(top)))
    put(c, im("characters/keeper_body_0.png"), 320, top + k["h"])
    put(c, im("characters/keeper_hand_rest.png"), 320, top + k["h"])  # bàn tay đan + cẳng tay (lớp nghỉ)
    c.alpha_composite(owl, pos)
    _, _, faces = table_objects.build()
    for name, (u, v) in table_objects.PLACE.items():
        img, foot, flame = faces[name]
        x, y, _ = table_objects.project(u, v)
        x, y = round(x), round(y)
        c.alpha_composite(Image.fromarray(img), (x - foot[0], y - foot[1]))
        if flame:
            put(c, im("interior/flame_0.png"), x - foot[0] + flame[0], y - foot[1] + flame[1] + 1)
    return c


def forest():
    c = Image.new("RGBA", (640, 360), (10, 11, 28, 255))
    for p, bottom in (("sky.png", 360), ("sky_glow.png", 360), ("house.png", 360), ("ground.png", 420), ("near.png", 360)):
        put(c, im(f"forest/{p}"), 320, bottom)
    return c


if __name__ == "__main__":
    out = sys.argv[1]
    meta = json.load(open(os.path.join(ROOT, "art", "nguyet_v2", "_meta.json")))
    feet = meta["owl_feet"]
    i = interior(meta, feet)
    i.crop((0, 0, 640, 360)).resize((1280, 720), Image.NEAREST).save(os.path.join(out, "prev_inside.png"))
    i.crop((0, 200, 640, 560)).resize((1280, 720), Image.NEAREST).save(os.path.join(out, "prev_table.png"))
    i.crop((210, 60, 430, 260)).resize((880, 800), Image.NEAREST).save(os.path.join(out, "prev_keeper.png"))
    forest().resize((1280, 720), Image.NEAREST).save(os.path.join(out, "prev_forest.png"))
