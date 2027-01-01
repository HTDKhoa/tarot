@AGENTS.md

# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

And this is the information of the project:

# Ngôi Nhà Bên Gốc Liễu — hướng dẫn cho agent

Web tarot trải nghiệm kiểu HD-2D (pixel art trong cảnh 3D có ánh sáng). Khách đi qua rừng, gõ cửa, ngồi trước **Nguyệt** (người đọc bài, đội mũ trùm, con cú **Bấc** trên vai) để trải bài. Thị trường Việt Nam trước; toàn bộ giao diện và lời thoại bằng tiếng Việt.

Đọc thêm trước khi làm: `docs/PLAN.md` (quyết định sản phẩm), `docs/PERSONA.md` (giọng và ranh giới của Nguyệt), `docs/STATUS.md` (đã có / còn thiếu), `README.md` (cài đặt).

## Lệnh

| Việc | Lệnh |
| --- | --- |
| Chạy dev (chế độ demo nếu chưa có .env) | `npm run dev` |
| Kiểm tra kiểu / lint | `npm run typecheck` · `npm run lint` |
| Build Next | `npm run build` |
| Build + chạy thử trên runtime Cloudflare | `npm run preview` |
| Deploy | `npm run deploy` |
| Bản demo một file HTML | `npm run build:demo` → `demo/dist/index.html` |
| Vẽ lại pixel art | `python3 art/build_all.py` (nếu thư mục art có trong repo) |

Mọi thay đổi phải qua được `typecheck`, `lint` và `build` trước khi coi là xong.

## Kiến trúc

- Next.js 16 App Router (đọc `node_modules/next/dist/docs/` khi không chắc API — bản này khác dữ liệu huấn luyện; không dùng `middleware.ts`/`proxy.ts` vì OpenNext Cloudflare chưa hỗ trợ proxy Node).
- `src/components/scene/` — three.js qua @react-three/fiber. 1 px ảnh = 0.01 đơn vị; khung chuẩn 640×360; vị trí đặt theo `at={{x, bottom}}` trong `PixelSprite`. Hai rule React Compiler (`immutability`, `purity`) tắt riêng thư mục này vì mutate trong `useFrame` là cách dùng chuẩn của R3F.
- `src/components/ui/` — DOM overlay: hộp thoại (`Dialogue`), lá bài (`TarotCard`), luồng chính (`HomeClient`).
- `src/lib/tarot/` — dữ liệu 78 lá (`src/data/tarot_vi.json`), rút bài `draw.ts`, **người đọc tạm thời `reader.ts`** (ghép câu từ dữ liệu, chưa có AI).
- `src/app/api/` — reading (tạo / clarify / finish), daily, me, payments (create / webhook / status).
- Supabase: `supabase/migrations/0001_init.sql` (RLS bật cho mọi bảng). Không cấu hình → chế độ demo.
- payOS: `src/lib/payos.ts`, webhook `src/app/api/payments/webhook/route.ts`.
- Asset và localStorage luôn đi qua `assetUrl()` (`src/lib/assets.ts`) và `storageGet/storageSet` (`src/lib/storage.ts`) — bản demo một file phụ thuộc vào điều này.

## Bất biến — không được đổi nếu chưa hỏi chủ dự án

