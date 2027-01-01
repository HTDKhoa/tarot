# Trạng thái (v0.3, 2026-11-09)

Demo online (một file HTML, chạy trong trình duyệt): https://claude.ai/artifact/6oHkSpp9omN939qmisxhQu (bản v0.1, rất cũ so với code hiện tại).

Đánh giá tiếp quản và danh sách việc: `docs/ASSESSMENT.md`. Ảnh trước / sau: `docs/assessment/`. Các lượt critique của cảnh mặt bàn: `.impeccable/critique/` (lần gần nhất 27/40, trước năm lượt sửa ngày 2026-11-08). Kế hoạch đang mở: `docs/KE_HOACH_DANG_NHAP_VA_SO.md` (đăng nhập và sổ lật trang cũ), `docs/KE_HOACH_KIEU_TRAI.md` (các kiểu trải, đã làm).

## Đã có

**Nền tảng**
- Next.js 16 + TS + Tailwind 4; deploy Cloudflare Workers qua @opennextjs/cloudflare. Bundle đo lần cuối khoảng 1,8 MiB gzip (`wrangler deploy --dry-run`), chưa đo lại sau đợt 2026-11-08 (không thêm thư viện nào).
- Production thiếu biến Supabase thì đóng cửa và ghi log; muốn cố ý chạy demo thì đặt `DEMO_MODE=1`. Build không có `NEXT_PUBLIC_SUPABASE_URL` là bản demo (mở mọi cách trải, không đăng nhập), dùng để thử luồng.
- Font qua `next/font` (VT323, Be Vietnam Pro), không còn xô bố cục khi font tải.
- **Chịu đông khách (2026-12-27).** Đo trên trang thật trước khi sửa: mỗi lần mở trang chủ tốn 11 lượt Worker (trần miễn phí 100.000 lượt/ngày, tức khoảng 9.000 lần mở), mỗi trang dựng sẵn tốn 27–413 ms CPU (trần 10 ms). Nay 83 trang dựng sẵn, kể cả /goi, là tệp HTML tĩnh (`tools/static-pages.mjs`, wrangler tự chạy trước mỗi lần upload): miễn phí, không giới hạn lượt. Khách lạ mở trang, vào nhà, xem bộ bài: 0 lượt Worker. Lối sang trang khác dùng `PageLink` (thẻ `<a>`), **không dùng next/link** vì nó tải trước bằng yêu cầu phải chạy Worker. Trang mới mà gọi `cookies()` hay `force-dynamic` thì lại tốn lượt.
- **Tìm thấy trên Google (2027-01-01).** Mỗi trang dựng sẵn có tiêu đề, mô tả riêng và thẻ canonical về straycards.com (địa chỉ workers.dev vẫn mở được cả web); `sitemap.xml` do `tools/static-pages.mjs` viết, `public/robots.txt` trỏ tới. Nhật ký, Thanh toán và Tiền trà gắn noindex. Khung chia sẻ link và dữ liệu có cấu trúc ở `src/lib/seo.ts`. Google Search Console đã xác minh tên miền (2027-01-01).
- **Sang trang không còn giật (2026-12-27).** Trang cũ hòa sang trang mới 0,22 giây (`@view-transition` trong globals.css; Firefox và trình duyệt cũ đổi thẳng), thanh trên cùng đứng yên; mọi trang phụ giữ chỗ cho thanh cuộn nên menu không xô ngang 5–10 px. Bộ bài, Gói, Riêng tư, Điều khoản được trình duyệt dựng sẵn khi khách trỏ vào (`prerender` ở layout.tsx). Lá ở trang tra cứu không còn lật lúc mở trang.
- Khách đã ghi tên: phiên được kiểm chữ ký ngay tại Worker (`getClaims`), `/api/me` còn 2 truy vấn thay vì 5 lượt gọi Supabase. Lượt trải bài được ghi trước rồi mới gọi AI (`takeTurn`), gửi nhiều câu cùng lúc không vượt được hạn mức. Mỗi tài khoản tối đa 20 lượt gọi AI một phút (`src/lib/tooFast.ts`). Lời dặn AI được Claude giữ sẵn 5 phút (`cache_control`), lời đọc bài thử lại một lần khi Claude quá tải.
- **Nguyệt hỏi thăm khách quen (2026-12-27).** `POST /api/recall` gọi lúc khách đang đi vào nhà (khoảng 60% số lần, mỗi lần mở trang nhiều nhất một lần); Haiku trả một lượt cả câu hỏi thăm, hai câu khách đáp và lời Nguyệt đáp lại. Tới ghế mà chưa có thì chào như thường. Mốc đã nhắc nằm ở `user_memory.profile.nhac_toi`. Haiku được đưa sẵn thứ, ngày khách hỏi, ngày hôm nay và số ngày đã qua để hỏi đúng chặng (chưa tới ngày, vừa xong, đã lâu); lời nào nói sai mốc ("hôm qua" khi đã cả tháng) thì máy chủ bỏ. Mọi khách đã ghi tên đều có, không riêng gói trả phí. Chưa thử với Haiku thật, mới thử giọng bằng sub-agent.
- Trang dựng sẵn (/, /la-bai và 78 trang lá, điều khoản, riêng tư) đọc từ static assets của Worker (`staticAssetsIncrementalCache` trong `open-next.config.ts`, miễn phí, chỉ đọc) thay vì render lại mỗi request: TTFB trên workerd 0,48 s → 0,22 s. Trang Bộ bài tải tranh lá khi cuộn tới (`CardFace lazy`): lúc mở trang 231 KB ảnh thay vì 1 MB, tải xong trên 4G chậm 6,9 s → 3,0 s. Đo 2026-11-16.
- Cảnh 3D vẽ tối đa 60 khung/giây (30 ở mức đồ họa "nhẹ"), `FrameCap` trong `Experience.tsx` với Canvas `frameloop="never"`: trước đó vẽ theo tần số màn (120 khung trên màn 120 Hz). Điện thoại CPU chậm 4 lần, JS mỗi giây: bìa rừng 347 → 165 ms, trong nhà 353 → 257, dải bài 466 → 204, bàn đọc 478 → 223. Đo 2026-11-17.

