# Prompt Tách Lớp Parallax Ngoại Thất (`ForestScene.tsx` — Gemini Web)

> **Cách dùng:** Dán lần lượt các prompt dưới đây vào **CHÍNH CUỘC CHAT GEMINI WEB** vừa tạo ra ảnh ngoại thất *Lầu Trăng Dưới Tán Liễu Cổ Thụ* đã chốt (không cần tạo chat mới hay upload lại ảnh) để AI giữ nguyên 100% góc máy, tỉ lệ, bảng màu chàm-mận / lam-bạc / hổ phách và phong cách *lineless painterly pixel art*.

Các lớp tách ra ánh xạ trực tiếp vào `src/components/scene/ForestScene.tsx` (`640×360` widescreen):

---

## Prompt 1 — Tách Nền Trời Đêm & Dãy Núi Sương Xa (`sky.png` + `far.png`)

```text
Keep the EXACT same camera angle, lineless painterly pixel-art style, crescent moon, starry twilight-indigo sky, and layered misty blue-silver mountain ridges from the previous exterior image.

REMOVE COMPLETELY:
- Remove the two-tier Moon-Gate house and porch completely
- Remove the giant ancient weeping willow tree completely
- Remove the stone footpath, stone lanterns, wild lavender bushes, fireflies, and overhanging dark willow fronds on the left and right edges

Leave ONLY the clean uninterrupted night sky, crescent moon, faint stars, and layered misty blue-silver mountains fading softly down into midnight mist at the bottom. Same 16:9 640x360 pixel-art aesthetic, zero black outlines, no UI, no text.
```

---

## Prompt 2 — Tách Ngôi Nhà Nguyệt Môn & Cây Liễu Cổ Thụ (`house.png` + `mid.png`)

```text
Using the EXACT same scale, position, lighting, and lineless painterly pixel-art style as the previous exterior image, isolate ONLY the two-tier dark plum-lacquered Moon-Gate sanctuary house (with its glowing circular upper Moon-Gate window, glowing central wooden porch doorway, hanging brass lantern, floor candles, and curved dark-slate roof) AND the giant ancient weeping willow tree arching beside it on a completely flat, solid pure neon-green chroma-key background (#00FF00).

Remove the sky, crescent moon, distant mountains, ground mist, stone footpath, stone lanterns, lavender bushes, fireflies, and left/right foreground hanging willow branches—replace all of that area with flat solid #00FF00 green. Keep crisp pixel edges with zero soft blur or glow bleeding onto the green background.
```

---

## Prompt 3 — Tách Con Đường Đá, Đèn Đá & Bụi Oải Hương (`ground.png`)

```text
Using the EXACT same camera perspective, scale, and lineless painterly pixel-art style as the previous exterior image, isolate ONLY the lower ground plane on a completely flat, solid pure neon-green chroma-key background (#00FF00):
- The centered mossy dark-slate flagstone footpath leading straight toward the porch
- The four glowing mossy stone lanterns flanking the path
- The dark midnight-indigo grass, wild purple lavender tufts, and dark ground silhouettes along the bottom half

Remove the house, the giant willow tree, the sky, mountains, floating mist, and top overhanging willow branches—replace everything above the ground horizon with flat solid #00FF00 green. Keep crisp pixel edges with zero soft blur against the #00FF00 background.
```

---

## Prompt 4 — Tách Cành Liễu Rủ Tiền Cảnh Hai Mép (`near.png`)

```text
Using the EXACT same framing and lineless painterly pixel-art style as the previous exterior image, isolate ONLY the near-camera foreground framing silhouettes on a completely flat, solid pure neon-green chroma-key background (#00FF00):
- The dark silhouetted overhanging weeping willow fronds draping down from the extreme top-left and top-right corners
- The dark silhouetted lavender stems and grass blades strictly along the extreme bottom-left and bottom-right corners

Replace the entire center of the frame (sky, mountains, house, giant willow, path, lanterns) with flat solid #00FF00 green. Keep crisp pixel edges with zero soft anti-aliasing against the #00FF00 background.
```
