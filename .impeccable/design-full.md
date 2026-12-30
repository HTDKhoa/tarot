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

## Overview

**Creative North Star: "Ngọn đèn cuối lối mòn"**

Mọi thứ bắt đầu từ bóng tối. Nền là đêm rừng và xanh mũ trùm, gần như không có màu. Thứ duy nhất phát sáng là ánh vàng của nến. Thứ quan trọng trên màn hình không được tô màu cho nổi lên mà được *thắp* lên: lựa chọn đang bật, người đang nói, lá vừa lật. Khách đi trong một đêm dài, và giao diện chỉ là những đốm sáng dẫn đường.

Thế giới được dựng kiểu HD-2D: sprite pixel đặt trong không gian 3D có ánh sáng, sương, bloom và vignette. Giao diện DOM nằm trên cảnh như lớp hộp thoại của một game JRPG, nhưng tiết chế. Khung lùi về sau để cảnh và lời Nguyệt nói lên trước. Mật độ thấp: mỗi lúc chỉ một hộp thoại, một bàn bài, một vài nút.

Tham chiếu cần giống: game HD-2D (Octopath Traveler), Eastward, và độ ấm của Stardew Valley. Cần tránh: web bói toán màu mè, giao diện SaaS phẳng, gradient tím-hồng chung chung.

**Key Characteristics:**
- Nền tối xanh đêm, ánh vàng nến là điểm sáng duy nhất.
- Pixel sắc nét ở mọi tầng: sprite, canvas và ảnh đều phóng to kiểu nearest-neighbor.
- Góc vuông tuyệt đối, viền đặc 2–3 px, bóng đặc lệch xuống thay cho bóng nhòe.
- Hai giọng chữ: VT323 cho thứ để bấm và gọi tên, Be Vietnam Pro cho thứ để đọc.
- Thành phần trầm và tiết chế; cảnh và lời thoại dẫn dắt.
- Trong nhà là một khung liền: mặt Nguyệt để trò chuyện, máy lia dọc xuống chính chiếc bàn ngay dưới tay nàng để trải bài.

## Colors

Bảng màu đêm, gần đơn sắc: xanh mũ trùm và tím mận làm nền, một tông vàng nến làm ánh sáng, kem giấy cũ cho chữ.

### Primary
- **Vàng Nến** (candle-gold): viền khung pixel, viền thẻ tên, viền ô nhập khi focus. Là "kim loại" của ngôi nhà; xuất hiện mảnh, chạy quanh mép chứ không phủ mặt.
- **Ngọn Lửa** (flame-gold): phần sáng nhất của ánh nến. Dùng cho tiêu đề pixel, tên người nói, tên lá đã lật, viền của lựa chọn đang bật, nét focus đứt, mũi tên "tiếp" nhấp nháy.
- **Than Hồng** (ember-brown, sáng lên thành ember-brown-lit khi hover) và **Than Trầm** (ember-deep): nền của nút chính và chip đang bật. Là vàng nến đã cháy xuống, ấm mà không chói.
- **Kem Ánh Nến** (candle-cream): chữ trên nền than hồng.

### Secondary
- **Tím Mận** (plum-dusk): nền thẻ tên "Nguyệt" và các nhãn nhô lên mép khung; màu áo của người giữ đèn.

### Tertiary
- **Xanh Trăng** (moonlit-blue): chữ "ngược" của lá ngược (trên bàn, trong dải và trong nhật ký), ánh mắt trăng khuyết của Nguyệt khi lo lắng, và ánh sáng trên bàn khi Nguyệt nói tới một lá ngược hay lá nặng (xem Luật Ánh Sáng Theo Lá); tức ánh trăng lạnh đối lại ánh nến.
- **Gạch Hồng** (brick-ember, nền brick-deep sẫm lên thành brick-deep-lit khi hover, chữ brick-cream): chỉ cho hành động không hoàn tác được (xóa dữ liệu).
- **Tro Hồng** (rose-ash): viền thẻ hỗ trợ khi khủng hoảng và chữ báo lỗi. Ấm và rõ, không báo động đỏ.

### Neutral
- **Đêm Rừng Sâu** (forest-night): nền trang, màu theme của trình duyệt, nền lớp mờ khi chuyển cảnh.
- **Xanh Mũ Trùm** (hood-navy) và **Xanh Mũ Trùm Nhạt** (hood-navy-light, sáng lên thành hood-navy-lit khi hover): mặt khung pixel (dải chuyển từ hood-navy-light xuống một xanh tím đêm sẫm hơn, rgba(20, 16, 38, 0.96)), nền nút thường, mặt sau lá bài.
- **Mặt Lá** (card-face): nền ô hình trên mặt trước lá bài, lộ ra qua khung kem vẽ pixel.
- **Kem Giấy Cũ** (old-paper): mọi chữ đọc được trên nền tối.
- **Khói Sương** (mist): chữ phụ, nhãn vị trí lá, gợi ý, viền nút thường (đầy đủ) và viền chip (mờ 40–50%).
- **Mực Viền** (ink-outline): đường viền ngoài cùng của sprite và khung, bóng đặc dưới nút; màu tối nhất trong bảng màu sprite.

### Sổ của Bấc
Bộ màu riêng của cuốn sổ, một vật bằng giấy và da nằm dưới ánh nến, cùng họ nâu-kem với bảng màu sprite.
- **Giấy Sổ** (paper): mặt trang sổ mở và mép trang thò ra dưới bìa. Kem dịu hơn Kem Giấy Cũ để không chói khi nằm cạnh ngọn nến. Đây chính là màu kem `cr` của bảng sprite, nên khung kem và dải tên vẽ trên mặt lá cũng là màu này.
- **Mực Nâu** (ink): chữ trên trang sổ, tiêu đề "Sổ của Bấc", tên lá trong sổ, chữ nút "Gập sổ", và tên in trên dải kem của mặt lá. Viền mép trang và vạch kẻ dùng chính màu này ở độ mờ 35–45%.
- **Mực Nhạt** (ink-soft): tiêu đề mục trong sổ ("Bài hôm nay"). Cùng giá trị với Than Hồng (hover) nhưng khác vai: mực trên giấy, không phải nền nút.
- **Da Bìa** (leather): viền nút trong sổ, vạch đôi 4 px mở đầu trang tổng kết, thanh cuộn; nền mờ 10–12% cho ô "Lời dặn" và hover nút.

### Bốn chất
Mỗi chất có một màu theo nguyên tố, đi theo lá ở mọi nơi. Màu là thuốc nhuộm và bụi, không bao giờ là màu chữ hay màu nút; luôn đi kèm biểu tượng hoặc tên chất vì Gậy với Tiền, Cốc với Kiếm khó phân biệt với người mù màu.
- **Gậy, lửa:** gỉ sét (cloth-wands). **Cốc, nước:** cổ vịt (cloth-cups). **Kiếm, khí:** thép (cloth-swords). **Tiền, đất:** rêu (cloth-pentacles). **Ẩn Chính** giữ Tím Mận của Nguyệt.
- **Khăn nhuộm** (`cloth_<chất>.png`, `DYES` trong `art/table.py`): khăn ở trang Bộ bài và trang từng lá, sáng tối ngang khăn mận. Viền khăn và nhãn nhóm dùng `--cloth`; nhãn có biểu tượng chất ×2.
- **Màu loang** (wash-*): phủ nhân lên lá vẽ nhỏ trong sổ, như màu nước trên giấy.
- **Bụi theo chất** (`SUITS` trong `burst.ts`): vòng bụi lúc lật một lá xuôi. Lá ngược và lá nặng vẫn bụi trăng, Ẩn Chính bụi nến; lúc lá úp chạm khăn luôn là bụi nến để không lộ chất.
- Bàn trải bài và khăn của Nguyệt luôn là tím mận, ánh sáng trên bàn vẫn theo Luật Ánh Sáng Theo Lá.

### Ánh sáng
Không phải màu sơn: đây là ánh sáng phủ lên cảnh, luôn dùng ở độ mờ thấp (trừ đom đóm) và theo Luật Ánh Sáng Theo Lá.
- **Ánh Nến** (candle-glow): vệt nến trên khăn ở trang Bộ bài và trang một lá (0.16–0.22), lớp ánh nến phủ lá trên bàn (0.1; 0.16 khi lá được nói; 0.24 khi lá ấm), quầng lá ấm đang được nói (0.75).
- **Than Nến** (candle-ember): ánh ấm phủ bàn khi lá sáng được nói (0.12).
- **Đom Đóm** (firefly): đom đóm trong cảnh rừng 3D.
- **Trăng Phủ** (moon-wash) và **Bóng Trăng** (moon-shade): lớp lạnh phủ bàn khi lá ngược hay lá nặng được nói (0.12 ở giữa, 0.46 ở rìa).
- **Xanh Mũ Trùm Sẫm** (hood-navy-deep): đáy dải chuyển của mặt khung pixel (0.96).
- **Khói Sương Sáng** (mist-bright): chữ nhỏ trên sương ở bìa rừng, nơi Khói Sương thường không đủ tương phản.
- **Rượu Vang** (crisis-wine, crisis-wine-deep): mặt thẻ hỗ trợ khi khủng hoảng (0.95–0.96).
- **Đêm Trang Phụ** (page-dusk): đỉnh dải nền của trang phụ, lạnh dần sang **Trăng Trang Phụ** (page-moon) ở 38rem rồi tan vào Đêm Rừng Sâu. Trên tiêu đề có một quầng than `rgba(122, 58, 22, 0.46)`: dùng than đỏ sẫm chứ không dùng vàng nhạt, vì vàng nhạt phủ lên xanh đêm ra nâu xỉn.
- **Ba gói tiền trà thắp dần (Trăng Non, Trăng Khuyết, Trăng Rằm):** mức nhỏ viền khói sương, không nến; mức giữa viền Vàng Nến và một quầng than nhẹ; mức lớn viền Ngọn Lửa và quầng than sáng nhất.
- **Đen Chuyển Cảnh** (fade-black): lớp đen khi chuyển cảnh; trong `mask-image` màu đen chỉ là độ phủ của mặt nạ, không phải màu hiện ra.

- **Mận Hộp Thoại** (dialogue-plum xuống dialogue-plum-deep, 0.94–0.96): nền hộp thoại, cùng tông với căn phòng.
- **Mận Cảnh Cận** (cinema-plum): nền khung cận lúc đặt bài xuống. **Đêm Cảnh Cận** (cinema-night): nền khung cận trước khi tranh xào bài tải xong; **Mực Cảnh Cận** (cinema-ink): nét 3 px bọc ngoài viền vàng của khung ấy.
- **Cạnh Bộ Bài** (deck-edge, deck-edge-deep): hai lớp bóng cứng làm bề dày của cả bộ bài khi tay Nguyệt kéo nó trên bàn.
- **Quầng Mắt Bấc** (owl-glint): quầng quanh đốm sáng trong mắt Bấc ở màn chờ (đầy đủ ở lớp trong, 0.55 ở lớp ngoài).
- **Bụi Lá** (`src/lib/burst.ts`): vòng bụi pixel lúc lá chạm khăn hoặc lật. Mỗi vòng sẫm dần qua năm nấc rồi tan, kèm một mép sáng: Ẩn Chính và lá úp từ burst-ember qua `#a55643`, `#944c40`, `#80433d` xuống burst-ember-deep, mép burst-ember-rim; lá trăng từ burst-moon qua `#665ba4`, `#584f92`, `#4b437d` xuống burst-moon-deep, mép burst-moon-rim. Bốn nhịp đầu mép loé burst-flash.
- **Mắt Trăng** (`src/lib/tarot/emotion.ts`): màu mắt trăng khuyết và mặt dây chuyền theo cảm xúc, dùng chung cho cảnh 3D và ô chân dung. Trắng là thường, xào bài và ngạc nhiên; ấm dần: chào và tiễn `#ffe6a0`, lật lá `#fff2c4`, trêu `#ffe9b0`, dịu dàng `#ffd9a8`, ấm áp `#ffd27a`; lạnh dần: suy nghĩ `#d9e4ff`, lo lắng Xanh Trăng, trang nghiêm `#b9b4ff`.
- **Ánh nhuộm lá** (card-wash; lit khi lá được nói, rest khi lá khác được nói, warm cho lá ấm, moon cho lá trăng): điểm sáng của dải nhân màu (multiply) phủ lá trên bàn, chuyển dần sang tím ở góc xa nến. **Quầng nến trên lá** (card-glow; lit khi lá được nói, moon cho lá trăng): lớp cộng sáng (screen) từ góc trên phải, 0.1–0.22.
- **Mực dập trên dải tên** (band-ink trên nền band-plum mờ, mép sáng band-shine và band-emboss): dải tên của lá trên bàn trông như in dập trên giấy, không phải ô phẳng.
- **Than ấm trà** (tea-ember): quầng than trên ô tiền trà, chỉ đổi độ đậm (28% ở mức giữa, 54% ở mức lớn).
- **Đêm Lá Bài, Đồng Lá Bài** (card-night, card-brass): nền và nét khung của mặt sau lá bài, dùng lại cho bảng quét mã.
- **Bóng dải bài** (deck-dusk, deck-dusk-deep): hai chặng tối của ánh nến phủ (multiply) lên lưng lá trong dải.