**Cảnh và nhân vật**
- Cảnh HD-2D: bìa rừng parallax (sương, đom đóm, trăng) → đi tới cửa → trong nhà (ánh nến chập chờn, bloom, vignette). Nguyệt thở (ngực trước, đầu sau, cả khi đang nói), chớp mắt, nói; mắt và mặt dây chuyền đổi màu theo tag; Bấc chớp mắt, nghiêng đầu; tự hạ đồ họa khi FPS < 38. Không có WebGL thì hiện ảnh tĩnh (`public/assets/fallback/`).
- Đợt audit hình ảnh 2026-12-22 (`docs/visual/AUDIT_NGUYET_2026-12.md`): bàn có phối cảnh và sàn, lá đã trải nằm trên bàn ở cả hai góc, đầu ngón chỉ đúng lá đang đọc bằng tay gần nhất, tay vẽ lại phẳng, đèn trong nhà bớt đỏ, hơi trà, viền sáng theo nến.
- Từ 2026-12-23 cảnh trong nhà vẽ 2D trên khung phối cảnh dựng bằng Blender (`art/blender/canh/`): phòng, bàn, đồ vật chung một điểm tụ; Nguyệt và Bấc giữ nét vẽ đã duyệt; tay có 21 dáng (nghỉ, nhấc, treo, chạm) vẽ theo động tác soi trong Blender. Chưa có chủ dự án duyệt, chưa commit.
- Khách lạ vào thẳng phòng và xem được lá bài của ngày; bấm "Trải bài" thì Nguyệt mới mời ghi tên (bằng Google). Trước thềm chỉ còn dừng khi ghi tên không thành (từ 2026-12-27).
- Tên gọi: lần đầu vào nhà Nguyệt hỏi khách muốn được gọi là gì (`NameForm`), lưu ở `user_metadata.goi_la` của tài khoản (chế độ demo: localStorage); đổi bằng "Đổi tên gọi" ở menu.
- Pixel art ở `public/assets`, script vẽ lại ở `art/` (`python art/build_all.py`; cảnh trong nhà: `ve_phong.py`, `ve_vat.py`, `anh_tinh.py` ở `art/blender/canh/` và `art/nguyet_v2/vao_phong.py`; bộ cũ `art/nguyet_v2/build_web.py` chỉ còn dùng cho bìa rừng và chân dung, ảnh cũ ở `art/nguyet_v2/web_cu/`).

