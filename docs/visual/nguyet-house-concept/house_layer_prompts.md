# Prompt Tách Lớp Asset Ngôi Nhà (Bước 2 — Gemini Web)

> **Cách dùng:** Dán trực tiếp các prompt dưới đây vào **CHÍNH CUỘC CHAT GEMINI WEB** vừa tạo ra bức ảnh Moon-Gate Sanctuary đã chốt (không cần tạo chat mới và không cần upload lại ảnh) để AI giữ nguyên 100% góc máy, kiến trúc Nguyệt Môn, màu sắc và tỉ lệ pixel.

---

## Prompt 1 — Tách Lớp Nền Sạch (`room.png` + `props_mid.png`, Bỏ Nhân Vật & Bàn Tiền Cảnh)

Dùng để tạo tấm nền kiến trúc hoàn chỉnh phía sau Nguyệt (để sau này đặt sprite Nguyệt động và bàn Tarot riêng trong `InteriorScene.tsx`):

```text
Keep the EXACT same camera angle, composition, Moon-Gate circular window, misty mountain valley, crescent moon, willow branches, flanking recessed shelves with books/scrolls/ceramic vases/lotus pods/armillary, floor candles, and shallow dark-stone water channel reflecting candlelight from the previous image.

REMOVE ONLY:
1. Remove the hooded character (Nguyệt) completely so the empty Moon-Gate sanctuary and center water channel behind her are cleanly visible.
2. Remove the foreground reading table, tablecloth, cards, journal, teapot, foreground brass candlesticks, and the bottom-left guest chair completely.
3. Remove the sheer plum curtains and hanging dried lavender bundles on the extreme left and right edges so the full shelving alcoves and dark wooden floor edge are unobstructed.

Maintain the exact same lineless painterly pixel-art style (640x360 native aesthetic, crisp pixel clusters, no black outlines, same deep indigo-plum & silver-moonlight & warm amber palette). No character, no foreground table, no UI, no text.
```

---

## Prompt 2 — Tách Lớp Tiền Cảnh Rèm & Bó Hoa Khô (`props_front.png`)

Dùng để lấy khung rèm lụa tím mận + bó oải hương khô treo hai bên + lưng ghế khách góc dưới trái trên nền đơn sắc để tách alpha trong suốt siêu sạch:

```text
Using the exact same pixel-art style, scale, and camera framing as the original Moon-Gate Sanctuary image, isolate ONLY the foreground framing elements on a completely flat, solid pure neon-green chroma-key background (#00FF00):
- The deep plum sheer curtains tied back on the extreme left and right borders
- The hanging dried lavender bundles near the top-left and top-right corners
- The dark curved antique chair-back silhouette in the bottom-left corner

Remove the entire background room, Moon-Gate, shelves, water channel, character, and reading table—replace all of that area with flat solid #00FF00 green. Keep crisp lineless pixel edges with zero soft blur or anti-aliasing against the green background.
```

---

## Prompt 3 — Tách Lớp Mặt Bàn Đọc Bài (`tabletop.png`)

Dùng khi muốn nâng cấp luôn `public/assets/table/tabletop.png` đồng bộ với ngôi nhà Nguyệt Môn:

```text
Using the exact same pixel-art style, lighting, and perspective as the original Moon-Gate Sanctuary image, isolate ONLY the foreground dark-wood reading table and its tabletop props on a completely flat, solid pure neon-green chroma-key background (#00FF00):
- The dark-wood table surface with the dark plum cloth runner and subtle antique-gold geometric border
- The open handwritten journal and brass fountain pen on the right
- The small steaming ceramic teapot on the far right
- Keep the center of the plum runner CLEAN and empty (remove the three Tarot cards and remove Nguyệt's hands) so interactive Tarot cards can be placed dynamically in-game
- Remove the candles on the left (since candles are animated separately in-game), or keep only their unlit brass holders if desired

Keep crisp pixel edges with zero soft glow or anti-aliasing bleeding onto the solid #00FF00 background.
```