Sprite trong `public/assets` dùng chung một bảng khoảng 43 màu (`art/common.py`), viền mực #160c1c, đổ bóng bằng dithering Bayer 4×4. Màu CSS ở trên lấy từ cùng họ đó.

### Named Rules
**Luật Một Ngọn Nến.** Vàng là ánh sáng, không phải sơn. Chỉ thứ đang được chọn, đang nói hoặc vừa lật mới mang Ngọn Lửa; vàng không phủ những mảng lớn.

**Luật Nến Và Trăng Ở Bìa Rừng.** Bìa rừng chia hai nhiệt độ: rừng, sương và trăng lạnh (xanh đêm, oải hương); chỉ ngôi nhà ấm. Ô kính phát sáng màu hổ phách nến (glow `#ff7a52` nhân 2.4 để sau khi cắt trần vẫn ra hổ phách, không trôi về vàng chanh), và ánh nến từ cửa loang thành hai vũng cộng sáng: một vũng sau chân nhà trên sương xa, một vệt nhạt hơn trên lối mòn trước cửa. Hai vũng chập chờn cùng nhịp đèn cửa và bừng lên khi khách bước tới cửa. Chữ trên vùng ấm vẫn phải đủ tương phản: ghi chú nhỏ dưới nút dùng khói sương sáng `#ebe5f2` cộng quầng tối quanh nét (≥4.5:1 ngay trên chỗ sương sáng nhất).

**Luật Ánh Sáng Theo Lá.** Ở bàn trải bài, lá đang được Nguyệt nói tới quyết định ánh sáng của bàn, theo bảng tag trong Persona Bible (`src/lib/tarot/mood.ts`). Lá ngược hoặc lá nặng (Death, Devil, Tower, Ba/Chín/Mười Kiếm): trăng, cả bàn tối và lạnh đi một chút (lớp phủ cảnh mép tối hơn giữa), quầng trên khăn và quầng viền lá màu Xanh Trăng. Lá sáng (Sun, Star, World, Empress, Lovers, Mười/Chín Cốc, Át/Hai Cốc, Sáu/Bốn Gậy): ánh nến ấm và loang rộng hơn. Còn lại: ánh nến thường. Đổi lá thì ánh sáng mờ chuyển trong 0.7–0.9s. Màu ở đây là ánh sáng của cảnh, nằm dưới lá, chú thích và hộp thoại; không tô lên chữ, không thành mảng sơn.

**Luật Không Tím Hồng.** Không gradient tím-hồng, không màu neon "huyền bí". Bí ẩn đến từ bóng tối, không đến từ sắc độ.

**Luật Trang Sổ.** Trong lớp giao diện, Giấy Sổ, Mực Nâu, Mực Nhạt và Da Bìa chỉ sống trong cuốn sổ của Bấc; ngoại lệ duy nhất là dải tên kem trên mặt lá, nơi tên lá in bằng Mực Nâu như chữ trên giấy. Trên trang sổ chữ là mực, không bao giờ là Ngọn Lửa; vàng chỉ chạm vào sổ ở viền hover và nét focus.

## Typography

**Display Font:** VT323 (fallback ui-monospace, monospace)
**Body Font:** Be Vietnam Pro 400 / 600 (fallback system-ui, sans-serif)

**Character:** VT323 là font bitmap của màn hình game cũ, nên nút, tiêu đề và nhãn có cảm giác thuộc về thế giới pixel. Be Vietnam Pro là sans-serif dựng cho tiếng Việt, đủ dấu và đủ thoáng để đọc lời Nguyệt trên điện thoại. Cả hai nạp bộ ký tự `vietnamese` và `latin`.

### Hierarchy
- **Display** (400, clamp(2.6rem, 7vw, 4.4rem), 1): tên ngôi nhà ở bìa rừng; quầng sáng vàng và bóng mực đặc bên dưới.
- **Headline** (400, clamp(2.2rem, 6vw, 3.2rem), 1): tiêu đề trang phụ (Gói, Nhật ký, Điều khoản…).
- **Title** (400, 1.7rem, 1.1): tiêu đề mục trong trang phụ, tên gói, nhãn nhóm lá thêu trên mép khăn ở trang Bộ bài.
- **Label** (400, 1.35rem, 1): chữ trên nút, thẻ tên người nói, thanh trên cùng (cả thương hiệu và liên kết dùng Label nhỏ trên mobile), tiêu đề "Sổ của Bấc", thông báo ngôi nhà đóng cửa, nhãn ghi chú và danh sách lá trong nhật ký.
- **Label lớn** (400, 1.45rem, 1): tiêu đề "Sổ của Bấc" và tên lá ở đầu mục trong sổ, tên lá trên trang sổ của trang một lá; to hơn chữ đọc trên giấy để đầu mục nhận ra trong một liếc.
- **Label vừa** (400, 1.2rem, 1.05): tên chuyện (Tình cảm, Công việc…) trên trang sổ của trang một lá, tên lá dưới lá bài (desktop có sổ ghim thì tên lá dưới hình trải chính lên Label 1.35rem, tách khỏi dòng vị trí Label nhỏ), nút đổi góc máy, nút "Gập sổ", tên lá và tiêu đề mục trong sổ, bộ đếm "Đã chọn n/3", dãy tên lá trong danh sách nhật ký.
- **Label nhỏ nhất** (400, 1.05rem): ngày trong sổ, vị trí ở đầu mục lá, dấu đóng mực, nhãn ghi chú trong nhật ký, tên lá dưới lá ở màn chật.
- **Label nhỏ** (400, 1.15rem): chip, gợi ý, bộ đếm ký tự và hạn mức, nhãn vị trí dưới lá, nút ▼, ngày trong danh sách nhật ký, nhãn trong trang tổng kết của sổ.
- **Body** (400, 1rem, 1.7): đoạn văn trong trang phụ.
- **Body hội thoại** (400, clamp(1rem, 2.3vw, 1.08rem), 1.6): lời Nguyệt trong hộp thoại, lời mời ở form câu hỏi, lời riêng ở trang một lá; chữ chạy từng ký tự, không dưới 16px vì đây là chữ đọc chính. Không dùng `text-wrap: pretty` ở hộp thoại: chữ đang chạy sẽ làm từ nhảy dòng.
- **Body sổ** (400, 0.94rem, 1.6): lời giải từng lá và trang tổng kết trong sổ của Bấc; câu hỏi của khách ở đầu trang dùng bản 600. Cột sổ hẹp nên dùng `text-wrap: pretty`.
- **Body nhỏ** (400, 0.86rem, 1.35): chữ phụ: ghi chú pháp lý ở bìa rừng, lỗi ngay dưới nút, mép trang thò ra dưới bìa sổ (tối đa 2 dòng), ghi chú dưới giá gói, tóm tắt trong danh sách nhật ký.

Mọi cỡ chữ trong giao diện đều thuộc một vai trên; riêng số và dải tên trên mặt lá co theo bề rộng lá (VT323, 20% và 13% bề rộng), giá gói ở /goi và dấu mở ngoặc lớn đầu lời Nguyệt trong sổ dùng cỡ nhỏ nhất của Headline (2.2rem), và câu nói với Bấc nhỏ hơn chữ quanh nó một chút (0.9em). Bề mặt mới chọn vai có sẵn, không thêm cỡ lẻ.

### Named Rules
**Luật Hai Giọng.** VT323 cho thứ để bấm hoặc gọi tên: nút, nhãn, tiêu đề, tên lá. Be Vietnam Pro cho thứ để đọc: lời thoại, đoạn văn. Đoạn nào dài hơn một dòng thì không dùng VT323.

## Layout

Cảnh được thiết kế trên khung chuẩn 640×360 px: 1 px ảnh bằng 0.01 đơn vị thế giới, sprite đặt theo tọa độ trong khung đó. Canvas render ở độ phân giải thấp rồi phóng lên toàn màn hình bằng `image-rendering: pixelated`: mức "cao" lấy điểm ảnh thật của màn chia cho một số nguyên (tối đa 2,2 triệu điểm) để mọi điểm ảnh phóng lên bằng nhau, mức "nhẹ" cao 420 px. Camera tự dịch và zoom theo khung ngang hay dọc.

Giao diện DOM là các lớp đặt cố định trên cảnh:
- **Thanh trên cùng**: thương hiệu bên trái, điều hướng bên phải; nền chuyển từ đêm sang trong suốt để không cắt ngang cảnh.
- **Bìa rừng**: khối chữ giữa, dưới đáy màn hình, rộng tối đa 640 px. Trên mobile khối này trải hết ngang, có nền tối dần từ trên xuống để chữ đọc được trên cảnh.
- **Vùng chơi** (trong nhà): một cột flex xếp từ đáy lên gồm dải bài hoặc mặt bàn, thẻ hỗ trợ (chỉ khi khủng hoảng), và hộp thoại. Khoảng cách clamp(0.75rem, 2.5vh, 1.6rem). Hộp thoại và thẻ hỗ trợ rộng `--dialogue-w` (min(94vw, 680px)).
- **Mặt bàn** (góc máy bàn): vùng bàn rộng min(96vw, 1000px) chiếm hết phần còn lại phía trên hộp thoại, căn giữa kiểu `safe center` để bàn đông lá vẫn cuộn tới hàng trên. Vùng chơi bắt đầu ngay dưới thanh trên cùng để cánh tay Nguyệt vươn từ mép xa của bàn; nội dung chừa 3.2rem cho nút đổi góc máy. Lá nằm đúng hình trải trong vòng chấm vàng của khăn: một lá; ba lá thành hàng; tam giác với Trở ngại ở đỉnh, hai lá kia hạ xuống 0.6 bề rộng lá. Lá làm rõ là một hàng riêng nhỏ hơn bên dưới; khi có hàng này, hình trải chính thu nhỏ để cả bàn vừa một màn. Cỡ lá theo cả bề ngang lẫn bề cao màn. Lá bài của ngày cũng dùng mặt bàn, một lá, không có sổ. Lúc chờ máy chủ rút lá thì chạy **cảnh cận xào bài** (xem Luật Cảnh Cận); dải bài đã nằm đúng chỗ nhưng ẩn (`.is-veiled`), cảnh cận khép lại thì dải hiện ra. Bộ đếm "Đã chọn" giữ chỗ (ẩn) lúc chờ để dải không xê dịch. Bàn phím: cả dải là một điểm Tab (roving tabindex), ←/→ đi giữa các lá chưa chọn, Home/End tới hai đầu; focus mở ra ở lá giữa, đúng chỗ dải cuộn tới; chọn một lá thì focus sang lá chưa chọn kế bên. Giảm chuyển động: không có cảnh cận, dải hiện ngay; sổ vẫn nằm đúng chỗ của nó.
- **Sổ của Bấc**: trên điện thoại sổ gập ở góc dưới trái của bàn, bàn chừa 4.5rem trên dưới cho mép sổ; mở ra thì phủ kín vùng bàn. Trên desktop (≥1024 px và tỉ lệ ≥4:3) sổ mở sẵn ở góc phải bàn, dưới ngọn nến, rộng min(30vw, 360px), cách đỉnh 15vh, đáy sát mép bàn (hộp thoại ở cột bàn bên trái nên không cần chừa chỗ); vùng bàn chừa cột đó và camera lệch phải nửa bề rộng cột để vòng đọc bài vẫn nằm giữa phần bàn còn lại. Sổ chỉ ghi một câu khi câu đó đã hiện trọn trong hộp thoại (chạy xong chữ, được bấm hiện hết, hoặc bị bỏ qua bằng "Sang lá kế"), để sổ ghim không in sẵn câu Nguyệt còn đang nói dở.
- **Trang phụ**: một cột giữa rộng min(92vw, 880px), đệm trên 6rem, nền đêm có quầng ánh nến mờ ở đỉnh.