**Âm thanh**
- Tiếng đồ vật (chủ dự án chọn 2026-12-27): gió ngoài rừng, bước chân, cửa, châm nến, lửa trong phòng, xào bài, trải và gom, chọn lá, đặt lá, lật lá. Tự tổng hợp bằng `node art/am_thanh.mjs` (cần ffmpeg) ra `public/assets/tieng/` (791 KB) và `src/data/am_thanh.json`; web phát qua `src/lib/sound.ts`.
- Nhạc: đệm và sáo trúc, vòng 48 giây, ở bìa rừng và suốt lối vào; còn chưa tới nửa khi khách ngồi trò chuyện, tắt từ lúc xào bài. Nguyệt nói thì im: chủ dự án đã nghe mẫu rì rầm và thì thầm, thấy ghê nên bỏ.
- Tiếng bật sẵn nhưng chỉ tải và phát từ cú bấm đầu; nút "Tiếng: bật/tắt" ở thanh trên và Menu, web nhớ lựa chọn. Nguyệt luận thì nền giảm một nửa; hiện hỗ trợ khủng hoảng thì im hẳn tới khi khách ra về; tab ẩn thì nghỉ. Chưa thử trên Safari và loa điện thoại thật.

**Lá bài**
- 78 tranh lá vẽ tay (bộ `art/aseprite/new_cards/`, xuất bằng `python art/cards_clean.py publish-new`, xem `docs/CARD_ART.md`), cỡ 97×181, khung mực–vàng–kem; ảnh phóng sẵn ×4 rồi thu nhỏ mượt.
- Trang Bộ bài (`/la-bai`, `/la-bai/[slug]`): tra cứu tranh và nghĩa cả 78 lá, lá trên khăn của Nguyệt, nghĩa trên sổ của Bấc.

