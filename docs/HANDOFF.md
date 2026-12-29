# Bàn giao: Ngôi Nhà Trong Rừng (2026-11-28)

Tài liệu cho team tiếp quản hai mảng: **(A) tối ưu toàn bộ mã nguồn** (hiệu năng, độ tin cậy, cấu trúc mã, giọng Nguyệt do AI viết) và **(B) vẽ lại pixel art cho Nguyệt**.
Phần này ghi những gì *chưa* có trong các tài liệu khác, cộng đường dẫn tới chúng. Bản bàn giao cũ (`HANDOFF_PROMPT.md`) là hướng dẫn tiếp quản lần đầu, v0.1, nay đã cũ.

## 0. Đọc trước

| Tài liệu | Nội dung |
|---|---|
| `CLAUDE.md` (gốc repo) | Lệnh, kiến trúc, **7 bất biến không được đổi nếu chưa hỏi chủ dự án**, cách kiểm tra giao diện. Đọc kỹ nhất. |
| `AGENTS.md` | Next.js 16 khác dữ liệu huấn luyện: đọc `node_modules/next/dist/docs/` khi không chắc API. |
| `docs/STATUS.md` | Đã có / còn thiếu, bản v0.3 (cập nhật tới 2026-11-09, cộng các mục mới ở mục 1 dưới đây). |
| `docs/PLAN.md`, `PRODUCT.md` | Quyết định sản phẩm, người dùng, định vị. |
| `docs/PERSONA.md` | Giọng và ranh giới của Nguyệt, câu cửa miệng, lá nàng thân và lá nàng ngại. |
| `DESIGN.md` | Hệ thiết kế đầy đủ: màu, chữ, bố cục, từng thành phần (hộp thoại, lá, dải bài, tay Nguyệt, ô chân dung, sổ của Bấc, nhật ký…). Sửa giao diện thì cập nhật nó. |
| `docs/CARD_ART.md` | Quy trình vẽ 78 lá (không phải Nguyệt, nhưng cùng bảng màu và quy tắc đặt pixel). |
| `docs/assessment/` | Ảnh trước/sau, các lượt critique, phân tích giọng (`ai-doc-mu/`). |

Quy ước làm việc (chủ dự án đã chốt):
- Trả lời và viết comment, chuỗi giao diện bằng tiếng Việt có dấu.
- Mỗi thay đổi kết thúc bằng `npm run typecheck`, `npm run lint` và `npm run build` cùng xanh. Đụng giao diện thì chụp desktop 1440×810 và mobile 390×844, tự mở ảnh ra xem.
- Commit nhỏ, thông điệp tiếng Việt.
- Không thêm dịch vụ trả phí. Không đưa khóa bí mật vào code.

## 1. Trạng thái hiện tại

- **Production**: https://nguyet-tarot.khoahtd-dev.workers.dev (Cloudflare Workers free, gói gzip khoảng 1,95 MiB / giới hạn 3 MiB).
- **Commit mới nhất**: `d7d581d`. Những việc sau `STATUS.md` v0.3, đều đã deploy:
  - `af76d12`: ghi tên bằng nút Google ngay trên trang (Google Identity Services + `signInWithIdToken`), không chuyển sang supabase.co; thư viện Google không tải được thì quay về nút chuyển trang cũ.
  - `117987d`: trang dựng sẵn (`/`, `/la-bai`, 78 trang lá, điều khoản, riêng tư) đọc từ static assets của Worker (`staticAssetsIncrementalCache` trong `open-next.config.ts`); trang Bộ bài tải tranh khi cuộn tới.
  - `cf5e6cc`: nhật ký thành trang sổ của Bấc (mục lục trên giấy; mỗi đêm là khăn bày lại hình trải cạnh trang sổ, lề sổ để khách ghi thêm).
  - `d7d581d`: cảnh 3D vẽ tối đa 60 khung/giây, 30 ở mức đồ họa "nhẹ".