Nhịp khoảng cách theo rem: 0.4 / 0.6 / 0.8 / 1.2 / 2. Điểm ngắt chính ở 640 px: tiêu đề nhỏ lại, dải bài khép sát hơn, khối bìa rừng trải ngang. Hai điểm ngắt phụ: 900 px (ô chân dung lớn lên 96 px) và ≥1024 px kèm tỉ lệ ≥4:3 (sổ mở sẵn ở góc bàn). Mọi lớp tôn trọng `env(safe-area-inset-*)`.

Hai bối cảnh màn khác:
- **Điện thoại xoay ngang** (nằm ngang, cao ≤500 px, rộng <1024 px): ở góc mặt bàn, bàn chiếm phần bên trái, hộp thoại đứng cột phải rộng min(46vw, 25rem) bám đáy; ô lời cao tới 6 dòng để câu lật lá đọc trọn không phải cuộn; mép sổ chỉ còn bìa, nằm ở đầu cột phải (để ở góc bàn thì đè tên lá), sổ mở ra đúng cột bàn; cảnh cận xào bài là dải dọc trong cột bàn như trên máy tính, hộp thoại không che tay Nguyệt; danh sách cách trải chia ba cột trên hộp thoại 94vw, "Quay lại" ngang hàng câu hỏi; Thập tự Celtic lấy cỡ lá theo chiều cao (`--cw` clamp(32px, 9.5vh, 84px)) để bốn hàng vừa màn. Góc mặt Nguyệt giữ bố cục dọc.
- **Desktop lúc tổng kết**: sổ ghim rộng ra min(36vw, 480px) (biến `--nb-w` trên `.play-zone.is-recap`, cùng công thức với độ lệch camera trong HomeClient), để trang "Bài hôm nay" không dồn vào cột hẹp.
- **Màn lớn** (≥1800×1000): cỡ chữ gốc tăng dần tới 20px (clamp(16px, 8px + 0.5vw, 20px)) nên mọi thứ đo bằng rem lớn theo; hộp thoại tính bằng rem (42.5rem) để vẫn khoảng 75 ký tự một dòng; trần cỡ lá nâng khoảng 1.3 lần (136→176, 176→228, Celtic 84→110). Sổ ghim vẫn rộng tối đa 360 px (cùng công thức với độ lệch camera trong HomeClient).
- **Điện thoại đủ cao** (≤600 px rộng, ≥760 px cao), hình trải không phải Celtic và chưa có hàng làm rõ: khung chữ ở góc mặt bàn cao 6 dòng (min(9.6em, 26dvh)) thay vì 4, vì câu lật lá thường 4–5 dòng và phần đầu câu (vị trí, tên, chiều) sẽ trôi mất dưới ô chân dung.
- **Điện thoại có hàng lá làm rõ** (≤600 px): mép sổ chỉ còn bìa ở góc trái, vì tới bước quyết định hộp thoại cao thêm hàng nút và bàn co lại, tên lá làm rõ sẽ chui dưới dải giấy.
- **Màn thấp dọc** (≤700 px): Thập tự Celtic lấy cỡ lá theo chiều cao (clamp(32px, min(12vw, 5.6vh), 84px)) và mép sổ chỉ còn bìa, để hàng dưới (lá 3, lá 7) không nằm dưới dải giấy.
- **Màn chật** (dọc, cao dưới 37.5em: điện thoại 320×568, hoặc chữ trình duyệt phóng to 150% ở 390×844; hằng `TIGHT` trong `useMedia.ts` phải trùng với luật này trong globals.css): mép sổ chỉ còn bìa 70 px, lá trên bàn 56 px (một lá thì 84 px) để tên lá còn đọc được, và sổ mở ra phủ kín từ dưới thanh trên cùng tới đáy, đè cả hộp thoại (hộp thoại lúc ấy `inert`). Điểm ngắt viết bằng `em` nên theo cả cỡ màn lẫn cỡ chữ khách đặt.
- **Tình yêu năm lá** (mọi cỡ màn): khung trải lấy đúng phần bàn còn trống trên hộp thoại và lá đo theo khung đó (`container: nam-la / size`, `100cqh`), trần 17vw và 8rem, nên hàng dưới không chui xuống hộp thoại. Chú thích giữ sẵn chỗ; khung thấp dần thì tên lá còn một dòng (≤26rem), rồi chỉ còn tên vị trí (≤20rem). Trên điện thoại mép sổ chỉ còn bìa, nép vào mép trái màn. Lá làm rõ đứng thành cột nhỏ bên phải thay vì hàng thứ ba.
- **Chữ có hiệu ứng trong khung đo kích thước**: không đổi `display` (kể cả `-webkit-box` và `display: none` trong `@container`), Chrome sẽ chạy lại hiệu ứng ở mỗi khung hình và chữ trong suốt mãi; ẩn bằng `visibility`.

### Named Rules
**Luật Hai Góc Máy.** Trong nhà có hai góc máy cùng nhìn một chiếc bàn. Ở góc mặt Nguyệt, khăn nằm nghiêng theo phối cảnh: xa hẹp, gần rộng, có mép gỗ và sàn nhà hai bên; ấm trà và hai cây nến đứng thẳng, lá bài nằm bẹp theo khăn. Máy lia dọc xuống thì chính mặt khăn ấy mở dần ra thành góc nhìn từ trên (`tableSpace.project`, t chạy theo `tableRig.progress`), nên không có hai chiếc bàn và không lồng mờ; chỉ ấm và nến đổi từ hình nhìn ngang sang hình nhìn từ trên giữa đường lia. Hình trải ở hai góc là một: lá nằm đâu ở góc bàn thì nằm đó trên khăn nghiêng, và đầu ngón Nguyệt đặt vào đúng lá đang đọc. Lá bên trái người xem thì nàng dùng tay phải; mỗi tay có dáng riêng, không soi gương. Phòng, bàn, đồ vật và tay Nguyệt đều vẽ 2D trên một khung phối cảnh dựng bằng Blender với một máy quay duy nhất (`art/blender/canh/`), nên mọi vật chung một điểm tụ và một hướng sáng. Khung chỉ để tham chiếu: bề mặt phải là mảng màu phẳng chia bậc và nét vẽ tay, nhìn ra là tranh 2D có chiều sâu, không phải ảnh 3D thu nhỏ. Quầng nến trên tường là các vòng phẳng, không loang mượt. Máy dừng khi mép trên khung vừa qua chân nến và đầu ngón tay Nguyệt (`TABLE_VIEW_TOP`), cộng lệch ngang khi sổ ghim. Lá, tay Nguyệt và sổ hiện ra khi máy đã lia gần tới (0.4s trễ). Hai góc: mặt Nguyệt (trò chuyện, chào hỏi, câu hỏi, chào ra về; khủng hoảng luôn ở đây) và mặt bàn (xào bài, chọn lá, lật lá, tổng kết). Máy tự hạ xuống bàn khi bấm "Trải như vậy" (hay chọn một cách trải) và tự nâng lên khi chào ra về: bấm "Chào Nguyệt" thì sổ gập, các lá nằm dưới ánh nến thêm 1.4s (nút khóa lại), rồi máy mới ngẩng lên (giảm chuyển động thì ngẩng lên ngay). Khách đổi góc bất cứ lúc nào: ở mặt Nguyệt bằng nút "▼ Xem bàn" giữa đỉnh màn, ở mặt bàn bằng ô chân dung Nguyệt trên hộp thoại (kèm thẻ "▲ Nhìn Nguyệt"), và ở cả hai góc bằng vuốt dọc, bánh xe chuột hoặc phím ↑/↓; trên điện thoại trục đi tiếp xuống cuốn sổ. Ở góc mặt Nguyệt, hộp thoại và lá xếp chung một cột flex dồn đáy, không định vị tuyệt đối riêng rẽ: hộp thoại cao bao nhiêu thì lá lùi lên bấy nhiêu, khi tràn thì cột cuộn được. Ở góc mặt bàn, hình trải nằm đúng hình của nó trong vòng chấm đọc bài.

**Luật Bước Vào Nhà.** Vào nhà là một cú máy liền, đi thật qua không gian: từ lối mòn, qua khung cửa, dọc căn phòng, tới ghế khách. Tỉ lệ lấy từ khung Blender (`art/blender/canh/qua_cua.py`): cửa cao 2 m, Nguyệt ngồi cách cửa 3,3 m, nên đứng ngoài hiên thì nàng nhỏ ở cuối phòng. Căn phòng sau cửa là tranh 2D trong nhà, mỗi lớp đặt đúng quãng xa của nó (`ve_loi_vao.py`, `DoorRoom.tsx`); không phóng một tấm ảnh phẳng cho vừa ô cửa, vì như thế nàng to bằng khung cửa (chủ dự án bác, 2026-12-26). Không lớp màu nào phủ màn. Ánh sáng kể chuyện, theo nhịp ở `CUES` (`src/lib/doorway.ts`): đèn hiên chập chờn rồi tắt, cửa mở vào bóng tối chỉ có trăng, bóng Nguyệt và đôi mắt Bấc; khách qua ngưỡng cửa thì nến tự bắt lửa từng ngọn, sáng theo bậc phẳng, ngọn cuối mới soi hết phòng; tới ghế thì nét thêu trên khăn sáng lướt qua và nàng mở mắt. Khách vừa ghi tên trước cửa cũng đi qua cửa như vậy. Mờ đen chỉ dùng khi khách chọn vào thẳng, giảm chuyển động, hoặc máy không có WebGL. Đổi tranh trong nhà thì chạy lại `ve_loi_vao.py` và chụp lại `qua_cua_{ngang,doc}.webp`.

**Luật Phòng Tối.** Tranh trong nhà vẽ sáng đều, còn sáng tối do `src/components/scene/roomLight.ts` nhân lên. Bóng tối chiếm phần lớn khung hình: góc phòng và kệ gần như chìm hẳn, cửa sổ chỉ sáng quanh vầng trăng, vùng ấm chỉ ở quanh nến và gương mặt Nguyệt, và gương mặt nàng là chỗ mắt dừng lại. Nhìn mặt bàn từ trên xuống thì chỗ nằm của lá sáng, mép khăn tối dần. Cú máy vào nhà dùng chung hàm này. Đổi ánh sáng hay tranh trong nhà thì chụp lại `qua_cua_{ngang,doc}.webp` và `fallback/trong-nha-{ngang,doc}.png`. (Chủ dự án bác phòng sáng đều, 2026-12-26.)