**Luồng đọc bài**
- Khách viết câu hỏi → Nguyệt đọc câu hỏi và gợi ý một cách trải kèm một câu vì sao (Claude Haiku 5.5, `chooseAI.ts`; không có khóa, lỗi hay quá 5 giây thì đoán theo từ khóa ở `choose.ts`, mỗi cách trải có câu lý do viết sẵn) → khách "Trải như vậy", "Chọn cách khác" (danh sách viết sẵn có mô tả, không gọi AI thêm) hoặc "Sửa câu hỏi"; Esc lùi một bước, chưa rút lá nên không mất lượt.
- Bảy cách trải (`spreads.ts`): Có hay không (1 lá, nghiêng về Có/Không), Quá khứ – Hiện tại – Hướng đi, Tình huống – Thử thách – Lời khuyên, Tình yêu ba lá, Tình yêu năm lá, Thập tự Celtic (10 lá), và một lá (lá của ngày).
- Cảnh cận xào bài chạy lúc máy chủ rút lá; có lá thì Nguyệt đặt luôn cả bộ xuống khăn trong cùng một cú máy, rồi dải 78 lá úp trải ra; khách tự chọn lá (chạm, kéo, hoặc ←/→ và Home/End). Chọn xong thì phần bài còn lại được gạt đi, tay Nguyệt cầm từng lá đặt thẳng xuống bàn (`Cinema.tsx`, `src/lib/placeCards.ts`, `src/lib/burst.ts`; tranh ở `art/aseprite/nguyet_shuffle/`, tay nền trong do `art/nguyet_v2/tay_dat.py` xuất). Ngón tay chạm tới thì lá mới lật (`armRig.touch`). Bước vào nhà: cửa mở, trong khung cửa là căn phòng thật lớn dần tới khi tràn màn, rồi cảnh 3D thay vào bên dưới (`src/lib/doorway.ts`; ảnh `qua_cua_*.webp` chụp từ cảnh thật, đổi tranh trong nhà thì chụp lại).
- Đọc bài trên mặt bàn: lá theo đúng hình trải; tay Nguyệt (vào từ mép trên, chín hướng vẽ sẵn, mỗi tay riêng) chỉ vào lá đang được nói, lá bị ống tay đè thì mờ tạm; ánh bàn đổi theo lá (ấm/lạnh); hàng "Lá n/N" ghi vị trí và tên lá; chạm lá đã lật để xem to. Lời đọc từng lá do Sonnet 5.6 viết theo đúng câu hỏi, qua bộ kiểm giọng `aiGuard.ts`, lỗi thì ghép câu từ dữ liệu (`reader.ts`). `/api/reading` trả hai đợt NDJSON: lá trước, lời đọc tới trong lúc khách chọn lá.
- Bốc thêm tối đa 3 lá làm rõ (Nguyệt chỉ mời khi có lý do); "Vậy tóm lại là sao?" → trang "Bài hôm nay" trong sổ (lời dặn, hình trải vẽ lại bằng tranh thật thu nhỏ, từ khóa) → nhìn các lá dưới nến một nhịp rồi ngẩng lên chào Nguyệt.
- Lời dẫn cho khách tới lần đầu (`Prologue.tsx`): ba câu kể chuyện "bộ bài đi lạc", bộ bài tản đi rồi một lá bay vào ngôi nhà; chỉ hiện một lần (khóa `nguyet_nghe_chuyen`), bỏ qua được.
- Ba dấu hiệu gợi trước những người xem bài khác (ý "bộ bài đi lạc"): khoảng một phần ba lượt mở trang có đèn rạp xiếc và đốm lửa xa sau nhà (`art/den_xa.py`, `ForestScene.tsx`); trên kệ phải có ba khung ảnh cỡ lá bài, hai khung trống (`art/blender/canh/khung_anh.py`; màn dọc không thấy kệ); rút được Mặt Trăng hay Kẻ Khờ thì đọc xong Nguyệt buột miệng một câu về lá ấy (`OLD_FRIENDS` trong `endAsk.ts`, không nói khi hỏi chuyện pháp lý hay tiền bạc).
- Sổ của Bấc: điện thoại gập ở góc bàn (mép sổ luôn ghi câu hỏi), desktop ghim bên phải; ghi lời theo nhịp chữ chạy, ba giọng (tả tranh, nghĩa lá, "Nguyệt nói riêng").
- Hai góc máy (mặt Nguyệt / mặt bàn), đổi bằng ô chân dung, nút, vuốt, bánh xe hay ↑/↓.
- Lá bài của ngày cố định theo người/ngày.

- Lời tới dần (NDJSON, `src/lib/ndjson.ts`): Claude viết xong lá nào máy chủ gửi lá ấy, lời đáp, lá làm rõ và lời gom thì gửi từng câu; khách bắt đầu nghe trong lúc phần sau còn đang viết. Đường đứt giữa chừng thì đọc hết phần đã có rồi mới báo.
- Ô gõ chữ (`TypeBox.tsx`): không ghi ngược giá trị, tắt tự sửa chính tả, không `maxLength`, và cảnh 3D vẽ 5 khung/giây lúc đang gõ trên máy cảm ứng, để bàn phím Telex/VNI ghép dấu không bị loạn.

**Giọng và an toàn**
- Giọng Nguyệt theo `docs/PERSONA.md`; dữ liệu lá giữ giọng trung tính, `reader.ts` đổi "người hỏi" thành "cậu".
- Prompt đọc bài, đối đáp và lời gom sửa qua ba vòng thử (2026-12-22, `docs/assessment/doi-dap/vong3/`): trả lời thẳng câu khách hỏi ngay sau lá cuối, không nhắc lại điều khách vừa bác, lời gom và lá làm rõ được đọc lại những gì khách đã nói trong buổi (`src/lib/tarot/talk.ts`).
- Prompt viết lại theo mục tiêu thay vì công thức (2026-12-22, sau khi chủ dự án chơi thử): lời dài và đủ ý hơn (3 lá: 90–130 chữ lá chính; lời đáp 60–110 chữ), nối câu như văn nói, không câu nào quá 30 chữ. Chấm mù với lời cũ trên ba buổi (một giám khảo máy): bản mới được chọn cả ba, điểm trừ là dài. Khách bác thì Nguyệt nhận là đoán lệch.
- An toàn: lọc từ khóa (`src/lib/safety.ts`); khủng hoảng thì khóa trải bài tới hết phiên, chặn ngay ở trình duyệt (cùng hàm với máy chủ), thẻ hỗ trợ có "Ngồi thêm một lúc" và "Ra về".
- Form câu hỏi nói rõ câu hỏi được lưu hay không (ghi vào nhật ký khi đã ghi tên, không lưu khi chưa), kèm liên kết sang trang Riêng tư.

