---
name: Ngôi Nhà Bên Gốc Liễu
description: Tarot tự chiêm nghiệm trong một ngôi nhà gỗ HD-2D, nơi ánh nến là thứ duy nhất phát sáng.
colors:
  forest-night: "#08060d"
  hood-navy: "#141a33"
  hood-navy-light: "#1d2547"
  hood-navy-lit: "#2a3463"
  plum-dusk: "#3a1c3a"
  ink-outline: "#160c1c"
  card-face: "#2a2140"
  candle-gold: "#d9ae55"
  flame-gold: "#f3d68b"
  candle-cream: "#fff4d6"
  ember-brown: "#5a3d16"
  ember-brown-lit: "#74501d"
  ember-deep: "#4a3214"
  old-paper: "#f3e9d2"
  mist: "#b9b0c9"
  moonlit-blue: "#9ec3ff"
  brick-ember: "#d98a75"
  brick-deep: "#3a1616"
  brick-deep-lit: "#522020"
  brick-cream: "#ffe1d6"
  rose-ash: "#f0b9a0"
  paper: "#ebdebe"
  ink: "#3a2410"
  ink-soft: "#74501d"
  leather: "#5a3c2e"
  hood-navy-deep: "#141026"
  candle-glow: "#ffbe6e"
  candle-ember: "#ffac58"
  firefly: "#ffe08a"
  moon-wash: "#283e80"
  moon-shade: "#06091a"
  mist-bright: "#ebe5f2"
  crisis-wine: "#46181c"
  crisis-wine-deep: "#280e14"
  page-dusk: "#0d0b1a"
  fade-black: "#000000"
  dialogue-plum: "#261a30"
  dialogue-plum-deep: "#1b1324"
  cinema-plum: "#26172c"
  cinema-night: "#141228"
  cinema-ink: "#1a0f16"
  deck-edge: "#c9b48c"
  deck-edge-deep: "#8f7a5c"
  owl-glint: "#ffc46b"
  burst-ember: "#b5644a"
  burst-ember-deep: "#6b3a3a"
  burst-ember-rim: "#e6b064"
  burst-moon: "#7468b4"
  burst-moon-deep: "#403a69"
  burst-moon-rim: "#c3c2ee"
  burst-flash: "#fff6e4"
  cloth-wands: "#42201a"
  cloth-cups: "#12323a"
  cloth-swords: "#2a3048"
  cloth-pentacles: "#263a22"
  wash-wands: "#e8a98a"
  wash-cups: "#a6d0c8"
  wash-swords: "#b9c0dc"
  wash-pentacles: "#c0cb94"
  page-moon: "#0e1228"
  card-wash: "#f6ceb8"
  card-wash-lit: "#ffe4c6"
  card-wash-rest: "#e8ccb8"
  card-wash-warm: "#ffe0ae"
  card-wash-moon: "#c6cef6"
  card-glow: "#ffc478"
  card-glow-lit: "#ffcc84"
  card-glow-moon: "#ffd6a6"
  band-ink: "#241420"
  band-plum: "#4a2248"
  band-shine: "#ffe4ba"
  band-emboss: "#ffecc8"
  tea-ember: "#c4702c"
  card-night: "#1c1422"
  card-brass: "#87643a"
  deck-dusk: "#b892ae"
  deck-dusk-deep: "#604676"