**Luật Cảnh Cận.** Lúc xào bài (máy chủ đang rút lá) thì khung hình chia đôi. Trên máy tính, cảnh cận là một dải dọc bên trái rộng 200 ô ảnh (×2 đến ×4 theo màn), mở trong 0.3s và khép êm trong 0.6s, và bàn nhường sang phải đúng bề rộng dải; trên điện thoại cầm dọc nó là khung ngang ở nửa trên màn, cầm ngang là dải dọc trong cột bàn. Tranh vẽ bằng Aseprite (`art/aseprite/nguyet_shuffle/`), chạy theo từng khung cứng, không nội suy: xào 12 khung, đặt cả bộ xuống 24 khung. Xào xong là đặt xuống luôn trong cùng một cú máy: hết vòng xào đang chạy thì tay phải ôm cả bộ hạ xuống khăn, máy cúi theo bộ bài và dừng khi tay buông, rồi ô cận khép lại quanh chính bộ bài ấy và tay nàng kéo nó ra bàn, vuốt thành dải (`layDeck`, `dealRibbon` trong `Cinema.tsx`). Từ đó tới lúc lật lá, mọi việc diễn ra ngay trên bàn, trước mắt khách, bằng một bàn tay (`src/lib/nguyetHand.ts`): không lá nào tự bay, không lúc nào bàn trống. Bàn tay và lá vẽ theo từng khung động tác soi trong Blender, tô bằng bảng màu của sprite Nguyệt; lúc đặt từng lá, ngón cái một bên, ngón giữa và áp út bên kia kẹp hai mép dài, trỏ tựa mặt lá, chạm khăn mới buông. Cẳng tay, cổ tay và bàn tay luôn nằm trên một đường thẳng, và tay rút về dọc theo đúng đường ấy; cổ tay gãy góc là sai. Nền lúc xào là chính căn phòng trong cảnh, và ăn cùng một thứ ánh sáng với nó (`art/nguyet_v2/sang_xao.py` lấy từ `roomLight.ts`): trời xanh quanh trăng, ấm quanh nến, tay và bài sáng dần về phía nến; đổi ánh sáng phòng thì chạy lại. Máy quay chỉ đi êm (chậm lúc rời, chậm lúc tới), không nhảy khung. Đặt một lá mất 1120 ms (tới 3 lá), 900 ms (5 lá) hoặc 560 ms (Celtic). Lá chạm khăn và lá lật đều bung bụi ô 3 px, 12 nhịp mỗi giây (`src/lib/burst.ts`): màu than hồng, riêng lá nặng hoặc ngược thì tím trăng. Khách bấm tiếp giữa chừng thì nàng đặt nốt nhanh gấp bốn, xong tay chỉ bài mới vào. Giảm chuyển động: bỏ cả cảnh cận lẫn bụi.

**Luật Tay Nguyệt.** Tay phải đúng khối và đúng khớp: cẳng tay thuôn về cổ tay, ngón có đốt gập thật, cầm gì thì ngón phải ôm lấy vật ấy. Da chia ba tới bốn bậc sắc dứt khoát theo một hướng sáng, không chuyển màu mượt, không vẽ gân. Điểm nhấn là móng tím khói, hai nhẫn vàng và trăng xăm trên mu bàn tay. Chủ dự án đã bác bản bóng mượt (nhựa), bản nổi gân (gân guốc) và bản phẳng hai sắc, ngày 2026-12-22.

**Luật Hơi Thở.** Nguyệt thở bằng bốn thế, mỗi lần chỉ nhích 1 px: ngồi yên 1,4 giây, ngực nâng trước, đầu theo sau và giữ 1,1 giây, ngực hạ trước rồi đầu hạ. Hai bàn tay tì trên bàn thì đứng yên. Hơi thở, miệng và chớp mắt mỗi thứ một đồng hồ: đang nói nàng vẫn thở và vẫn chớp mắt. Một cái chớp đi qua ba khung (mí hạ nửa, nhắm, mở nửa), cách nhau 2,4 tới 6,4 giây, đôi khi chớp liền hai cái. Miệng nói đổi giữa bốn hình theo chữ đang hiện trên hộp thoại (`src/lib/mouth.ts`: a, e mở; o, u tròn; m, b, p khép), khép hẳn ở dấu câu. Đưa tay chỉ thì cổ tay nhấc khỏi bàn trước, ngón rủ theo, bàn tay treo trên lá rồi trỏ mới hạ xuống chạm; đổi tay thì tay cũ đặt xuống trước. Mắt nhìn xuống lá 1,3 giây rồi mới ngước lên khách: có khung riêng, mi chỉ hạ một điểm ảnh và tròng mắt hạ theo, không mượn khung chớp mắt. Mắt mở của nàng là mắt xếch: vạch mi đi chéo từ khóe trong lên đuôi, phấn tím vuốt lên thái dương, mi chạm hờ đỉnh tròng mắt. Vạch mi nằm ngang thì thành sụp mí, mở tròn thì mất vẻ ma mị (`art/nguyet_v2/mi_mo.py`).

**Màn chờ lúc mở trang.** Bấc (sprite cú sẵn có, phóng ×3 trên desktop và ×2 khi ≤600 px, bỏ phần đuôi thõng dưới vuốt) đứng giữa nền Đêm Rừng có quầng vàng nến rất nhạt, dưới là dòng nghiêng khói sương "Đợi một chút nhé…", không có tên web. Màn có sẵn trong HTML đầu tiên nên hiện trước khi JS tải; Bấc thở đúng nhịp trong cảnh bằng CSS (nghỉ 1.2s, hít 0.6s, chớp mắt 0.15s, vòng 4.2s). Ở bìa rừng, màn lui ngay khi ảnh chụp sẵn của chính cảnh ấy hiện xong (`ForestStill`, `bia_rung_ngang.webp` và `bia_rung_doc.webp`, cùng khung hình với cảnh 3D); cảnh 3D vẽ xong thì ảnh tan vào nó trong 0.8s, nên máy yếu không phải chờ. Khách bấm đi trước lúc đó thì nút ghi "Đợi chút nhé…" tới khi cảnh sẵn sàng. Đổi cảnh hay ánh sáng bìa rừng thì phải chụp lại hai ảnh này. Ở nơi khác, cảnh vẽ xong khung đầu (hoặc đã hiện ảnh tĩnh khi không có WebGL) thì `sceneStore.loaded` bật và màn mờ đi 0.6s (cubic-bezier(0.16, 1, 0.3, 1)); quá 15s chưa xong thì vẫn lui đi để khách dùng được trang. Không có thanh tiến độ giả. Giảm chuyển động: Bấc đứng yên ở khung nghỉ, màn tắt ngay khi xong (`BootSplash.tsx`).

**Lời dẫn lần đầu.** Sau màn chờ, trời tối hẳn, sáu lá úp xòe quạt giữa màn, ba câu kể hiện lần lượt và ở lại dưới đáy (chạm để sang câu sau, có nút Bỏ qua). Năm lá bay mỗi lá một ngả; tới câu cuối màn đêm vén lên, lá còn lại nhỏ dần vào ô cửa sổ sáng. Giảm chuyển động thì hiện cả ba câu, không có lá bay.

**Đi vào nhà.** Một cú máy liền 6,6 giây (`DOOR_WALK`), không có chỗ dừng: bấm "Gặp Nguyệt" thì khối chữ bìa rừng mờ đi (0,4 giây) và máy đi thẳng tới ghế khách theo Luật Bước Vào Nhà. Tới ghế thì ảnh chụp khung nghỉ che lúc đổi sang cảnh trong nhà rồi tan đi. Ảnh trong nhà được tải sẵn khi khách còn ở bìa rừng. Giảm chuyển động: bỏ đoạn đi, chỉ mờ đen rồi vào thẳng.

**Trước thềm (khách lạ).** Ghi tên không phải một nút trên thanh trên cùng mà là một khoảnh khắc ở cửa. Khi sổ khách đã mở mà khách chưa ghi tên, bấm "Gặp Nguyệt" (hay "Vào luôn") thì máy đi chừng nửa lối mòn rồi dừng trước thềm (`gate`, dolly 0.6 so với 1.2 là sát cửa), đèn cửa sáng lên vừa phải (2.6, chập chờn) và hai vũng ánh nến ấm thêm, như người trong nhà vừa nghe tiếng chân. Khối chữ bìa rừng mờ đi như lúc vào nhà. Hộp thoại dồn đáy như trong nhà, thẻ tên ghi "Nguyệt": "Lần đầu cậu tới đây nhỉ. Cho ta xin cái tên, để lần sau còn nhớ." Nút chính là nút "Đăng nhập bằng Google" của chính Google (Google Identity Services, sắc `filled_black` cho hợp đêm, rộng 260 px, cao 44 px; quy định thương hiệu của Google không cho vẽ lại nút này thành pixel): khách chọn tài khoản trong cửa sổ nhỏ của Google, không rời trang, không thấy tên miền supabase.co; trang đưa ID token cho Supabase (`signInWithIdToken`, có nonce) rồi tự vào nhà. Lúc nạp thư viện Google, khung nút ghi "Đợi chút nhé…"; lúc Supabase mở phiên, "Đang ghi tên cậu…". Thư viện không tải được trong 6 giây hay chưa có `NEXT_PUBLIC_GOOGLE_CLIENT_ID` thì quay về nút pixel "Ghi tên" cũ (chuyển trang qua Supabase; đang chuyển thì "Đang mở trang ghi tên…" và khóa), nút ghost "Để sau" (máy lùi về, khối chữ hiện lại), và một dòng gợi ý VT323 đủ ngắn để không xuống dòng: "Ghi tên là đăng nhập, chỉ lưu tên và email." Ghi tên lỗi (`/?loi=dang-nhap`) thì khách được đưa về lại trước thềm, người trong nhà nói lỗi ở phía mình và mời thử lại. Đã ghi tên (phiên còn lưu) thì đi thẳng vào nhà như cũ, và Nguyệt chào bằng tên. Chưa bật sổ khách thì không có thềm.

## Elevation & Depth

Chiều sâu thật thuộc về cảnh 3D: lớp parallax, sương, ánh nến chập chờn, bloom (ngưỡng độ sáng 0.82) và vignette. Giao diện thì phẳng như pixel. Bề mặt tách khỏi cảnh bằng viền đặc và bóng đặc lệch xuống, không nhòe. Thứ đang được chọn hoặc đang nói thì *phát sáng* bằng quầng vàng.