- **Chưa commit, đang chờ chủ dự án duyệt**: các tệp thử giọng Nguyệt trong `docs/assessment/ai-doc-mu/` và `tools/prompt-lab/` (xem mục 4.1).
- **Production từ 2026-12-22 chạy commit `6fcb6d1`** (nhánh `claude/friendly-goodall-4v9g3p`, chưa gộp vào `main`): lời Nguyệt do Claude Sonnet 5.6 viết, tới dần từng phần. Deploy lại từ `main` khi chưa gộp là quay về bản cũ.
  - Bản này tải lên từ phiên cloud, nơi không gửi được tệp tĩnh mới lên Cloudflare, nên 98 tệp mới (JS, CSS, trang dựng sẵn) nằm ngay trong Worker (gzip 2,90 MiB / 3 MiB, gần hết chỗ; đóng gói thường chỉ 2,04 MiB). Lần `npm run deploy` kế tiếp từ máy làm việc sẽ trở lại cách thường.
  - Hai phút đầu sau khi đổi bản, vài máy chủ Cloudflare còn chạy bản cũ nên tệp mã mới có lúc trả 404 và trang có thể không mở được; tải lại là hết. Nên deploy lúc vắng khách.
  - `ANTHROPIC_API_KEY` trên Cloudflare đang là biến thường, `npm run deploy` sẽ xóa biến thường: đổi nó sang Secret trước khi deploy lại. Chưa có khóa `PAYOS_*` nào trên Cloudflare.

## 2. Chạy, kiểm tra, deploy

### Lệnh
| Việc | Lệnh |
|---|---|
| Dev | `npm run dev` (không có `.env.local` thì chạy chế độ demo) |
| Kiểm | `npm run typecheck` · `npm run lint` · `npm run build` |
| Bản demo (gói năm, không đăng nhập) | `NEXT_PUBLIC_SUPABASE_URL= npm run build` rồi `next start` với `DEMO_MODE=1` |
| Chạy trên workerd như Cloudflare | `npm run preview` (cổng 8787) |
| Deploy | `npm run deploy` |
| Vẽ lại pixel art | `python art/build_all.py` (ghi vào `public/assets/`, cộng `art/preview.png`) |
| Bản demo một file HTML | `npm run build:demo` (trên Windows bước Vite cần cài lại `node_modules`, thiếu `@rolldown/binding-win32-x64-msvc`) |

### Biến môi trường (`.env.example`)
`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `ANTHROPIC_API_KEY`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
- Biến `NEXT_PUBLIC_*` được **nướng vào lúc build** từ `.env.local` của máy chạy `npm run deploy`. Biến bí mật đặt bằng `wrangler secret`, khi chạy local thì để trong `.dev.vars`.
- Production thiếu Supabase thì đóng cửa và ghi log (`src/lib/config.ts`); muốn cố ý chạy demo thì đặt `DEMO_MODE=1`.
- Đăng nhập Google: OAuth client phải có địa chỉ trang trong **Authorized JavaScript origins** (đang có workers.dev và `http://localhost:3000`; chạy thử ở localhost thì phải thêm cả `http://localhost` không cổng). Supabase → URL Configuration: Site URL là địa chỉ workers.dev, Redirect URLs có `/auth/callback**` cho cả hai nơi (dùng cho nút dự phòng).

### Kiểm giao diện
- Cảnh 3D cần WebGL. Chromium headless của Playwright (`%LOCALAPPDATA%/ms-playwright/chromium-*/chrome-win64/chrome.exe`) chạy với `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. SwiftShader chậm nên game tự hạ đồ họa xuống "nhẹ"; số liệu hiệu năng đo bằng nó chỉ dùng để so trước/sau, không phải số của máy thật.
- Khung trình duyệt trong app Claude khi bị ẩn sẽ dừng rAF và hoạt ảnh. Đo luồng, chụp ảnh thì dùng Playwright headless.
- `next start` sau khi build đôi khi treo ở bước khởi động: dừng rồi chạy lại, đợi `curl` trả 200.
- `.claude/launch.json` ở máy làm việc (chưa commit) có sẵn các cấu hình: `tarot-demo` (3020), `tarot-demo-noai` (3021, không gọi AI), `tarot-live` (3000, Supabase thật), `tarot-cf` (8787, workerd), `tarot-dev` (3030).
- **Các script Playwright của các đợt trước không còn** (nằm ở thư mục tạm của máy làm việc, đã bị dọn): đi hết luồng đọc bài, đo bố cục nhiều cỡ màn, giả lỗi mạng, đo hiệu năng theo từng giai đoạn cảnh. Repo chưa có test tự động nào. Việc đầu tiên nên làm ở mảng A (mục 4.3).

## 3. Bản đồ mã nguồn

```
src/app/                     App Router
  page.tsx                   trang chủ = HomeClient (dựng sẵn, đọc từ cache tĩnh)
  api/reading/               route.ts (gợi ý kiểu trải + rút lá + lời đọc, NDJSON hai đợt), clarify/, finish/
  api/daily, api/me, api/payments/{create,webhook,status}
  auth/                      callback Google (đường dự phòng), đăng xuất
  la-bai/, nhat-ky/, goi/, thanh-toan/, dieu-khoan/, rieng-tu/
  globals.css                ~3.100 dòng, toàn bộ CSS (Tailwind 4 chỉ dùng phần nhỏ)