typography:
  display:
    fontFamily: "VT323, ui-monospace, monospace"
    fontSize: "clamp(2.6rem, 7vw, 4.4rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.02em"
  headline:
    fontFamily: "VT323, ui-monospace, monospace"
    fontSize: "clamp(2.2rem, 6vw, 3.2rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.02em"
  title:
    fontFamily: "VT323, ui-monospace, monospace"
    fontSize: "1.7rem"
    fontWeight: 400
    lineHeight: 1.1
  label:
    fontFamily: "VT323, ui-monospace, monospace"
    fontSize: "1.35rem"
    fontWeight: 400
    lineHeight: 1
  label-lg:
    fontFamily: "VT323, ui-monospace, monospace"
    fontSize: "1.45rem"
    fontWeight: 400
    lineHeight: 1
  label-md:
    fontFamily: "VT323, ui-monospace, monospace"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.05
  label-sm:
    fontFamily: "VT323, ui-monospace, monospace"
    fontSize: "1.15rem"
    fontWeight: 400
    lineHeight: 1.05
  label-xs:
    fontFamily: "VT323, ui-monospace, monospace"
    fontSize: "1.05rem"
    fontWeight: 400
    lineHeight: 1.05
  body:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  body-dialogue:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "clamp(1rem, 2.3vw, 1.08rem)"
    fontWeight: 400
    lineHeight: 1.6
  body-strong:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.6
  body-notebook:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.94rem"
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  none: "0px"
spacing:
  xs: "0.4rem"
  sm: "0.6rem"
  md: "0.8rem"
  lg: "1.2rem"
  xl: "2rem"
components:
  button:
    backgroundColor: "{colors.hood-navy-light}"
    textColor: "{colors.old-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.9rem 0.45rem"
  button-hover:
    backgroundColor: "{colors.hood-navy-lit}"
  button-gold:
    backgroundColor: "{colors.ember-brown}"
    textColor: "{colors.candle-cream}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.9rem 0.45rem"
  button-gold-hover:
    backgroundColor: "{colors.ember-brown-lit}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.old-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.9rem 0.45rem"
  button-danger:
    backgroundColor: "{colors.brick-deep}"
    textColor: "{colors.brick-cream}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.9rem 0.45rem"
  button-danger-hover:
    backgroundColor: "{colors.brick-deep-lit}"
  chip:
    backgroundColor: "rgba(8, 6, 13, 0.4)"
    textColor: "{colors.old-paper}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.none}"
    padding: "0.15rem 0.6rem"
  chip-on:
    backgroundColor: "{colors.ember-deep}"
    textColor: "{colors.candle-cream}"
  dialogue-panel:
    backgroundColor: "{colors.hood-navy}"
    textColor: "{colors.old-paper}"
    typography: "{typography.body-dialogue}"
    rounded: "{rounded.none}"
    padding: "1.4rem 1.2rem 1rem"
  name-tag:
    backgroundColor: "{colors.plum-dusk}"
    textColor: "{colors.flame-gold}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.05rem 0.6rem"
  text-input:
    backgroundColor: "rgba(8, 6, 13, 0.6)"
    textColor: "{colors.old-paper}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0.6rem 0.7rem"
  tarot-card-md:
    backgroundColor: "{colors.card-face}"
    rounded: "{rounded.none}"
    width: "clamp(72px, 13vw, 120px)"
  tarot-card-sm:
    backgroundColor: "{colors.card-face}"
    rounded: "{rounded.none}"
    width: "clamp(54px, 9vw, 88px)"
  tarot-card-table:
    backgroundColor: "{colors.card-face}"
    rounded: "{rounded.none}"
    width: "clamp(72px, min(21.5vw, 15vh), 136px)"
  tarot-card-clarifier:
    backgroundColor: "{colors.card-face}"
    rounded: "{rounded.none}"
    width: "clamp(54px, min(7.5vw, 10vh), 96px)"
  table-caption:
    backgroundColor: "rgba(8, 6, 13, 0.66)"
    textColor: "{colors.flame-gold}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "0.05rem 0.35rem"
  shot-toggle:
    backgroundColor: "rgba(8, 6, 13, 0.62)"
    textColor: "{colors.old-paper}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "0 0.9rem"
    height: "44px"
  portrait:
    backgroundColor: "{colors.hood-navy}"
    rounded: "{rounded.none}"
    size: "72px"
  notebook-page:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body-notebook}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.4rem 1rem"
  notebook-edge:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.35rem 0.6rem"
  notebook-close:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "0 0.7rem"
    height: "44px"