**Chịu lỗi và cỡ màn** (đợt 2026-11-08/09)
- Bấm "Trải như vậy" hai lần chỉ rút một lần; chờ máy chủ có giới hạn (25s gợi ý, 30s đợt lá, 90s mỗi phần lời đọc, 35s mỗi phần lời đáp); lá đã rút mà lời đọc không tới thì khách có sổ được mời "Mở nhật ký" tới đúng phiên thay vì hỏi lại; kéo dải bài bị ngắt thì dừng.
- Đo bằng Chromium chạy nền ở 320×640, 375×667, 390×844, 667×375, 844×390, 768×1024, 1024×768, 1440×810, 1920×1080, 2560×1440: không tràn ngang, không lá nào nằm dưới hộp thoại hay mép sổ. Điện thoại xoay ngang: bàn bên trái, hộp thoại cột phải. Màn ≥1800×1000: chữ, lá và hộp thoại lớn theo màn. Chữ phóng 200%: nút của hộp thoại vẫn trong màn.

**Trợ năng** (audit 2026-11-08, 15/20, đã sửa cả 7 lỗi tìm được)
- `lang="vi"`, landmark và thứ bậc tiêu đề đúng; `aria-live` đọc trọn từng câu thoại; nét đứt vàng cho mọi focus; vùng chạm 44px trên cảm ứng (và cho chữ thương hiệu, "Sang lá kế" ở mọi loại con trỏ); lớp xem to lá giữ focus bên trong; tên lá tiếng Anh mang `lang="en"`; giảm chuyển động có nhánh riêng cho chữ chạy, máy lia, sương, lá bay, tay chỉ.
- Bộ dò `impeccable detect` trên `src/components` và `src/app`: không còn lưu ý nào (màu ánh sáng đã thành token trong DESIGN.md).

**Dữ liệu và thanh toán**
- Supabase: schema + RLS (migrations 0001–0005), Google OAuth, nhật ký (danh sách, chi tiết, ghi chú, "đã xảy ra chưa", xóa phiên, xóa toàn bộ dữ liệu), sổ tiền ở `wallets` và `wallet_entries`, lượt thử ở `trials`; lượt của gói cũ vẫn đếm ở `reading_usage`. Khách không ghi được lá bài / lời thoại; mọi ghi phía server dùng secret key và kiểm lỗi.
- Mời bạn (2027-01-01): nút "Mời bạn" trên thanh và bảng `InviteSlip.tsx`, link `/?moi=<mã>`. `0006_invite.sql` giữ mọi luật: chỉ tính tài khoản mới tạo trong một ngày, chưa trải bài, chưa gửi tiền; người rủ được lượt khi bạn trải xong bài đầu; nhiều nhất 3; lượt tặng và lượt thử chung mức 100 USD mỗi tháng. Lượt tặng dùng trước tiền trà. Không chặn được người có sẵn nhiều tài khoản Google trên nhiều máy, chỉ giới hạn bằng trần 3 lượt và mức tháng. **Phải chạy `0006_invite.sql` trên Supabase trước khi deploy.**
- payOS: khách quét mã ngay trên trang Tiền trà, không sang trang payOS (`TeaSlip.tsx`; mã vẽ tại trình duyệt bằng `src/lib/qr.ts` từ chuỗi payOS trả về; bảng hỏi tiền về mỗi 3 giây trong khoảng 10 phút). Webhook kiểm chữ ký, cộng số dư bằng hàm SQL `wallet_topup` trong một transaction (đơn gói cũ vẫn qua `activate_payment`), lỗi thì trả 500 để payOS gửi lại.
- Trang: /goi, /nhat-ky, /nhat-ky/[id], /thanh-toan, /la-bai, /dieu-khoan, /rieng-tu (bản nháp).