src/components/scene/        three.js qua R3F: Experience (FrameCap, hiệu ứng, FpsProbe), SceneCanvas (thay <Canvas> của R3F,
                             thẻ three mới phải thêm vào danh sách ở đây), ForestScene,
                             InteriorScene (Nguyệt, Bấc, nến, phòng, bàn), CameraRig (hai góc máy, ELBOWS), pixel.tsx (PixelSprite)
src/components/ui/           HomeClient (~1.150 dòng: toàn bộ luồng trong nhà), Dialogue, TableView, TarotCard, Notebook (sổ trên bàn),
                             Arm (tay chỉ), Mist (sương rút lá), Portrait (ô chân dung), GoogleSignIn, TopBar, NavLinks, DeckIndex…
src/components/journal/      JournalIndex, JournalEntry, NoteEditor (trang nhật ký)
src/lib/tarot/               draw.ts (rút bài crypto, chỉ server), reader.ts (ghép câu khi không có AI), readAI.ts (prompt + gọi Haiku),
                             chooseAI.ts / choose.ts (gợi ý kiểu trải), aiGuard.ts (kiểm giọng), spreads, mood, emotion, yesNo, cards, types
src/lib/                     readings.ts (hạn mức, lưu lời), journal.ts (dựng lại trang nhật ký), safety.ts (khủng hoảng, nhạy cảm),
                             plans.ts (giá, hạn mức), payos.ts, claude.ts (NGUYET_MODEL), config.ts, armRig.ts, armSprites.ts,
                             cardFlight.ts, store.ts (sceneStore), assets.ts, storage.ts
