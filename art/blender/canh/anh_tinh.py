"""Ghép khung hình trong nhà từ đúng các lớp ảnh web dùng: ảnh tĩnh dự phòng cho máy không có WebGL, danh sách ảnh (manifest.json), và nền
để soi Nguyệt trong phòng. Chạy sau ve_phong.py, ve_vat.py và art/nguyet_v2/vao_phong.py.

  python -X utf8 -W ignore art/blender/canh/anh_tinh.py [ảnh soi [dáng]]"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
PUB = os.path.join(ROOT, "public", "assets")
doc = lambda n: open(os.path.join(ROOT, "src", "lib", n), encoding="utf-8").read()
hang = lambda s, ten: json.loads(re.sub(r"(?<=[{,])\s*(\w+)\s*:", r'"\1":', re.search(r"const " + ten + r"[^=]*= (\{.*?\})(?: as const)?;\n", s, re.S)[1]))
GO, VAT = hang(doc("sceneArt.ts"), "TABLE_WOOD"), hang(doc("tableThings.ts"), "TABLE_THINGS")
NG, CU = hang(doc("keeperArt.ts"), "NGUYET"), hang(doc("keeperArt.ts"), "OWL")
mo = lambda p: Image.open(os.path.join(PUB, p)).convert("RGBA")


def khung(dang="nghi", nguoi=True):
    im = Image.new("RGBA", (640, 360), (8, 6, 13, 255))

    def dan(p, x, duoi):
        t = mo(p) if isinstance(p, str) else p
        o = Image.new("RGBA", im.size)
        o.paste(t, (int(round(x - t.width / 2)), int(duoi - t.height)))
        im.alpha_composite(o)

    dan("interior/room.png", 320, 450)
    dan("interior/curtains.png", 320, 450)
    dan("interior/table_wood.png", GO["table_wood"]["x"], GO["table_wood"]["bottom"])
    # khăn nghiêng theo đúng phép chiếu của tableSpace.ts, ánh nến và ánh trăng như trong TablePlane.tsx
    khan = np.asarray(mo("table/tabletop.png").convert("RGB"), float) / 255
    a = np.asarray(im).copy()
    yy, xx = np.mgrid[:360, :640] + .5
    s = (yy - 248) / (54 + .3375 * (yy - 248))
    w = 1 / (1 - .3375 * np.clip(s, 0, 1))
    u = 320 + (xx - 320) / (.46875 * w)
    q = (s >= 0) & (s <= 1) & (u >= 0) & (u < 640)
    mau = np.stack([khan[np.clip((s * 360 + d).astype(int), 0, 359), np.clip(u.astype(int), 0, 639)] for d in (-2, -1, 0, 1, 2)])
    c = mau.mean(0) * .62 + np.take_along_axis(mau, mau.sum(-1).argmax(0)[None, ..., None], 0)[0] * .38
    lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
    d = np.hypot(u - (VAT["candle_a"]["u"] + VAT["candle_b"]["u"]) / 2, s * 360 - (VAT["candle_a"]["v"] + VAT["candle_b"]["v"]) / 2)
    g = (1 / (1 + (d / 105) ** 2.2))[..., None]
    c = lin(c) * (np.array([.75, .73, .93]) + np.array([1.35, .72, .3]) * g) + np.array([.105, .036, .0095]) * g
    c = np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
    a[q, :3] = (np.clip(c, 0, 1) * 255)[q]
    im = Image.fromarray(a)
    if nguoi:
        ben = "nghi" if dang == "nghi" else "nhac_T" if "T" in dang else "nhac_P"
        for ten, cho in ((f"nguyet_bong_{dang}", "shadow"), (f"nguyet_duoi_{dang}", "lower"), (f"nguyet_tren_{ben}", "upper"), ("nguyet_dau", "head"), ("nguyet_matnho_idle", "face_low")):
            if cho in NG and os.path.exists(os.path.join(PUB, "characters", ten + ".png")):
                t = mo(f"characters/{ten}.png")
                if cho == "shadow":
                    t.putalpha(t.getchannel("A").point(lambda v: v))
                dan(t, NG[cho]["x"], NG[cho]["bottom"])
        dan("characters/bac_duoi.png", CU["x"], CU["bottom"]) if os.path.exists(os.path.join(PUB, "characters", "bac_duoi.png")) else None
        dan("characters/bac_0.png", CU["x"], CU["bottom"])
    for ten, e in VAT.items():
        k = .46875 / (1 - .3375 * e["v"] / 360)
        x, y = round(320 + (e["u"] - 320) * k), round(248 + 54 * (e["v"] / 360) / (1 - .3375 * e["v"] / 360))
        f = e["face"]
        dan(f"table/{ten}_face.png", x - f["foot"][0] + f["w"] / 2, y - f["foot"][1] + f["h"])
        if "flame" in f:
            dan("interior/flame_0.png", x + f["flame"][0], y + f["flame"][1])
    return im


if __name__ == "__main__":
    if len(sys.argv) > 1:
        khung(*sys.argv[2:3]).resize((1920, 1080), 0).convert("RGB").save(sys.argv[1])
        sys.exit()
    ngang = khung().convert("RGB")
    ngang.save(os.path.join(PUB, "fallback", "trong-nha-ngang.png"), optimize=True)
    ngang.crop((230, 20, 410, 340)).resize((360, 640), Image.NEAREST).save(os.path.join(PUB, "fallback", "trong-nha-doc.png"), optimize=True)
    p = os.path.join(PUB, "manifest.json")
    mf = json.load(open(p, encoding="utf-8"))
    mf["files"] = sorted(({"path": os.path.relpath(os.path.join(d, f), PUB).replace("\\", "/"), **dict(zip("wh", Image.open(os.path.join(d, f)).size))} for d, _, fs in os.walk(PUB) for f in fs if f.endswith(".png")), key=lambda e: e["path"])
    mf["layout"]["interior"] = {"frame": [640, 360], "scene": "art/blender/canh", "coordinates": "src/lib/sceneArt.ts, src/lib/tableThings.ts, src/lib/keeperArt.ts"}
    json.dump(mf, open(p, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=2)