## Còn thiếu / biết là chưa tốt
- **Nạp tiền, trừ dần (2026-12-27) chưa chạy thật.** Đã thử hàm SQL trên PGlite và cả buổi xem với AI giả; `0005_wallet.sql` đã chạy trên Supabase thật; chưa nạp tiền thật, chưa so số bị trừ với hóa đơn Claude. Chạy file SQL xong phải deploy ngay: mã cũ không tạo được phiên đọc nữa. Tiền đã nạp không hoàn lại, số dư không hết hạn; chưa tra quy định về tiền nạp trước.
- **Đặt bài (2026-12-28)**: Nguyệt vuốt các lá đã chọn về một xấp ở chỗ khăn trống rồi mới đặt từng lá (`placeCards.ts`), nên không lá nào nằm xuống đè lên lá đang chờ. Đo ở 3, 5, 10 lá trên 1440×810 và 390×844.
- **Nhìn lên, nhìn xuống (2026-12-29)**: lá trên khăn 3D vẽ y như lá DOM (khung, dải tên, bóng, ánh nến) và dải 78 lá cũng có bản trên khăn, nên lúc máy lia không còn lá đôi. `tableRig` dời và co giãn lớp DOM theo khăn; dấu đang lia là thuộc tính `data-moving`, không phải lớp (React ghi lại className khi khách đổi ý giữa chừng, sổ từng đứng nguyên trên màn vì thế). Nét vẽ lá được làm nóng ở bìa rừng (`rehearseCards`). Sửa kiểu lá trong `globals.css` thì sửa cả `TablePlane.tsx`.
- **Tay đặt bài và phím mũi tên (2026-12-29):** tay áo của bàn tay đặt bài vẽ lại bằng `art/nguyet_v2/tay_ao.py` (cửa tay loe xếp ly, khuỷu gập nhẹ, bắp tay chìm vào tối), thay đoạn kéo thẳng các sọc vải; bàn tay giữ nguyên nét cũ. Tay không còn chớp ở góc màn lúc rút thêm lá. Lúc chọn bài, ←/→ và Home/End chạy cả khi khách đã bấm ra ngoài dải hay vừa ngẩng lên rồi nhìn xuống. Trước và sau: `docs/visual/tay_ao/truoc-sau.png`.
- **Gộp lời dặn (2026-12-28)**: bốn việc của Nguyệt dùng chung `SYSTEM` và khuôn `replySchema` trong `readAI.ts`, để Claude chỉ tính tiền đọc lời dặn một lần mỗi buổi. Mới thử bằng tác tử đóng vai Sonnet (14 ca, đúng việc cả 14). Đã chạy bằng API thật trên web ngày 2026-12-28 (một buổi, hai lần hỏi thêm): lần đầu ghi 24.286 token vào bộ nhớ đệm, ba lần sau đều đọc lại đủ và không ghi thêm.
- **Chưa thử trên máy thật**: mọi kiểm tra đợt này chạy trên Chromium (giả lập cỡ màn và cảm ứng). Chưa thử iPhone Safari, Android thật, vuốt cảm ứng thật trên dải bài, bàn phím ảo lúc gõ câu hỏi; hiệu năng mobile chưa đo trên máy thật.
- **Luồng đăng nhập thật** (Supabase + Google) chưa được kiểm lại sau đợt này: nút "Mở nhật ký" khi lời đọc không tới, trừ tiền, lượt thử. Kế hoạch sổ lật về trang cũ (`KE_HOACH_DANG_NHAP_VA_SO.md`, giai đoạn 2–4) chưa làm.
- **Số đường dây hỗ trợ tâm lý VN chưa xác minh** (`SUPPORT_LINES` trong `src/lib/safety.ts` đang rỗng). Cần chủ dự án gọi thử và kiểm giờ hoạt động.
- **Lời Nguyệt chuyển sang Claude Sonnet 5.6** (chủ dự án chọn 2026-12-22; gợi ý cách trải vẫn Haiku 5.5). Ước tính 2.500–5.400đ một buổi tùy số lần khách hỏi và phần mẫu suy nghĩ, nên đã thôi bán gói tháng/năm. Đã chạy bằng API thật trên bản xem trước ở Cloudflare (2026-12-22, mỗi loại một lần): bài 3 lá nghe lá đầu sau 10,5 giây, viết xong sau 18 giây; lời đáp bắt đầu sau 6,4 giây; Thập tự Celtic nghe lá đầu sau 19,6 giây, viết xong sau 40 giây. Đã lên production cùng ngày; chưa thử trọn một buổi bằng tài khoản đăng nhập thật.
- **Lời luận chỉnh lại ngày 2026-12-27** (câu đầy đặn hơn, bám nghĩa lá chặt hơn; phần tả tranh của khoảng 40 lá sửa cho khớp tranh trên web): mới thử bằng tác tử đóng vai Sonnet, 8 câu hỏi, chấm mù hai lượt so với bản cũ. Chưa chạy bằng API thật. Prompt dài hơn khoảng 23%.
- **CPU trên Cloudflare miễn phí** (trần khoảng 10 ms mỗi yêu cầu): gửi lời dần làm một lượt đọc 3 lá tốn khoảng 6 ms CPU thay vì 3 ms (đo trên Node với SDK thật và stream giả, 2026-12-22). Trên Workers thật, một bài 3 lá, một lời đáp và một Thập tự Celtic đều chạy trọn, chưa gặp lỗi 1102; chưa đo số ms thật và chưa thử nhiều khách cùng lúc.
- **Lỗi Telex loạn chữ trên điện thoại**: đã bỏ các nguyên nhân đã biết nhưng chưa tái hiện được lỗi trên Chromium, cần chủ dự án thử lại trên máy thật.
- **Bộ lọc nhạy cảm bắt sai** (`SENSITIVE_PATTERNS` trong `src/lib/safety.ts`): "nợ" không bị bắt là chuyện tiền; "điều kiện", "sự kiện" lại bị bắt nhầm thành pháp lý. Chưa sửa, chờ chủ dự án quyết.
- Chưa có test tự động trong repo. Các script Playwright dùng trong đợt này (chạy luồng đọc bài, đo bố cục nhiều cỡ màn, giả lỗi mạng) chỉ nằm ở máy làm việc, chưa đưa vào repo.
- Góc mặt Nguyệt khi điện thoại xoay ngang giữ bố cục dọc: form câu hỏi và danh sách cách trải che gần hết người Nguyệt (vẫn dùng được). Danh sách sáu cách trải trên điện thoại dọc cũng che phần lớn mặt nàng lúc đang chọn.
- Tay chỉ hiện chậm khoảng 2–3 giây sau khi bàn xuất hiện (chờ máy quay lia tới mặt bàn).
- Thập tự Celtic trên màn thấp và khi xoay ngang: lá chỉ còn khoảng 37px, mép sổ chỉ còn bìa (câu hỏi không hiện thường trực trên bàn); chạm lá để xem to là đường xem tranh chính.
- Sổ ghim trên màn lớn vẫn rộng tối đa 360px (cùng công thức với độ lệch camera trong `HomeClient.tsx`).
- Lời dặn khi không có AI lấy từ lá cuối của hình trải chính; khi có AI vẫn do AI viết, chưa kiểm lại xem có tổng hợp đủ các lá chính không.
- `npm run build:demo`: bước Vite cần cài lại `node_modules` trên Windows (thiếu `@rolldown/binding-win32-x64-msvc`).
- Trang Gói/Nhật ký/Điều khoản dùng layout đơn giản, chưa được chăm chút như cảnh chính.
- Chưa có tổng kết tháng, bộ nhớ dài hạn, "quên chuyện này", cài đặt xưng hô.
- Điều khoản/quyền riêng tư chưa ai rành luật rà soát (đã bỏ dòng "Bản nháp" trên trang ngày 2027-01-01). Chưa có chỗ liên hệ cho khách trên web.
- Bộ lọc khủng hoảng (`CRISIS_PATTERNS`) chỉ bắt theo cách nói đã liệt kê, chưa có AI soát lớp hai.
- Mở web trong app Facebook, Instagram, Threads, Zalo, TikTok: nút "Ghi tên" sang thẳng trang Google rồi quay về, ngay trong app (chủ dự án chọn 2027-01-01, không đẩy khách ra trình duyệt). Giả lập thì Google hiện ô đăng nhập; chưa thử đăng nhập trọn vẹn trên máy thật.