supabase/migrations/         0001–0004 (RLS bật mọi bảng; khách không ghi được messages / reading_cards)
art/                         Python + Pillow vẽ mọi asset (xem mục 5); art/aseprite/ là bản Aseprite của lá bài
tools/prompt-lab/            công cụ thử prompt không gọi API (mục 4.1)
demo/                        bản demo một file HTML (Vite)
```

Các điểm dễ vỡ:
- **Bất biến 1** (rút bài chỉ ở server): tên lá trong lời đọc lấy từ kết quả rút; `aiGuard.ts` chặn mọi tên lá chưa rút.
- `HomeClient.tsx` giữ toàn bộ máy trạng thái của luồng trong nhà. Đổi thứ tự bước thì kiểm cả lối lùi (Esc, "Sửa câu hỏi"), các mốc chờ (25s / 30s / 90s) và lỗi giữa phiên.
- `readAI.ts`: lời AI đi qua `polish` (bỏ đuôi hỏi, "Hmm" thừa, "anh ấy/cô ấy" khi khách chưa nói), `limitQuestions` (cả phiên một câu hỏi), `dropLeadingName`, rồi `aiGuard`; sai một câu thì cả phần quay về `reader.ts`.
- `src/lib/journal.ts`: bảng `messages` không lưu lá nào đang được nói, nên trang nhật ký chia lời theo câu lật lá ("Vị trí: Tên lá (Tên Anh)…"). Ý riêng AI viết cho lá ngược hiện như lời thường. Muốn chính xác thì thêm cột vào `messages` bằng một migration mới.
- Asset và localStorage luôn đi qua `assetUrl()` và `storageGet/storageSet`, vì bản demo một file phụ thuộc vào chúng.
- Thư mục `scene/` tắt hai luật React Compiler (`immutability`, `purity`), vì mutate trong `useFrame` là cách dùng chuẩn của R3F.
- Không dùng `middleware.ts` hay `proxy.ts` (OpenNext Cloudflare chưa hỗ trợ proxy Node). Không dùng `filter` trên phần tử có transform 3D.

## 4. Mảng A: tối ưu

### 4.1 Giọng Nguyệt do AI viết (đang dở, ưu tiên cao)
Hồ sơ đầy đủ: `docs/assessment/ai-doc-mu/giong-nguyet-s3.md` (nguyên nhân, thay đổi prompt, bảng đếm, ví dụ trước/sau, điểm, phần s4 ở cuối).

Diễn biến 2026-11-26 tới 2026-11-28:
1. **Ba vòng chỉnh Haiku theo prompt hiện tại**, với Sonnet làm chuẩn: Haiku lên được 7,8/7,2 (tự nhiên/chính xác), Sonnet 8,8/8,8. Bản tốt nhất: `haiku-prompt-tot-nhat.txt`. Chủ dự án chấm mù hai bản (`doc-mu-5.md`) thì thấy **ngang nhau và đều chưa có chất Nguyệt**.
2. **Nguyên nhân**: khuôn bốn bước mỗi lá (tranh → nghĩa → áp vào → "Lá khuyên cậu…") cộng hàng chục giới hạn giọng; Sonnet bị bó cùng khuôn nên làm chuẩn cũng không giúp được.
3. **Nới khuôn, thử trên Sonnet**: s2 (`sonnet-noi-khuon.md`) có cá tính nhưng văn gọt, chép ghi chú của Nguyệt, đoán tâm lý khách, câu hỏi kiểu trị liệu. Chủ dự án viết bản phân tích 8 vấn đề, kèm hướng: *khách nhớ Nguyệt vì những điều nàng nhìn ra và cách nàng nhìn nhận chúng, không phải vì câu văn đẹp*.
4. **s3, rồi s4** sửa theo bản phân tích. s4 (`sonnet-prompt-s4.txt`, đọc thử 8 ca ở `sonnet-s4.md`) là **ứng viên làm chuẩn giọng, chủ dự án chưa duyệt**.

Việc tiếp theo, theo thứ tự:
1. Chủ dự án đọc `sonnet-s4.md` và duyệt (hoặc sửa) để khóa làm chuẩn.
2. Chuyển s4 sang Haiku: chạy 8 ca bằng `tools/prompt-lab`, so với bản Sonnet s4, sửa từng vòng.
   - Haiku cần nhiều giàn giáo hơn Sonnet. Các ô nghĩ trước `chi_tiet` / `nghia` / `ap_vao` giúp nó đúng nghĩa lá.
   - Các luật v3 ở `haiku-prompt-tot-nhat.txt` (nói nghĩa lá trước như chuyện người ta nói chung; vị trí không phải nghĩa lá; giữ đúng màu lá sáng hay nặng) nhiều khả năng phải đưa lại vào cho Haiku.
3. Nếu Haiku không tới được giọng s4, đưa chủ dự án quyết chi phí: lời đọc dùng Sonnet, hay Haiku cho lá phụ và Sonnet cho lá chính. Bộ nhớ dự án ghi chủ dự án muốn giữ Haiku cho lời đọc.
4. Đưa prompt mới vào `readAI.ts`. `CLARIFY_SYSTEM` (lá làm rõ) và `CLOSING_SYSTEM` (lời gom) dùng chung `VOICE` + `CARD_CRAFT` cũ nên phải đổi theo. Kiểm `polish` (s4 có viết "hmm" thường giữa câu), giới hạn độ dài (`allClean` 900 ký tự mỗi lá; s4 cho tới 120 chữ), và thử vài lượt gọi API thật trước khi deploy.
5. Quyết định đang chờ: với câu hỏi có thẻ nhạy cảm tiền bạc, có cho Nguyệt gợi ý việc thực tế (xem lại chi phí cố định) không. Prompt hiện chỉ cho đọc cảm xúc; nới ra là đổi bất biến 2, phải hỏi chủ dự án.

Lưu ý đã học (cũng có trong bộ nhớ dự án):
- Mẫu nhỏ chép nguyên mọi cụm được trích trong prompt, kể cả cụm cấm: viết luật bằng mô tả.
- Ví dụ phải khác chuyện và khác lá với ca thử.
- Mỗi lần sửa một khuôn thì đếm lại bằng `patterns.py`, vì sửa khuôn này rất dễ đẻ ra khuôn khác.

### 4.2 Hiệu năng
Đã đo và sửa (2026-11-16, 2026-11-17):
- Trang chủ 806 KB, LCP 1,6s (tiêu đề chữ), CLS ≈ 0.
- Cache tĩnh: TTFB trên workerd từ 0,48s xuống 0,22s.
- Bộ bài lazy: lúc mở 238 KB ảnh thay vì 1 MB.
- Giới hạn khung hình: điện thoại CPU chậm 4 lần, JS mỗi giây giảm khoảng một nửa.

Đã đo và sửa (2026-12-22; Chromium giả lập 4G chậm + CPU chậm 4 lần, trung vị ba lần):
- Lần đầu vào: màn chờ lui sau 4,4s thay vì 5,1s. `SceneCanvas` chỉ đăng ký các lớp three cảnh dùng (mã cảnh 3D 272 → 223 KB nén),
  `ScenePreload` gọi mã đó ngay từ HTML, các trang khác chỉ tải trước sau khi cảnh hiện.
- Khách quay lại (runtime Cloudflare local): 35 → 2 tệp phải hỏi máy chủ, 1,9s → 1,5s. `headers()` trong `next.config.ts` không áp cho
  static assets của Worker, nên production trước đó chưa từng giữ ảnh và font; nay theo `public/_headers`.
- Trang phụ không còn tải lây 132 KB ảnh rừng (trang một lá 438 → 306 KB); `/la-bai` không gọi sẵn từng trang lá nữa.

Đã đo và sửa (2026-12-30, cùng cách giả lập): màn chờ giờ lui khi ảnh tĩnh của bìa rừng bấm được, không đợi cảnh 3D, nên
`ScenePreload` chỉ xin tranh (và three.js theo `dynamic`) sau khi trang đã bấm được. Màn chờ trên máy: 3,5s → 2,6s, cảnh 3D
muộn thêm khoảng 0,3s phía sau ảnh tĩnh. `page.tsx` không còn đọc bảng chunk nội bộ của Next.

Còn lại:
- **Chưa đo trên máy thật** (iPhone Safari, Android tầm trung, màn 120 Hz): đây là chỗ trống lớn nhất.
- Hai tác vụ dài khoảng 550 ms lúc dựng cảnh (đánh giá chunk three.js khoảng 220 KB và biên dịch shader). Đo trên máy thật trước khi sửa.
- Ở bìa rừng, `InteriorScene` được dựng sẵn nhưng ẩn để tải trước ảnh; `useFrame` của nó vẫn chạy mỗi khung.
- Thời gian chờ server trên production dao động 0,2–1,8s, phần lớn do đường mạng (một tệp tĩnh cũng dao động như vậy).

### 4.3 Độ tin cậy và test
- Đưa bộ Playwright vào repo (thư mục riêng có `package.json` riêng, không vào gói Worker), gồm:
  - luồng đầy đủ bìa rừng → cửa → câu hỏi → chọn kiểu trải → chọn lá → đọc → lá làm rõ → gom lại → chào;
  - đo chồng lấn bố cục ở nhiều cỡ màn;
  - giả lỗi mạng ở từng bước.
- Unit test cho phần thuần: `draw.ts`, `reader.ts` (`addressCau`), `journal.ts` (`buildJournal`), `aiGuard.ts`, `polish` / `limitQuestions` trong `readAI.ts`.
- Kiểm lại luồng đăng nhập thật sau khi đổi sang nút Google trên trang: hạn mức, Thập tự Celtic bị khóa với gói miễn phí, nút "Mở nhật ký" khi lời đọc không tới.

### 4.4 Cấu trúc mã
- `HomeClient.tsx` (~1.150 dòng) và `globals.css` (~3.100 dòng) là hai chỗ khó sửa nhất; tách theo từng bước của luồng hoặc từng bề mặt (bàn, sổ, trang phụ). Không đổi hành vi, chụp lại trước/sau.
- Các mục còn thiếu khác ở `docs/STATUS.md` → "Còn thiếu / biết là chưa tốt", gồm cả hai việc **phải** làm trước khi thu tiền:
  - `SUPPORT_LINES` trong `src/lib/safety.ts` đang rỗng; chủ dự án phải gọi thử và xác minh số đường dây hỗ trợ;
  - Điều khoản và Quyền riêng tư vẫn là bản nháp, cần rà soát pháp lý.

## 5. Mảng B: vẽ pixel art cho Nguyệt

### 5.1 Hiện trạng
Nguyệt và Bấc **không vẽ tay trong Aseprite**: chúng được dựng bằng code Python từng pixel trong `art/characters.py`, dùng bảng màu chung `art/common.py` (khoảng 43 màu, viền mực `#160c1c`, đổ bóng dither Bayer 4×4).
- Nguyệt là sprite **160×176**, hai lớp:
  - lớp dưới cố định (`keeper_lower`: áo, ống tay loe như chuông, hai bàn tay úp trên mép bàn);
  - lớp trên (`keeper_upper`: mũ trùm, áo choàng vai, mặt, tóc, mặt dây chuyền) nhô lên 1 px khi thở.
