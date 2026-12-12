# TCWS-Native Prompt & Palette Pack — Nguyệt (3 Fusion Versions)

> Dùng bộ prompt này khi quota `image-generator` reset (hoặc chạy trực tiếp trên công cụ tạo ảnh ngoài / vẽ Aseprite), sau đó gửi ảnh kết quả vào lại đây để chạy pipeline **pixel-lock chuẩn `362×360` (`3×` = `1086×1080`)** và đặt cạnh Fortuna/Patrice kiểm chứng độ hòa hợp.

---

## 1. Bộ 3 ảnh Reference khuyên dùng (đúng giới hạn 3 ảnh)
1. **Chuẩn style + phòng đối thoại + giải phẫu TCWS:** [`tcws_portraits_fortuna.png`](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_fortuna.png)
2. **Chuẩn tóc bạc bụi + góc 3/4 + trang sức vàng cổ TCWS:** [`tcws_portraits_patrice.png`](file:///E:/Web/tarot/reference/reference_2/Creator%20%26%20Thumbnail%20Assets/tcws_portraits_patrice.png)
3. **Hình tượng nhân vật Nguyệt (mũ trùm tím sâu, tóc bạc ánh tím, thần thái):** ảnh bạn vừa gửi (`media_1795879120261_5f68bd75.jpg`)

---

## 2. Bảng màu chuẩn TCWS-Native cho Nguyệt (đo từ Fortuna / Patrice / Wunn)
- **Phòng đối thoại TCWS (giữ nguyên):** Cửa sổ đêm sao `#1E1921`, Rèm rượu vang `#974253` / `#7D324B`, Bàn gỗ `#603B45`, Khăn trải bàn tím `#522941`.
- **Mũ trùm & Áo choàng tím-than trầm (không tím neon):** `#3B3040` → `#2C2130` → `#211724`.
- **Tóc bạc ánh tím bụi (không trắng chói):** `#B8B3C4` → `#968FA6` → `#6E6880`.
- **Da người lớn trầm ấm hue-shifted:** `#BA9791` → `#A67D7A` → `#916363`.
- **Áo trong bạc-oải hương trầm:** `#9C9DAE` → `#827D97`.
- **Vàng cổ tiết chế (chỉ dùng cho 1–2 phụ kiện focal):** `#C7A26B` → `#997447`.
- **Mắt thạch anh tím khói:** Phấn mắt `#716697`, Mống mắt `#705B8C` / `#9E8EC2`, Tròng mắt `#C2C3CC`, Mi trên `#211724`.

---

## 3. Ba Prompt chuẩn cho 3 Version phác thảo (Tỷ lệ 1:1)

### Version 1 — TCWS-First: The Astral Seer (`70% TCWS / 30% Moon-Witch`)
```text
1:1 square dialogue portrait in the exact pixel-art illustration style of The Cosmic Wheel Sisterhood (Marina González): lineless painterly pixel art, 362x360 logical pixel density, flat sculptural cel-like pixel clusters, low-saturation dusty nocturnal palette, zero black outer outline, zero airbrush gradients, zero dithering, zero anime-doll proportions, zero star-glitter dust.
Seated facing the viewer across the warm mahogany wooden table ledge (#603B45) and deep plum patterned tablecloth (#522941), backed by the dark starry lattice window (#1E1921) and muted wine-red curtains (#974253) matching the reference portraits.
Character: Nguyệt, an adult female Tarot reader with a mature grounded semi-realistic face, dusty muted skin (#BA9791/#A67D7A), soft shadow-sculpted nose with no outline, muted lavender eyeshadow (#716697), crisp dark winged upper lashes, observant smoky violet-slate eyes, subtle composed enigmatic lips.
Wearing a structured deep matte plum-charcoal hood (#3B3040/#211724) with ZERO star prints, fastened at the throat by a single antique-gold crescent clasp (#C7A26B), layered over a high dark collar and muted lavender-grey inner tunic (#9C9DAE). Dusty silver-lavender hair (#B8B3C4/#968FA6) in bold sculpted ribbons framing her jaw with one neat slim side braid and a single sleek antique-gold pendulum earring. Slender ringed hands resting calmly together on the wooden table edge beside a minimalist dark Tarot card. No text, no UI.
```

### Version 2 — Balanced 50/50: The Moonlit Veil (`50% TCWS / 50% Moon-Witch` — Đề xuất)
```text
1:1 square dialogue portrait in the exact pixel-art illustration style of The Cosmic Wheel Sisterhood (Marina González): lineless painterly pixel art, 362x360 logical pixel density, flat sculptural cel-like pixel clusters, muted dusty nocturnal palette, zero black outer outline, zero airbrush, zero anime-doll face, zero chaotic AI gold-glitter soup.
Seated across the warm mahogany wooden table ledge (#603B45) and plum Tarot tablecloth (#522941), framed by the dark starry lattice window (#1E1921) and muted wine-red curtains (#974253).
Character: Nguyệt, an adult female Tarot reader turned slightly 3/4 to the left while glancing calmly back at the viewer with quiet, intelligent, mysterious poise. One slender ringed hand raised thoughtfully near her chin/jaw, the other resting gently on the wooden table.
Mature semi-realistic TCWS facial anatomy, dusty muted skin (#BA9791/#A67D7A) with soft curved brow shadow cast by her hood, soft shadow-sculpted nose, muted lavender eyeshadow, crisp winged dark upper lashes, soulful smoky violet-grey eyes, subtle composed knowing lips (not a wide grin, not cold).
Generous deep matte dusty plum-charcoal hood (#3B3040/#2C2130/#211724) accented ONLY with one clean antique-gold crescent pin and thin hanging chain on the outer right hood fold; voluminous layered dusty silver-lavender hair (#B8B3C4/#968FA6) with wispy strands, slim side braid, and one long delicate antique-gold astrolabe earring. High dark collar beneath layered dark hooded cloak with a restrained antique-gold collarbone chain. No text, no UI.
```

### Version 3 — Ethereal Oracle: The Celestial Robe (`35% TCWS / 65% Moon-Witch`)
```text
1:1 square dialogue portrait in the exact pixel-art illustration style of The Cosmic Wheel Sisterhood (Marina González): lineless painterly pixel art, 362x360 logical pixel density, clean sculptural cel-like pixel clusters, dusty muted nocturnal palette, zero black outer outline, zero airbrush gradients, zero glossy anime-AI rendering, zero random sparkle clutter.
Seated across the warm mahogany wooden table ledge (#603B45) and plum Tarot tablecloth (#522941), framed by the dark starry lattice window (#1E1921) and muted wine-red curtains (#974253).
Character: Nguyệt, an adult female Tarot reader with poised, serene, subtly knowing expression and luminous smoky amethyst eyes under muted lavender lids, adult semi-realistic face, dusty muted skin (#BA9791/#A67D7A).
Tall sweeping deep plum-violet hooded mantle (#3B3040/#211724) with a crisp minimalist antique-gold geometric edge border and tiny hanging gold crescent charm on the hood drape; open front cloak revealing a pale dusty-silver pleated inner robe (#B8B0BF/#827D97) with dark plum belt and delicate antique-gold shoulder chain. Long cascading dusty silver-lavender hair waves (#B8B3C4/#968FA6) flowing over both shoulders, symmetrical slender antique-gold drop earrings. One slender ringed hand gracefully lifted slightly above the table beside a single understated dark-plum and antique-gold Tarot card. No text, no UI.
```