### Shadow Vocabulary
- **Bóng nút** (`box-shadow: 0 3px 0 #160c1c`): nút thường và nút chính; khi ấn, nút lún 2 px và bóng còn 1 px.
- **Bóng lá bài** (`box-shadow: 0 6px 0 rgba(0, 0, 0, 0.45)`): lá trên bàn và trong dải.
- **Viền khung pixel** (`box-shadow: 0 0 0 3px #160c1c, inset 0 0 0 3px rgba(0, 0, 0, 0.35), 0 10px 30px rgba(0, 0, 0, 0.55)`): viền mực bên ngoài, gờ tối bên trong, và một quầng tối mềm duy nhất để đặt khung lên trên cảnh nhiều chi tiết.
- **Quầng nến** (`box-shadow: 0 0 14px rgba(243, 214, 139, 0.9), 0 6px 0 rgba(0, 0, 0, 0.45)`): lá được chọn trong dải; bản 0.7 cho lá làm rõ.
- **Bóng sổ** (`box-shadow: 0 8px 0 rgba(0, 0, 0, 0.5)`): cuốn sổ mở; mép trang thò ra dưới bìa dùng bản 4 px, 0.45.
- **Bóng ô chân dung** (`box-shadow: 0 0 0 3px #160c1c, 0 6px 0 rgba(0, 0, 0, 0.45)`): viền mực và bóng đặc như lá bài, không quầng tối mềm.
- **Bóng tay trên khăn** (mực `#0b0408`, 40%): chính dáng cánh tay, mép cứng, lệch sang trái 2 và xuống dưới 3 px khung vì nến ở phía trên bên phải; vẽ trong cảnh, không dùng filter.
- **Bóng lá trên khăn**: hai bậc đặc sát mép (-2px 2px, -4px 4px, mực đêm 70% và 28%), lá nằm trên khăn chứ không nhấc lên. Bóng tiếp xúc đặc, không nhòe; phần tử chỉ dịch 2D, không có transform 3D.
- **Chữ thắp sáng** (`text-shadow: 0 3px 0 #160c1c, 0 0 22px rgba(255, 196, 107, 0.35)`): tiêu đề pixel.
- **Chữ trên cảnh** (`text-shadow: 0 2px 0 #000`): chú thích dưới lá, đặc như bóng nút. Chữ phụ ở bìa rừng dùng bản mềm (0 2px 6px #000; 0 1px 3px cho dòng ghi chú) chỉ để đọc được trên cảnh, không để nâng bề mặt.

### Named Rules
**Luật Ánh Sáng Là Chiều Sâu.** Không bóng nhòe kiểu material để nâng bề mặt. Bề mặt nằm phẳng trên bóng đặc; muốn một thứ nổi lên thì thắp nó bằng quầng vàng. Ngoại lệ duy nhất là quầng tối mềm dưới khung pixel, dùng để tách khung khỏi cảnh.

## Shapes

Góc vuông tuyệt đối ở mọi nơi: nút, chip, khung, ô nhập, lá bài, thẻ tên. Hình khối được định nghĩa bằng viền đặc: 3 px vàng nến cho khung chính, 2 px cho nút, chip, ô nhập và thẻ tên. Thẻ tên nhô lên đè mép trên của khung, như nhãn tên trong hộp thoại game. Lá bài theo tỉ lệ 97:181 của tranh (`art/cards_clean.py`), mặt trước và mặt sau đều là ảnh pixel. Bốn góc lá được cắt bậc 2 px ngay trong ảnh: đó là góc của thế giới pixel, không phải bán kính bo trong CSS. Lá vẽ nhỏ trong sổ giữ khung 48:80 cũ (`card_mini.png`, `art/cards.py`).

Cuốn sổ là ngoại lệ có chủ ý cho viền vàng: khung da-giấy vẽ pixel cắt 9 mảnh (cắt 10/10/12/18, viền 20/20/24/36 px, gáy dày bên trái), lặp kiểu `round`, vẫn góc vuông. Bên trong sổ, vạch kẻ là nét mực: 2 px liền dưới tiêu đề, 2 px đứt dưới tên lá, 4 px đôi màu da mở đầu trang tổng kết. Mép trang thò ra dưới bìa không viền da, chỉ một nét mực mỏng 2 px như mép giấy.

### Named Rules
**Luật Góc Vuông.** Bán kính bo luôn bằng 0. Một góc bo tròn là dấu hiệu của giao diện SaaS, không phải ngôi nhà này.

## Components

Các thành phần trầm và tiết chế: chúng là đồ vật nhỏ trong nhà, không phải điểm nhấn. Cảnh và lời Nguyệt được nhìn trước. Khi khách bật giảm chuyển động, mọi hoạt ảnh và chuyển tiếp CSS về ngay trạng thái cuối; chữ chạy, lia máy và cuộn mượt được tắt riêng trong mã. Cảnh 3D cũng đứng yên (`src/lib/motion.ts`, đọc sống nên đổi cài đặt là theo ngay): sương, đom đóm, lửa nến, hơi trà, thị sai theo chuột, hơi thở và cái chớp mắt đều dừng. Khẩu hình, nét mặt, ánh sáng theo lá và bàn tay chỉ bài vẫn đổi vì chúng mang nghĩa; tay đổi thẳng tới dáng đích, không qua dáng giữa. Thứ gì mới tự lay trong cảnh thì lấy giờ từ `ambientTime()`.

Vùng chạm trên cảm ứng cao tối thiểu 44 px. Chữ bấm nhỏ hơn thế (thương hiệu, liên kết trên thanh, "← Cả bộ bài") nới bằng `::after` trong suốt, không làm nút to ra.

### Buttons
- **Shape:** góc vuông (0px), viền đặc 2 px, bóng mực đặc 3 px bên dưới; chữ VT323 1.35rem.
- **Thường:** nền xanh mũ trùm nhạt, chữ kem giấy cũ, viền khói sương. Hover sáng lên thành hood-navy-lit.
- **Chính (vàng):** nền than hồng, viền ngọn lửa, chữ kem ánh nến; hover sáng thành ember-brown-lit. Mỗi nhóm nút chỉ có một nút chính.
- **Ghost:** nền trong suốt, viền khói sương mờ 50%; cho lựa chọn lùi lại ("Thôi", "Ra về", "Quay lại").
- **Nguy hiểm:** nền gạch trầm, viền gạch hồng, chữ kem gạch; hover sẫm lên thành brick-deep-lit. Chỉ cho xóa dữ liệu, luôn đi qua bước xác nhận thứ hai.
- **Hover / Focus / Active:** hover đổi nền; focus là nét đứt 2 px ngọn lửa, cách 3 px; ấn thì lún 2 px; khi bị vô hiệu hóa thì mờ 50%.

### Chips
- **Style:** VT323 1.15rem, viền khói sương mờ 40%, nền đêm mờ 40%.
- **State:** khi bật (`role="radio"`, `aria-checked`): viền ngọn lửa, nền than trầm, chữ kem ánh nến. Dùng cho trạng thái "đã xảy ra chưa" trong nhật ký.
- **Ô hỏi tên gọi:** cùng khung với ô đáp giữa buổi (`.reply-form`): câu "Cậu muốn ta gọi là gì?" đứng trên ô gõ, tên từ tài khoản điền sẵn và bôi đen, Enter gửi; "Gọi vậy nhé" (vàng), "Cứ gọi “cậu”" (ghost), khi đổi tên có thêm "Thôi".
- **Form câu hỏi:** vẫn là lượt nói của Nguyệt: thẻ tên "Nguyệt", lời mời của nàng làm nhãn ô nhập ("… Cách trải, ta sẽ gợi ý."), dưới ô nhập một dòng Be Vietnam Pro 0.8rem khói sương nói câu hỏi được giữ ở đâu ("Ta ghi câu hỏi vào nhật ký của cậu, cậu xóa được bất cứ lúc nào." khi đã ghi tên; "Cậu chưa ghi tên nên ta không lưu câu hỏi này." khi chưa) kèm liên kết "Ta giữ những gì" sang /rieng-tu, rồi nút "Gửi Nguyệt" (chữ "xào bài" chỉ dùng cho lúc rút lá thật). Khách chỉ viết câu hỏi; Nguyệt gợi ý cách trải từ câu hỏi (`src/lib/tarot/chooseAI.ts`; không có AI thì đoán theo từ khóa ở `choose.ts`, chuyện tình cảm luôn ra Tình yêu ba lá). Câu đang gõ được giữ trong bộ nhớ của trang (không ghi ra máy khách): sang "Ta giữ những gì" rồi quay lại thì form mở sẵn với đúng câu ấy; bấm "Thôi", gửi đi hoặc tải lại trang thì hết. Nút bị khóa thì gợi ý nói lý do ("Viết vài chữ trước đã"); đã đăng nhập thì báo trước "Tốn 1 lượt". Màn cảm ứng không tự bật bàn phím ảo.

### Cards / Containers
- **Khung pixel** (hộp thoại, thẻ gói, mục và ghi chú nhật ký): góc vuông, viền 3 px vàng nến, mặt chuyển dọc từ xanh mũ trùm nhạt xuống gần xanh mũ trùm (gần như đặc), bóng theo Viền khung pixel. Đệm 1.2rem; hộp thoại 1.4rem trên.
- **Thẻ hỗ trợ khủng hoảng:** cùng khung nhưng viền tro hồng và mặt đỏ trầm; luôn hiện ngay, không chờ chữ chạy, và hiện trước cả nghi thức: câu hỏi khủng hoảng thì máy không hạ xuống bàn, không xào bài. Hai lối: "Ngồi thêm một lúc" (nút chính, Nguyệt ở lại bầu bạn từng câu ngắn, bài vẫn khóa) và "Ra về" (ghost).
- **Xác nhận xóa:** viền 2 px gạch hồng, nền gạch trầm mờ 55%.

### Inputs / Fields
- **Style:** góc vuông, viền 2 px khói sương mờ 50%, nền đêm mờ 60%, chữ kem; không cho kéo giãn.
- **Focus:** viền chuyển sang vàng nến, không dùng outline.
- **Bộ đếm:** VT323 khói sương ngay cạnh nút gửi (63/500).

### Navigation
- **Thanh trên cùng:** VT323 Label 1.35rem (Label nhỏ 1.15rem trên mobile); thương hiệu màu ngọn lửa kèm logo "trăng rời lá" (`BrandMark`, bản 16 ô phóng ×2); liên kết kem giấy cũ mờ 85%, hover sáng hẳn và chuyển ngọn lửa. Thanh không có nút đăng nhập (ghi tên diễn ra trước thềm nhà); khi đã ghi tên chỉ còn "Tên · Thoát". Dưới 640 px các liên kết gộp vào nút "Menu" (viền khói sương), mở một khung pixel thả xuống với mỗi mục cao 44 px; chạm ra ngoài hoặc Esc để đóng.
- **Màn cảm ứng** (`pointer: coarse`): mọi thứ bấm được có vùng chạm tối thiểu 44 px (nút, chip, liên kết và nút trên thanh trên cùng); liên kết nằm giữa câu được nới vùng chạm bằng đệm trong dòng.

### Hộp thoại (signature)
Khung pixel rộng min(94vw, 680px) (`--dialogue-w`, để chữ thoại khoảng 75 ký tự một dòng trên màn rộng; thẻ hỗ trợ khi khủng hoảng dùng cùng bề rộng), nền dải tím mận trầm (`rgba(38, 26, 48, 0.94)` -> `rgba(27, 19, 36, 0.96)`) đồng bộ phòng Nguyệt Môn, với thẻ tên tím mận nhô lên mép trái (ghi "Nguyệt"; trước thềm, khi khách chưa biết tên nàng, ghi "Giọng sau cửa"). Lời Nguyệt chạy từng ký tự (`22 ms` chữ thường, ngắt nghỉ nhẹ `110 ms` sau `, ; :` và `210 ms` sau `. ! ? …`); chạm vào chữ, Enter hoặc Space để hiện hết câu hoặc sang câu sau. Để ô thoại không co giật lúc to lúc nhỏ theo độ dài câu hay khi hiện nút, `.dialogue-text` luôn khoá cả chiều cao tối thiểu lẫn tối đa ở **cả góc mặt Nguyệt lẫn góc mặt bàn**: `min(6.4em, 18dvh)` mặc định trên điện thoại (`min(9.6em, 26dvh)` ở góc bàn trên màn dọc cao khi trải ít lá) và `min(4.8em, 18dvh)` từ `900 px` trở lên; câu dài tự cuộn êm trong khung và dòng trên mờ dần qua `.is-scrolled`. Mũi tên ▼ ngọn lửa là một nút thật ở góc dưới phải khung (vùng chạm 44px), nhấp nhô theo `steps(2)` khi còn câu tiếp và mờ đi khi chữ đang chạy. Chỗ cho ▼ là một khoảng trống nối sau chữ (`.next-room`), chỉ chiếm dòng cuối, không bớt lề phải của mọi dòng. Thẻ tên và thẻ "▲ Nhìn Nguyệt" cùng cao (`--tag-h` 2.25rem), cùng tâm nằm trên nét viền khung. Bố cục khối: chữ, rồi cách `0.8rem` là hàng nút (vùng nút cao tối thiểu `44px`). Trên điện thoại (≤600 px) mỗi hàng nút phủ kín bề ngang khung, mép thẳng với chữ; số nút lẻ thì nút chính đứng riêng hàng đầu; gợi ý và thẻ lượt xuống hàng riêng. Nút hành động chỉ hiện khi đã nói xong; lúc đó focus chuyển tới nút đầu tiên, còn khi chưa xong thì focus nằm ở ▼. Hộp thoại không giành focus khi khách đang ở chỗ khác (sổ, ô nhập). Lúc chờ máy chủ, khung hiện một dòng nghiêng màu khói sương theo đúng việc đang làm: "Nguyệt đang đọc câu hỏi của cậu…" (gợi ý cách trải), "Nguyệt đang xào bài…" (chỉ khi rút lá thật), "Nguyệt đang gom các lá lại…" (gom lại), "Nguyệt đang rút lá của hôm nay…". Khi lời đọc lật nhiều lá, một hàng VT323 khói sương vẫn giữ ổn định cùng hàng với ▼: "Lá 2/3" (hiện xuyên suốt câu cuối lá) và lối tắt "Sang lá kế ▸" (gạch chân khói sương, ngọn lửa khi hover). Riêng Thập tự Celtic (mười lá chỉ có số, không có chú thích dưới lá) hàng này ghi thêm bên trái vị trí và tên lá đang được nói (màu kem, "Thử thách · Eight of Cups ngược"); hình trải khác đã có tên ở chú thích và ở câu đầu Nguyệt nói, ghi thêm chỉ lặp. Màn ≤600 px tên lá đứng riêng một dòng phía trên và xuống dòng được, không cắt mất "ngược". Lối tắt nhảy tới câu mở lá kế; các câu bị bỏ qua vẫn được ghi vào sổ. Sổ không ghi câu thủ tục lúc xào và trải bài. Câu gọi tên lá ("Trở ngại: Ẩn Sĩ (The Hermit), lá ngược.") đi liền với câu đầu Nguyệt nói về lá trong cùng một khung (cả khi AI viết lẫn khi ghép câu từ dữ liệu), không thành một trang riêng phải chạm qua: tên đã có dưới lá và ở đầu mục trong sổ. Nút là lời của khách (xưng "mình", ví dụ "Tóm lại giúp mình"), không mượn giọng "ta" của Nguyệt. Bước quyết định sau hình trải: lời đọc khép bằng một câu ngắn khi Nguyệt không mời rút thêm ("Ba lá đã lật cả."), để hàng nút không hiện ngay dưới một câu giải nghĩa; khi nàng mời (có lý do) thì hai nút là hai câu trả lời cho câu hỏi của nàng: "Thôi, gom lại giúp mình" và "Ừ, rút thêm một lá · còn n". "Tóm lại giúp mình" (vàng) đứng trước và nhận focus, nên Enter không rút thêm lá; "Rút thêm một lá · còn n" là nút ghost, kèm gợi ý "Không tính lượt." (đúng: lá làm rõ không ghi vào `reading_usage`). Nguyệt chỉ mời rút thêm bằng lời khi có lý do. Lời báo lỗi do Nguyệt nói, gồm ba ý: việc gì chưa xong, lỗi ở phía ai, bước tiếp theo ("Câu hỏi ta vẫn giữ, cậu hỏi lại nhé" kèm nút "Hỏi lại" điền sẵn câu hỏi). Lỗi giữa phiên trả khách về đúng bước đang làm, không nhảy qua. Chờ máy chủ có giới hạn: 25s cho lời gợi ý, 30s cho đợt lá, 90s cho lời đọc; quá giờ là lỗi mạng, không để sương trôi mãi. Lá đã rút (đã tính lượt) mà lời đọc không tới: khách đã ghi tên thì Nguyệt nói lá đã nằm trong nhật ký và mời "Mở nhật ký" tới đúng phiên, không mời hỏi lại cho mất thêm lượt; khách chưa ghi tên thì mời hỏi lại. Bấm "Trải như vậy" hay một cách trải hai lần liền chỉ rút một lần. Kéo dải bài bằng chuột mà bị ngắt (thả ngoài cửa sổ, đổi cửa sổ, trình duyệt hủy cử chỉ) thì dừng kéo ngay, lần kéo sau vẫn chạy. Trình đọc màn hình không nghe chữ chạy: mỗi câu được báo trọn một lần ("Nguyệt: …") qua một vùng `aria-live` ẩn. Người dùng chọn giảm chuyển động thì chữ hiện ngay, máy không lia và bỏ cảnh đi tới cửa.

### Lá bài (signature)
Mặt sau là ảnh pixel đèn lồng giữa vòng trăng trên nền xanh đêm, viền chấm vàng; mặt trước là tranh pixel của từng lá (78 lá, bộ `art/aseprite/new_cards/`, xuất bằng `python art/cards_clean.py publish-new`) trong khung mực–vàng–kem–vàng sẫm, bảng chữ vàng trên nền navy viền vàng treo giữa mép trên, font pixel 3×5 (Ẩn Chính 0–XXI, lá số I–X kể cả Át; lá hoàng gia PAGE, KNIGHT, QUEEN, KING, chữ N và Q rộng 4 px cho khỏi lẫn với H và 9), và dải tên kem in Mực Nâu (tên lá Ẩn Chính bỏ "The", hoặc tên chất: Wands, Cups, Swords, Pentacles). Ảnh lá (khung, mặt sau, tranh) phóng sẵn ×4 bằng nearest và hiển thị với `image-rendering: auto`: thu nhỏ mượt từ ảnh lớn giữ pixel đều nhau ở mọi cỡ lá, còn nearest ở tỉ lệ lẻ (113 px cho 97 px tranh) làm nét dày mỏng không đều. Lật bằng cách co bề ngang về 0 rồi mở ra trong 0.5s, đổi mặt đúng ở giữa. Lá ngược xoay phần hình 180°. Chú thích dưới lá: vị trí (khói sương), tên lá (ngọn lửa), "ngược" (xanh trăng); tên và "ngược" hiện dần sau 0.28s, khi lá đã lật quá nửa, để không lộ tên dưới mặt sau lá. Ô lá hẹp hơn 150 px (điện thoại) thì "ngược" xuống dòng riêng, bỏ dấu chấm giữa, để chú thích không tràn ra mép màn hay sang lá bên. Màn thấp (≤700 px) có mép sổ thì lá nhỏ theo chiều cao và hình tam giác dẹt hơn, để chú thích bốn dòng vẫn nằm trên mép sổ. Bốn cỡ: sm (dải bài), md, lg, và cỡ bàn (xem dưới).

**Luật Tên Lá.** Mọi chữ khách đọc trên bàn, trong sổ và nhật ký gọi lá bằng tên tiếng Anh. Tên Việt chỉ xuất hiện trong lời Nguyệt, luôn kèm tên Anh trong ngoặc, theo cách gọi phổ biến (The Empress là Nữ Hoàng, lá Queen là Hoàng Hậu, The Chariot là Cỗ Xe Chiến Thắng; `viName` trong `src/lib/tarot/cards.ts`).

### Dải bài (signature)
Cả bộ 78 lá úp chồng nhau thành một dải dài trên khăn, như người đọc bài trải cả bộ ra bàn; bộ đếm "Đã chọn n/3" và lời nhắc "Cả bộ 78 lá · kéo ngang để xem hết" chung một tấm mực ngay trên dải. Lá úp ở màn chọn lá lớn hơn lá sm thường (clamp(72px, 20vw, 96px) trên điện thoại, clamp(70px, 6.5vw, 96px) khi sổ ghim). Trên điện thoại dải hạ xuống ngay trên mép sổ, vào tầm ngón cái; desktop dải nằm giữa vòng chấm. Dải dài hơn màn nên cuộn ngang (vuốt, giữ chuột kéo với con trỏ nắm, thanh cuộn vàng mảnh, hoặc lăn chuột dọc cũng đi ngang; kéo quá 5 px thì thả ra không tính là chọn lá) và mở ra ở giữa bộ bài; hai đầu dải mờ dần cho biết còn bài. Mỗi lá lộ ra một khe 34 px trên cảm ứng (22 px với chuột, có rê để nhấc lá); lá hơi gợn lên xuống vài pixel và nghiêng ±2° như bài trải tay. Lá được chọn nhấc lên 24 px và thắp quầng nến. Chọn ô nào cũng không đổi lá: lá đã rút ở máy chủ. Vuốt hay lăn trong dải không tính là đổi góc máy. **Tay làm hết, không lá nào tự bay:** đặt bộ bài xuống xong, tay Nguyệt kéo nó về mép trái rồi vuốt sang phải thành dải (`dealRibbon`); chọn đủ lá thì tay vuốt ngược, gom phần còn lại mang đi (`gatherRibbon`), rồi nhấc từng lá đã chọn từ chỗ nó nằm sang đúng ô (`src/lib/placeCards.ts`). Bàn tay luôn nằm trên lá. Khách nói tiếp giữa chừng thì nàng đặt nốt nhanh gấp bốn, tay chỉ bài chờ nàng xong mới vào. Giảm chuyển động thì lá hiện ngay ở ô.

### Nút đổi góc máy
Mỗi góc một lối, đặt theo chỗ khách đang nhìn. Ở mặt Nguyệt: nút "▼ Xem bàn" giữa đỉnh màn, ngay dưới thanh trên cùng, hiện khi còn lá trên bàn. Chữ VT323 1.2rem, nền đêm mờ 62%, viền 2 px khói sương mờ 50%, cao tối thiểu 44 px, không bóng. Ở mặt bàn: ô chân dung Nguyệt trên mép phải hộp thoại là nút ngẩng lên, kèm thẻ "▲ Nhìn Nguyệt" ngồi trên mép khung sát bên trái chân dung (cùng kiểu chữ và viền với nút trên; màn dưới 360 px chỉ còn "▲ Nhìn", tên đọc vẫn đủ). Không đặt nút giữa đỉnh ở mặt bàn: cánh tay Nguyệt vươn từ mép xa của bàn đi qua đúng chỗ đó, trông như tay mọc ra từ nút; lối ở hộp thoại còn nằm trong tầm ngón cái. Hover chuyển chữ sang ngọn lửa và viền sang vàng nến; focus là nét đứt chung.

### Lá trên bàn và chú thích
Lá trên bàn rộng clamp(72px, min(21.5vw, 15vh), 136px); trên desktop có sổ ghim, lá lớn theo chiều cao clamp(96px, min(13vw, 18.5vh), 176px) (150 px ở 1440×810) và hình trải dồn xuống gần hộp thoại, để phía trên còn chỗ cho bàn tay Nguyệt. Lá làm rõ clamp(54px, min(7.5vw, 10vh), 96px); khi có hàng lá làm rõ, hình trải chính nhỏ lại, tam giác dẹt hơn và hai hàng sát nhau (1rem), để cả ba lá làm rõ vẫn vừa trên hộp thoại không phải cuộn. Góc mặt bàn chỉ chừa khe 0.75rem dưới thanh trên cùng vì không có nút giữa đỉnh. Chú thích dưới lá có vùng cố định hai dòng (cao tối thiểu 3.6rem) để hàng lá không xô lệch khi tên dài: vị trí (khói sương, một dòng; "· ngược" xanh trăng nối vào dòng này) và tên lá (ngọn lửa, tối đa 2 dòng, cắt phần thừa), mỗi dòng nằm trên một tấm mực rgba(8, 6, 13, 0.66) để đọc được cả trên vùng khăn sáng nhất cạnh nến. Bộ đếm lá lúc chọn dùng cùng tấm mực.

**Chọn cách trải.** Khách gửi câu hỏi thì Nguyệt đọc câu hỏi ở góc mặt Nguyệt (khung chờ ghi "Nguyệt đang đọc câu hỏi của cậu…"), rồi nói một câu vì sao (AI viết theo câu hỏi; không có AI thì câu viết sẵn của cách ấy, `SPREADS[id].reason`) và gợi ý: "Ta muốn trải theo cách “…”, n lá." Ba nút: "Trải như vậy" (vàng), "Chọn cách khác" và "Sửa câu hỏi" (ghost; về ô câu hỏi, điền sẵn câu cũ). Trong danh sách cách trải có "Quay lại" (ghost), về đúng lời gợi ý cũ mà không hỏi máy chủ lần nữa. Esc lùi một bước như hai nút ấy. Chưa rút lá nên lùi không mất tiền. Dưới các nút có một dòng `.price-hint` báo giá ước chừng và số dư; số đã trừ chỉ hiện khi khép buổi, không hiện lúc Nguyệt đang đọc. Chọn cách khác thì hộp thoại liệt kê mọi cách trải trong `.spread-choices` (danh sách viết sẵn, không gọi AI thêm lần nào): mỗi cách một nút, hàng trên là tên (VT323) bên trái và giá ước chừng bên phải (khói sương; không trả bằng số dư thì ghi số lá), tên dài xuống dòng trong nút; hàng dưới là một câu mô tả Be Vietnam Pro 0.85rem khói sương (`SPREADS[id].description`, viết vừa một dòng trên điện thoại). Cách Nguyệt gợi ý đứng đầu và tô vàng (trình đọc màn hình nghe thêm "Nguyệt gợi ý cách này"). Màn từ 700 px chia hai cột và hiện đủ sáu cách; điện thoại chỉ hiện ba cách đầu, phần sau nằm sau nút "Thêm 3 cách nữa" để còn thấy mặt Nguyệt (bấm xong focus vào cách vừa hiện đầu tiên). Thứ tự (`rankSpreads`): cách được gợi ý, các cách cùng chuyện (hai cách tình yêu đi với nhau), rồi còn lại. Tên dài chỉ gãy dòng ở dấu gạch. Cách trải chưa đủ số dư vẫn bấm được nhưng lùi lại bằng khói sương (viền và tên mờ, chỗ giá ghi "Cần 26.000đ"); vàng chỉ dành cho cách được gợi ý, nét đứt chỉ dành cho focus. Bấm thì Nguyệt nói rõ và hiện nút "Nạp tiền". Có cách trải rồi máy mới hạ xuống bàn và sương trôi. Hình trải: Có hay không là một lá lớn; Tình yêu ba lá là hàng ngang với Mối quan hệ ở giữa; Tình yêu năm lá là hai hàng (Cậu, Điều nối hai người, Người ấy; dưới là Điều cản trở, Hướng đi, lệch nửa ô vào giữa); Thập tự Celtic là chữ thập sáu lá bên trái và cột bốn lá bên phải (lá 7 dưới cùng), lá Thử thách nằm ngang đè lên lá Hiện tại (xoay bằng thuộc tính `rotate` để không bị hiệu ứng lật ghi đè). Mười lá không đủ chỗ cho chú thích: mỗi lá hiện số thứ tự trên tấm mực nhỏ ở góc (lá đang được nói thì số sáng vàng); tên vị trí và tên lá nằm ở hàng bước của hộp thoại, ở đầu câu Nguyệt nói và trong sổ. Lúc Nguyệt nói về lá Hiện tại, nó nằm lên trên lá Thử thách cho thấy trọn tranh (hai đầu lá Thử thách vẫn ló ra); tới lá Thử thách thì lá ấy lại nằm trên. Lá đã lật ở mọi hình trải là một nút: chạm (hay Enter) để nhấc lên xem to giữa màn trên nền đêm 94%, kèm vị trí, chiều và tên; chạm ra ngoài, nút "Đặt lá xuống" hay Esc thì đặt lại, focus về đúng lá. Lúc lớp này mở, Tab chỉ quay vòng trong nó và phím không tới hộp thoại, máy quay hay dải bài phía sau. Tay Nguyệt vẫn chỉ vào từng lá của Thập tự Celtic (cột bốn lá bên phải ưu tiên vào từ góc trên phải); lá nào ống tay buộc phải đè thì mờ đi tạm thời.

**Bố cục bàn (layout).** Hộp thoại ở góc mặt bàn giữ một chiều cao cố định (4 dòng trên điện thoại, 3 dòng từ 900 px, nhưng ô chữ không quá 18dvh để khi khách phóng chữ 200% hàng "Lá n/N" và ▼ vẫn trong màn; bàn cộng hộp thoại cao hơn màn thì hộp thoại bám đáy vùng chơi (sticky) còn bàn cuộn phía sau; câu dài hơn cuộn trong khung và tự giữ dòng đang chạy trong tầm nhìn; đã cuộn thì dòng trên cùng mờ dần lên mép khung, để phần dòng nằm dưới ô chân dung tan đi chứ không bị cắt ngang), nên bàn phía trên không nhảy theo từng câu và lá không trôi khỏi vòng chấm vẽ trên khăn. Lá làm rõ là hàng phụ, rõ ràng nhỏ hơn hình trải chính (khoảng 0.55 lần). Một lá thì trải lớn (clamp(96px, min(34vw, 22vh), 176px)). Desktop có sổ ghim: hình trải nằm giữa vòng chấm, dải bài chọn lá gọn trong cột bàn bên trái sổ, hộp thoại đứng giữa cột bàn (cùng trục với hình trải). Màn thấp (≤700 px) có hàng làm rõ: lá nhỏ theo chiều cao, bỏ dòng "Làm rõ n", tên lá làm rõ và mép sổ còn một dòng, để không gì nằm dưới mép sổ.

### Cánh tay Nguyệt
**Bàn của Nguyệt và ánh sáng trong nhà.** Mặt bàn V2 (`public/assets/table/tabletop.png` cho màn ngang, `public/assets/table/tabletop_doc.png` cho điện thoại; dựng từ `art/nguyet_v2/build_web.py`) nằm trong chính cảnh trong nhà ở `z = 0`, mép xa ở `y = 250` của khung ngay dưới hai bàn tay đan của Nguyệt. Khăn nhung tím mận có vòng đọc bài và các pha trăng khuyết thêu vàng, chùm oải hương ở bốn góc, cuốn sổ mở + ấm trà + bút ở góc trên trái và cụm hai cây nến đồng thắp sáng ở góc trên phải. Để thấy rõ hoa văn bàn và chi tiết phòng mà vẫn giữ chất đêm ấm nến, cảnh trong nhà (`InteriorScene.tsx`) dùng `ambientLight` `#b8b6d8` (cường độ `1.75`), `directionalLight` `#dce2ff` (`0.85`), `pointLight` cụm nến (`5.4`, `distance = 10`), cộng đèn hắt ấm `#ffd5a6` (`2.4`) phủ lên mặt bàn; hiệu ứng `Vignette` giữ dịu (`offset = 0.42`, `darkness = 0.42–0.44`) và `Bloom` vừa phải (`intensity = 0.95`, ngưỡng `0.86`). Khung máy góc mặt Nguyệt đặt tại `zoom = 1.0`, `focus = [0, -0.34]` (màn dọc `portraitZoom = 0.74`, `portraitFocus = [0, -0.34]`) để thấy trọn từ chóp mũ trùm tới hai bàn tay đặt trên mép bàn; góc mặt bàn dùng `tableZoom = 1.15` tại `TABLE_VIEW_TOP = -1.26`.

Ở góc mặt Nguyệt, hai tay trong sprite ngồi tựa bàn (`nguyet_seated_keeper_1x.png` 160×176) đặt cẳng tay nghỉ trên mép bàn (`y = 156`), bàn tay đan nhau trên khăn dưới ánh nến từ góc trên phải.

**Tay chỉ bài.** Khi đang đọc một lá (`sceneStore.pointing`), Nguyệt chỉ bài bằng chính cánh tay trái của nàng (bên phải người xem): **hai bộ sprite trong cảnh 3D** (`PointArm` trong `InteriorScene.tsx`) cùng thang pixel với thân, dựng và tinh chỉnh từng pixel từ `art/aseprite/nguyet_v2/nguyet_seated_point.aseprite` rồi xuất qua `art/nguyet_v2/arm_refined/face_{left,center,right}.png` vào `art/nguyet_v2/point_arm.py` (khoá bảng màu 14 sắc, không dùng `#000000`/`#FFFFFF`). Mọi khung `keeper_*` khoét sẵn vùng tay trái; lúc nghỉ lớp `keeper_hand_rest.png` / `keeper_hand_rest_up.png` lấp lại; lúc chỉ bài thì nền lòng áo choàng `keeper_point_fill.png` nằm sau, ở góc mặt Nguyệt dùng `keeper_point_{left,center,right}.png` (+ `keeper_point_right_front.png` cho phần tay vượt qua viền vàng áo choàng) đặt cố định dưới mép vai để đầu ống tay áo khuất dưới áo choàng, còn ở góc mặt bàn đổi êm sang `keeper_table_{left,center,right}.png` nối thẳng từ mép trên màn xuống đúng hoành độ `want.x` của lá đang đọc (`left`, `center`, `right` theo tương quan với tâm hình trải). Đổi góc máy giữ một chuyển động liền mượt (`ARM_FADE = 0.15s`), không đọc lá thì nàng ngồi đan tay như cũ.

Lớp DOM `Arms` (`src/components/ui/Arm.tsx`) không còn vẽ tay: nó chọn hướng và tầm vươn theo lá đang đọc (`armRig.want`), đọc lại đầu ngón thật từ cảnh (`armRig.tip`) rồi vẽ ánh sáng trên canvas pixel 3 px (`arm-magic`): đốm sáng vàng nến dịu ở đầu ngón; với **lá xa**, luồng bụi sáng vàng pixel mảnh uốn cong nhẹ (7–9 hạt thưa) trôi từ đầu ngón tới lá (không vẽ tia đặc hay đường thẳng cứng), còn **lá gần** hắt sáng cục bộ tức thì (~140 ms); lá được chọn phản hồi bằng viền sáng vàng dịu, ánh sáng hắt cục bộ lên phần tranh hướng về tay, đốm phản xạ pixel ấm trên khăn quanh viền lá, rồi lắng êm về độ sáng dịu (`0.84`); hết lá đang đọc thì ánh sáng lắng dần trong 350 ms. Giảm chuyển động: ánh sáng tĩnh dịu, không hạt động. Không có ánh sáng dẫn trên hàng lá làm rõ; cất ánh sáng khi sổ mở phủ bàn trên điện thoại. Ở góc mặt bàn bỏ thị sai theo chuột để mặt bàn 3D và lá (DOM) không trượt lệch nhau.

### Ô chân dung
Ở góc mặt bàn, khi không thấy mặt Nguyệt, hộp thoại có một ô chân dung vuông nhô lên mép phải: `70 px` trên điện thoại (`102 px` ngoài viền từ `900 px` trở lên), viền 3 px vàng nến, nền xanh mũ trùm. Ảnh 96×96 cắt từ chân dung Nguyệt kèm 6 biểu cảm tĩnh và 3 khung mấp máy miệng (`nguyet_speak_0..2`, cùng với `keeper_head_speak_1..2` và `keeper_hd_speak_1..2` ở cảnh 3D vẽ dáng miệng bầu dục thuôn tròn giữ khoé cười và điểm bắt sáng môi dưới `#BA9791`), đổi theo cùng khẩu hình với cảnh 3D (`src/lib/mouth.ts`), thỉnh thoảng chớp mắt, mắt trăng khuyết đổi màu theo cảm xúc như trong cảnh 3D. Chữ trong hộp thoại chừa chỗ cho ô này.

### Sổ của Bấc (signature)
Cuốn sổ bìa da nâu ghi lại câu hỏi và lời giải từng lá để khách đọc lại bất cứ lúc nào. Trang mở là khung 9 mảnh da-giấy, mặt Giấy Sổ, chữ Mực Nâu, bóng đặc 8 px. Đầu sổ là tiêu đề "Sổ của Bấc" và nút "Gập sổ" viền Da Bìa; trang cuộn được, đáy trang mờ dần vào giấy, tự cuộn để lá mới hiện trọn và tới trang tổng kết khi đọc xong (cuộn mượt; tức thì khi giảm chuyển động). Sổ không bao giờ ẩn hẳn, kể cả lúc xào bài. Trang tổng kết "Bài hôm nay" mở bằng vạch đôi da, đặt "Lời dặn" lên đầu trên nền da mờ, rồi mới tới danh sách lá. Trang sổ có cấu trúc chứ không là một dải đoạn văn: đầu trang là Bấc (sprite cú) cạnh tên sổ và "Đêm {ngày} tháng {tháng}"; câu hỏi trong ngoặc kép. Mỗi lá mở bằng một đầu mục: lá vẽ nhỏ (khung lá và biểu tượng chất, lá ngược lộn ngược), vị trí (mực nhạt), tên lá lớn (VT323 1.45rem), và dấu "ngược" đóng mực nghiêng; gạch đứt bên dưới. Lời Nguyệt chia ba giọng theo `ReaderLine.kind` (reader.ts gắn): tả tranh là chú thích nghiêng nhỏ mực nhạt; nghĩa lá là chữ thường; ý riêng của Nguyệt là một khối nền da mờ mở bằng dấu ngoặc kép lớn và nhãn "Nguyệt nói riêng". Lời ngoài các lá (mời rút thêm, gom lại) mực nhạt. Trang tổng kết: lời dặn giữa trang giữa hai vạch đôi da, hình trải vẽ lại bằng tranh thật của từng lá thu nhỏ (40×70 px, viền mực, lá ngược lộn ngược; thu nhỏ mượt từ ảnh phóng sẵn ×4 như lá trên bàn) đúng hình trên bàn (tam giác có Trở ngại ở đỉnh; hình đông lá xuống dòng chứ không tràn cột sổ; Thập tự Celtic vẽ lại chữ thập và cột bốn lá bằng lưới như trên bàn, lá 30×52, Thử thách nằm ngang đè Hiện tại, mỗi lá một số mực ở góc thay cho nhãn vị trí; lá làm rõ một hàng nhỏ 28×49), danh sách từng lá (mỗi lá một câu: ưu tiên câu nói thẳng với khách, không thì câu cuối là phần áp vào câu hỏi; không lấy câu mở đầu thường là lý thuyết chất bài), rồi "Các lá nói về" là tối đa bốn dấu đóng mực nghiêng lệch nhau (lá đầu, lá hai, lá cuối của hình trải chính trước, rồi lá làm rõ).
- **Điện thoại:** sổ gập ở góc dưới trái, bìa da 84 px với trang đầu trượt ra từ dưới bìa, luôn ghi câu hỏi hoặc lá đang đọc (tối đa 2 dòng). Chạm hoặc đi xuống trục để mở phủ kín bàn; đi lên trục hoặc "Gập sổ" để gập lại.
- **Bàn phím:** mở sổ thì focus vào trang sổ; ↑ ↓, Page Up/Down, Home/End cuộn trang chứ không gập sổ hay ngẩng máy. Esc hoặc "Gập sổ" gập lại và trả focus về mép sổ.
- **Desktop (≥1024 px, ≥4:3):** sổ mở sẵn ở góc phải bàn, dưới ngọn nến, ngoài vòng đọc bài.

## Do's and Don'ts

### Do:
- **Do** giữ pixel sắc nét ở mọi tầng: texture `NearestFilter`, `image-rendering: pixelated` cho canvas và ảnh; riêng lá bài dùng ảnh phóng sẵn ×4 thu nhỏ mượt (xem Lá bài).
- **Do** để vàng chỉ chạm vào thứ đang được chọn, đang nói hoặc vừa lật (Luật Một Ngọn Nến).
- **Do** dùng VT323 cho nút, nhãn, tiêu đề; Be Vietnam Pro cho lời thoại và đoạn văn (Luật Hai Giọng).
- **Do** trò chuyện ở góc mặt Nguyệt và trải bài ở góc mặt bàn; giữ lối đổi góc luôn có (nút "▼ Xem bàn" ở mặt Nguyệt, ô chân dung ở mặt bàn), và ở góc mặt Nguyệt đặt lá, thẻ, hộp thoại trong cùng cột flex dồn đáy (Luật Hai Góc Máy).
- **Do** đặt lá trên bàn đúng hình của kiểu trải trong vòng chấm; lá làm rõ thành hàng riêng nhỏ hơn bên dưới, và cũng do tay Nguyệt cầm xuống đặt (`placeExtra`): bàn trượt nhường chỗ trước, tay luôn theo đúng cỡ lá đang cầm.
- **Do** dùng bộ màu sổ chỉ cho cuốn sổ của Bấc (Luật Trang Sổ).
- **Do** tách bề mặt khỏi cảnh bằng viền đặc và bóng đặc lệch xuống; thắp thứ quan trọng bằng quầng vàng.
- **Do** xếp các khung của một nhân vật chồng dọc vào một tệp (`luu_dai` trong `art/nguyet_v2/vao_phong.py`, bảng `SHEETS` trong `src/lib/keeperArt.ts`, `PixelSprite` nhận thẳng `src={SHEETS.duoi}`), đừng thả từng khung thành một tệp trong `public/assets`.
- **Do** vẽ sprite mới bằng bảng màu chung trong `art/common.py`, viền mực #160c1c.
- **Do** lấy cảm hứng từ game HD-2D (Octopath Traveler), Eastward và độ ấm của Stardew Valley.

### Don't:
- **Don't** "hiện đại hóa" thành giao diện SaaS phẳng: không bo góc, không thẻ trắng, không bóng nhòe material.
- **Don't** dùng gradient tím-hồng chung chung hay phong cách web bói toán màu mè.
- **Don't** dùng `filter` trên phần tử có transform 3D.
- **Don't** làm mượt pixel: không phóng ảnh pixel bằng bilinear, không chèn ảnh vector bóng bẩy vào cảnh.
- **Don't** dùng VT323 cho đoạn văn nhiều dòng.
- **Don't** dùng đỏ báo động cho khủng hoảng hay lỗi; dùng tro hồng ấm.
- **Don't** để bàn tay Nguyệt che tên hay hình lá, hay đưa màn khủng hoảng xuống góc mặt bàn.


### Trang Bộ bài (tra cứu)
Trang thuộc về ngôi nhà, không phải danh mục: mỗi nhóm lá là một tấm khăn tím mận của Nguyệt (`public/assets/table/cloth_tile.png`, dither và sao thêu, ánh nến góc trên phải, viền thêu một nét vàng, bóng đặc), nhãn nhóm như thẻ tên trên hộp thoại, lá đặt tay nghiêng lệch nhau với bóng tiếp xúc; trang một lá đặt lá trên khăn dưới ánh nến bên trái, nghĩa lá trên trang sổ của Bấc bên phải (khung giấy 9 mảnh, mực nâu, Bấc ở đầu trang, từ khóa là dấu đóng mực), và lời riêng của Nguyệt trong chính hộp thoại của nàng (thẻ tên, ô chân dung). `/la-bai`: cả bộ 78 lá chia Ẩn Chính, Gậy, Cốc, Kiếm, Tiền; mỗi lá là mặt lá đứng yên (`CardFace`, cùng khung và tranh với lá trên bàn) kèm tên Việt (VT323 ngọn lửa) và tên Anh (khói sương); ô tìm theo tên Việt hoặc Anh, có dấu hay không dấu. `/la-bai/[slug]` (78 trang dựng sẵn): tranh lớn kèm lời tả tranh, xuôi và ngược cạnh nhau (từ khóa thành ô viền, nghĩa), theo từng chuyện, lời khuyên, và khối "Nguyệt nói riêng" cùng kiểu thẻ tên của hộp thoại; cuối trang có lá trước, lá sau. Tiêu đề là tên Việt, tên Anh ghi dưới. Lối vào: thanh trên cùng (ẩn khi đang ở bàn trải bài, để khách tập trung), thanh của các trang phụ, bìa rừng (cạnh Điều khoản), và tên lá trong nhật ký. Trong lúc đọc bài không có lối vào trang này.

### Nhật ký (trang sổ của Bấc)
Nhật ký là chính cuốn sổ trên bàn, mở ra ngoài buổi đọc, không phải danh sách bản ghi. `/nhat-ky` là trang mục lục: một trang giấy 9 mảnh (cùng khung với sổ và trang một lá), đầu trang là Bấc, "Sổ của Bấc · Mục lục" và số lần xem bài; các lần xem chia theo tháng (tiêu đề mực, gạch đứt), mỗi lần là một dòng mực: "Đêm 12" và giờ (VT323), tên kiểu trải (mực nhạt), câu hỏi trong ngoặc kép (Be Vietnam Pro 600, tối đa 2 dòng), các lá đêm ấy bằng tranh thật thu nhỏ 24×42 (hình đông lá chỉ bày năm lá, còn lại ghi "+n"), và con dấu "Đã xảy ra"/"Chưa xảy ra" nếu khách đã đánh. Rê lên dòng thì nền da mờ; focus nét đứt vàng. Sổ trống: một câu của Bấc và nút "Xem bài" kiểu nút trong sổ (viền da, chữ mực; không nút vàng trên giấy). `/nhat-ky/[id]` là trang của một đêm: tiêu đề trang là "Đêm {ngày} tháng {tháng}", dòng dưới là kiểu trải và giờ; bên trái tấm khăn tím mận (cùng khăn với trang Bộ bài, dính khi cuộn trên desktop) bày lại đúng hình trải đêm ấy bằng tranh thật 64×112 (cùng lưới với trang tổng kết trong sổ: tam giác, Thập tự Celtic có số, lá làm rõ hàng nhỏ dưới), nhãn vị trí trên tấm mực, mỗi lá mở trang tra cứu của nó; bên phải trang giấy "Sổ của Bấc · Bài đêm ấy": câu hỏi, lời dặn giữa hai vạch đôi da, "Lời Nguyệt" chia theo từng lá với đầu mục và ba giọng như sổ trên bàn (tên lá trong đầu mục cũng dẫn sang trang tra cứu), "Tóm lại", rồi lề sổ "Cậu ghi thêm": ô viết không viền trên dòng kẻ mực, lưu khi rời ô, và câu "Điều đó đã xảy ra chưa?" với ba con dấu (đang chọn là mực đặc), báo "Bấc đã chép vào sổ." hay "Chưa chép được. Cậu thử lại nhé.". Dưới trang: "Về nhật ký" và nút xóa phiên. Điện thoại: khăn lên trên, giấy xuống dưới; dòng mục lục xếp ngày bên trái, câu hỏi, lá và dấu chồng lên nhau bên phải. Bảng `messages` không lưu lá nào đang được nói nên trang chia lời theo câu lật lá ("Vị trí: Tên lá (Tên Anh)…", `src/lib/journal.ts`); ý riêng nhận ra qua câu mở "Còn đây là ý riêng của ta." hay tag `tease`, nên ý riêng AI viết cho một lá ngược hiện như lời thường.

### Lá bài tiền trà (bảng quét mã)
Bảng nổi (`<dialog>`) là một lá bài lớn cùng bộ với mặt sau lá bài của Nguyệt: nền Đêm Lá Bài, khung vàng góc sao cắt thẳng từ `card_back.png`, đầu lá là vầng trăng giữa hai nhánh oải hương (tên Nguyệt nghĩa là trăng), mã QR màu Mực Đêm trên giấy Kem Nến viền Đồng Lá Bài. Tranh dựng bằng `art/tien_tra.py` ra `public/assets/tra/`, phóng sẵn ×4 rồi thu nhỏ mượt như ảnh lá bài. Trong lúc đợi thì trăng khuyết (nguyên vầng trăng trên lá bài, phần chưa sáng là bóng mờ) và vài ngôi sao nhỏ chớp chậm; tiền về thì mã cất đi, trăng đầy dần qua chín pha tới tròn trong 1,3 giây. Đó là chuyển động duy nhất đáng kể của bảng. Không đặt lại ấm chén: vẽ nhìn ngang mà nằm trên khăn nhìn từ trên thì lơ lửng, nâu trên tím mận thì mất bóng dáng (chủ dự án bác 2026-12-30). Không phủ hình, bóng hay màu nào lên mã; mỗi ô mã chiếm số điểm nguyên, viền trống đủ 4 ô. Điện thoại thì nút chính là lưu mã, vì khách không quét được màn hình của chính mình. Cầm ngang thì cất tranh trăng, mã bên trái, lời và nút bên phải; tiền về thì trăng tròn đứng vào chỗ của mã. Mở ra tiêu điểm ở tiêu đề (để nút nhận thì màn thấp cuộn quá mã), đóng thì trả về nút vừa bấm.

### Thanh trên cùng: lối đi
Các lối đi chính (Xem bài, Bộ bài, Tiền trà, Nhật ký; `NavLinks`) là những tấm biển pixel nhỏ chứ không phải chữ trơn: nền đêm mờ 62%, viền 2 px khói sương, bóng đặc 3 px, hình đồ vật trong nhà bên trái chữ (cây nến, mặt sau lá bài, đồng tiền, cuốn sổ). Rê hoặc focus: viền vàng, chữ ngọn lửa, nhấc 2 px. Trang đang mở: viền vàng (aria-current). Cài đặt "Đồ họa" là chữ nhỏ mờ đứng sau các biển, không phải lối đi. Điện thoại: nút Menu là biển viền vàng, trong menu mỗi lối là một biển 44 px; trang phụ xếp bốn biển một hàng dưới tên trang, màn ≤360 px bỏ hình chỉ giữ chữ. Ở bàn trải bài thanh ngang chỉ còn tên nhà (và Nhật ký khi đã đăng nhập): ẩn "Bộ bài" để khách tập trung, ẩn "Gói" vì Nguyệt không chào gói giữa lúc giải bài, ẩn chữ "Đồ họa" cho gọn; trong Menu điện thoại "Đồ họa" vẫn còn, phòng khi máy chậm giữa buổi đọc.