- Nếp áo **chép từng pixel từ ảnh mẫu chủ dự án duyệt ngày 2026-11-08**, lưu ở `art/keeper_folds.png`. Muốn sửa nếp thì sửa ảnh này, không thêm đường gạch vào code.
- Bàn tay: bản đồ pixel `HAND_LEFT`, `HAND_RIGHT`; tay phải vẽ riêng, không lấy gương.
- Sao thêu ghim cố định ở `UPPER_STARS`, `LOWER_STARS`, `HEM_STARS`.
- Bấc là sprite 40×44 (`owl_frame`), đậu trên vai trái.
- Mô tả chi tiết từng chỗ (vai, ống tay, miệng tay áo, bàn tay, nếp áo) ở `DESIGN.md` → "Cánh tay Nguyệt". `docs/STATUS.md` → "Cảnh HD-2D" ghi các hoạt ảnh (thở, chớp mắt, nói, mắt và mặt dây chuyền đổi màu theo cảm xúc).

### 5.2 Giao diện kỹ thuật phải giữ (hoặc đổi cả hai phía)
| Thứ | Ở đâu | Ghi chú |
|---|---|---|
| Khung hình | `public/assets/characters/keeper_*.png` 160×176 | `keeper_idle_0..3` (thở, thứ tự 0,1,2,3,2,1), `keeper_blink`, `keeper_speak_0..2` (miệng khép, hé, mở) |
| Lớp phát sáng | `keeper_glow.png`, `keeper_glow_up.png`, `keeper_glow_blink.png` | Chỉ mắt trăng khuyết và mặt dây chuyền; cảnh 3D tô màu theo cảm xúc (`EYE_GLOW` trong `src/lib/tarot/emotion.ts`: 12 tag, mỗi tag một màu và độ mạnh) |
| Điểm neo | `public/assets/characters/anchors.json` (sinh trong `build()`) | tâm mắt (88,60), mặt dây chuyền (80,112), miệng (80,80), chân cú trên vai (36,108), `upper_dy` từng khung |
| Vị trí trong cảnh | `InteriorScene.tsx` → `KEEPER_AT` | 1 px ảnh = 0,01 đơn vị; khung chuẩn 640×360; đáy sprite chạm mép xa của bàn |
| Bàn tay ↔ máy quay | tâm hai bàn tay ở cột 56 và 104; `ELBOWS` trong `CameraRig.tsx` | dời tay thì dời `ELBOWS` theo |
| Ô chân dung | `art/table.py` → `PORTRAIT_BOX = (60, 38, 108, 86)` cắt 48×48 → `public/assets/portrait/nguyet_*.png` | đổi mặt thì kiểm khung cắt còn ôm mắt và cằm |
| Tay chỉ trên bàn | `art/arm.py` → `public/assets/table/arm_{m30,m15,0,p15,p30}.png`; toạ độ đầu ngón ở `src/lib/armSprites.ts` | ống tay và bàn tay phải khớp áo của sprite chính; dựng góc bằng RotSprite |
| Ảnh tĩnh khi không có WebGL | `public/assets/fallback/{rung,trong-nha}-{doc,ngang}.png` | chụp từ chính canvas; đổi sprite thì chụp lại |
| Ảnh tổng quan | `art/preview.png` (do `build_all.py` sinh) | so nhanh mọi asset |