---

# Design System: Ngôi Nhà Bên Gốc Liễu

<!-- impeccable:design-map -->
Name: Ngôi Nhà Bên Gốc Liễu
Colors: forest-night #08060d, hood-navy #141a33, hood-navy-light #1d2547, hood-navy-lit #2a3463, plum-dusk #3a1c3a, ink-outline #160c1c, card-face #2a2140, candle-gold #d9ae55, flame-gold #f3d68b, candle-cream #fff4d6, ember-brown #5a3d16 (+63 more in the frontmatter)
Fonts: VT323 (display, headline, title, label, label-lg, label-md, label-sm, label-xs); Be Vietnam Pro (body, body-dialogue, body-strong, body-notebook, body-sm)
Type sizes: display clamp(2.6rem, 7vw, 4.4rem), headline clamp(2.2rem, 6vw, 3.2rem), title 1.7rem, label 1.35rem, label-lg 1.45rem, label-md 1.2rem, label-sm 1.15rem, label-xs 1.05rem, body 1rem (+4 more in the frontmatter)
Spacing: xs 0.4rem, sm 0.6rem, md 0.8rem, lg 1.2rem, xl 2rem
Radius: none 0px
North Star: "Ngọn đèn cuối lối mòn"
Elevation:
- Bóng nút: 0 3px 0 #160c1c
- Bóng lá bài: 0 6px 0 rgba(0, 0, 0, 0.45)
- Viền khung pixel: 0 0 0 3px #160c1c, inset 0 0 0 3px rgba(0, 0, 0, 0.35), 0 10px 30px rgba(0, 0, 0, 0.55)
- Quầng nến: 0 0 14px rgba(243, 214, 139, 0.9), 0 6px 0 rgba(0, 0, 0, 0.45)
- Bóng sổ: 0 8px 0 rgba(0, 0, 0, 0.5)
- Bóng ô chân dung: 0 0 0 3px #160c1c, 0 6px 0 rgba(0, 0, 0, 0.45)
- Bóng tay trên khăn (mực #0b0408, 40%): chính dáng cánh tay, mép cứng, lệch sang trái 2 và xuống dưới 3 px khung vì nến ở phía trên bên phải; vẽ trong cảnh, không dùng filter.
- Bóng lá trên khăn: hai bậc đặc sát mép (-2px 2px, -4px 4px, mực đêm 70% và 28%), lá nằm trên khăn chứ không nhấc lên.
- Chữ thắp sáng: text-shadow: 0 3px 0 #160c1c, 0 0 22px rgba(255, 196, 107, 0.35)
- Chữ trên cảnh: text-shadow: 0 2px 0 #000
Don't:
- Don't "hiện đại hóa" thành giao diện SaaS phẳng: không bo góc, không thẻ trắng, không bóng nhòe material.
- Don't dùng gradient tím-hồng chung chung hay phong cách web bói toán màu mè.
- Don't dùng `filter` trên phần tử có transform 3D.
- Don't làm mượt pixel: không phóng ảnh pixel bằng bilinear, không chèn ảnh vector bóng bẩy vào cảnh.
- Don't dùng VT323 cho đoạn văn nhiều dòng.
- Don't dùng đỏ báo động cho khủng hoảng hay lỗi; dùng tro hồng ấm.
- Don't để bàn tay Nguyệt che tên hay hình lá, hay đưa màn khủng hoảng xuống góc mặt bàn.
Components (8): Buttons, Chips, Navigation, Hộp thoại (signature), Lá bài (signature), Dải bài (signature), Cánh tay Nguyệt, Ô chân dung
Map: art/table.py
Map: src/lib/burst.ts
Map: src/lib/tarot/emotion.ts
Map: public/assets
Map: art/common.py
Map: src/lib/tarot/mood.ts
Map: art/blender/canh/
Map: art/blender/canh/qua_cua.py
Full: .impeccable/design-full.md (read a section when you need its detail)