1. **Rút bài chỉ ở server** bằng crypto RNG (`draw.ts`). Không bao giờ để client hay LLM chọn lá. Tên lá trong lời thoại chỉ lấy từ kết quả rút.
2. **An toàn trước vai diễn:** câu hỏi có dấu hiệu khủng hoảng/tự hại → dừng trải bài, không trừ tiền (giữa buổi thì trả lại cả buổi), hiện hỗ trợ (115). Bệnh tật/thuốc men, giới tính thai nhi, sống chết/tuổi thọ → không trải bài, không trừ tiền (`refuseKind` trong `src/lib/safety.ts`). Pháp lý/tài chính → được đọc và phán, nhưng không khuyên mua/bán/vay/kiện. Ngoài các ca trên, Nguyệt được phán chắc (chủ dự án quyết 2026-12-07), không đưa ngày tháng cụ thể. Không ghi số đường dây hỗ trợ tâm lý chưa xác minh.
3. **Giá:** khách gửi trước "tiền trà" (chữ dùng với khách, không ghi "nạp tiền"): Trăng Non 25.000đ, Trăng Khuyết 50.000đ, Trăng Rằm 100.000đ, hoặc Tùy Tâm tự nhập từ 15.000đ; trang Tiền trà không ghi bảng giá, VietQR hay cách tính theo AI (chủ dự án quyết 2026-12-30); rồi trừ dần theo giá Claude thật × 3,1, giữ một lá khoảng 10.000đ (chủ dự án chọn 2026-12-28); một lượt thử miễn phí mỗi tài khoản (1 hoặc 3 lá, được hỏi thêm một câu, không rút thêm lá; chủ dự án chọn 2027-01-01), không có trần theo ngày, cả web dừng khi tiền Claude cho lượt thử chạm 100 USD/tháng, tính ra khoảng 330 lượt (chủ dự án chọn 2027-01-01); rủ bạn bằng link: mỗi người mới trải xong bài đầu thì người rủ được một lượt như lượt thử, nhiều nhất ba lượt một tài khoản, tính chung vào 100 USD ấy (chủ dự án chọn 2027-01-01) (`src/lib/plans.ts`, chủ dự án chọn 2026-12-27). AI lỗi hay viết dở thì không trừ. Thôi bán gói tháng/năm; khách đã mua dùng tới hết hạn. Số dư chỉ đổi qua các hàm SQL trong `0005_wallet.sql`. Tiền đã nạp không hoàn lại, số dư không hết hạn (chủ dự án quyết 2026-12-27). Không nhắc nạp tiền giữa buổi đọc.
4. **Chi phí 0đ hạ tầng:** Cloudflare Workers free (bundle < 3 MiB gzip — kiểm bằng `npx wrangler deploy --dry-run`), Supabase free, payOS free. Không thêm dịch vụ trả phí, không thêm R2.
5. **Thẩm mỹ HD-2D pixel là cố ý:** pixel sắc nét (nearest, `image-rendering: pixelated`; riêng ảnh lá bài là bản phóng sẵn ×4 bằng nearest rồi thu nhỏ mượt, để pixel đều ở mọi cỡ lá, chủ dự án duyệt 2026-11-03), bảng màu đêm (navy/tím mận/vàng nến), font VT323 cho tiêu đề và nút, Be Vietnam Pro cho đoạn văn. Đừng "hiện đại hóa" thành giao diện SaaS phẳng. Không dùng `filter` lên phần tử có transform 3D.
6. **Giọng Nguyệt** theo `docs/PERSONA.md`: xưng "ta–cậu", câu ngắn, không emoji, không gạch đầu dòng trong lời thoại, không giọng thầy bói, không giọng trợ lý ảo.
7. **Dữ liệu lá bài** có phần từ Tarotoo (MIT) — giữ `THIRD_PARTY_NOTICES.md`. Không chép nội dung từ các trang tarot thương mại.

## Cách kiểm tra giao diện

Cảnh 3D cần trình duyệt có WebGL. Playwright + Chromium có sẵn; khởi chạy với `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Chụp ít nhất desktop 1440×810 và mobile 390×844 cho: bìa rừng, trong nhà, form câu hỏi, dải bài, đang đọc bài. Mở ảnh ra xem trước khi báo xong. SwiftShader chậm nên game tự hạ đồ họa — bình thường.

## Quy ước

- Comment và chuỗi giao diện bằng tiếng Việt có dấu.
- Không commit `.env*`, `.dev.vars`, khóa API.
- Thay đổi lớn: lập kế hoạch/spec trước, chia việc nhỏ, mỗi việc kết thúc bằng typecheck + lint + build + ảnh chụp nếu đụng UI.