### 5.3 Quy tắc thẩm mỹ (bất biến 5)
- HD-2D pixel là cố ý: pixel sắc nét (texture `NearestFilter`, `image-rendering: pixelated`). Bảng màu đêm (navy, tím mận, vàng nến), không "hiện đại hóa".
- Vẽ bằng bảng màu chung trong `art/common.py`; thêm màu thì thêm vào đó, đặt tên vai trò.
- Viền mực chỉ quanh bóng ngoài; nét giữa các phần dùng sắc tối của chính phần đó (quy tắc của lá bài, `docs/CARD_ART.md`; nên giữ đồng bộ).
- Ánh nến do cảnh 3D chiếu (bloom, ánh nến chập chờn): sprite không tự vẽ ánh nến lên người.
- Mặt Nguyệt phần lớn khuất dưới mũ trùm và tóc, điểm nhấn là **mắt trăng khuyết phát sáng**. Đừng tự ý đổi chi tiết nhận diện này.

### 5.4 Quy trình đề xuất
1. Chốt phạm vi với chủ dự án trước khi vẽ (mục 5.5). Chủ dự án quen gửi ảnh mẫu tham chiếu rồi duyệt từng bước.
2. Vẽ phác (có thể dùng Aseprite: dự án có plugin `pixel-plugin` MCP cho Aseprite, phiên gần nhất plugin không kết nối được; bản `.aseprite` của lá bài ở `art/aseprite/`). Nếu chuyển Nguyệt sang vẽ tay, xuất ra **đúng tên tệp, cỡ khung và lớp** ở mục 5.2. Có hai cách:
   - sửa `characters.py` để đọc ảnh vẽ tay thay cho phần dựng bằng code;
   - tách bước build riêng.
   Dù chọn cách nào, `anchors.json`, ô chân dung và lớp phát sáng vẫn phải sinh ra đúng.
3. `python art/build_all.py`, xem `art/preview.png`.
4. Chạy bản demo, chụp desktop 1440×810 và mobile 390×844 ở các chỗ:
   - góc mặt Nguyệt (đứng yên, chớp mắt, đang nói);
   - góc mặt bàn (ô chân dung trên hộp thoại, tay chỉ vào lá);
   - Bấc trên vai;
   - mắt đổi màu theo cảm xúc;
   - đồ họa "nhẹ" và "cao".
   Mở ảnh ra xem trước khi báo xong.
5. Làm bảng so sánh cũ/mới cho chủ dự án duyệt trước khi thay hẳn. Chụp lại ảnh tĩnh `fallback/`. Cập nhật `DESIGN.md` (mục Cánh tay Nguyệt, Ô chân dung) và `docs/STATUS.md`.

### 5.5 Cần chủ dự án chốt trước khi vẽ
- Phạm vi: vẽ lại toàn bộ Nguyệt, hay chỉnh từng phần (mặt, mũ trùm, tóc, áo, tay)?
- Có thêm biểu cảm hay khung hình mới không (ví dụ biểu cảm theo 12 tag cảm xúc, ngoài việc đổi màu mắt)? Có thì mỗi khung phải có lớp phát sáng tương ứng và cập nhật `InteriorScene.tsx`.
- Giữ cỡ khung 160×176 hay đổi? Đổi cỡ kéo theo `KEEPER_AT`, `ELBOWS`, `PORTRAIT_BOX`, tay chỉ (`armRig.px`: một pixel tay bằng một pixel khung ở góc mặt Nguyệt), Bấc và mặt bàn.
- Ảnh mẫu tham chiếu, nếu có.

## 6. Quyết định đang chờ chủ dự án
1. Duyệt giọng Nguyệt s4 làm chuẩn (mục 4.1).
2. Lời đọc dùng Haiku hay Sonnet, nếu Haiku không tới được giọng chuẩn.
3. Thẻ nhạy cảm tiền bạc: có cho gợi ý việc thực tế không (bất biến 2).
4. Phạm vi vẽ lại Nguyệt (mục 5.5).
5. Số đường dây hỗ trợ tâm lý đã xác minh (bất biến 2) và bản pháp lý của Điều khoản / Quyền riêng tư.
6. Có thêm cột vào bảng `messages` để trang nhật ký chia lời chính xác không (cần chạy migration trên Supabase).

## 7. Không commit
`.env*`, `.dev.vars`, khóa API, `mcp_probe.err`, `scripts/`, `art/aseprite/cards/dlc/`, các GIF và thư mục ảnh thử trong `docs/assessment/` (`xao-bai/*.gif`, `hien-la/`, `tay-ao/`) trừ khi chủ dự án bảo, `.claude/launch.json` (cấu hình máy làm việc).
