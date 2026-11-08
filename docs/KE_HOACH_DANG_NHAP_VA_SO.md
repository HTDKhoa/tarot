# Kế hoạch: bật đăng nhập và lưu lịch sử sổ của Bấc

Ngày lập: 2026-11-08. Chủ dự án đã chốt ba điều:

- **Ghi tên trước.** Khách đăng nhập Google rồi mới được trải bài, kể cả lượt đầu (giữ như code hiện tại).
- **Xem lại trong cuốn sổ của Bấc.** Khách ngồi trong nhà, mở sổ và lật về các trang cũ. Trang `/nhat-ky` chỉ còn là mục lục dẫn vào.
- **Lưu hết, xóa sau.** Mọi phiên đều được lưu; khách xóa từng trang hay toàn bộ dữ liệu bất kỳ lúc nào.

## Hiện trạng

Phần lớn nền móng đã có, chỉ chưa bật vì chưa có dự án Supabase thật:

- **Đăng nhập Google:** đã có
  - nút "Đăng nhập" trên thanh trên cùng;
  - lời mời "Ghi tên" khi khách muốn trải bài (nút không gắn tên nhà cung cấp, để sau thêm cách ghi tên khác);
  - đường quay về `/auth/callback`, rồi `/?vao=1`;
  - đăng xuất;
  - Nguyệt chào bằng tên khi khách quay lại.
- **Cơ sở dữ liệu:** migrations 0001–0004 đã có, RLS bật cho mọi bảng. Mỗi phiên đã lưu:
  - câu hỏi;
  - các lá (`reading_cards`);
  - mọi lời Nguyệt nói (`messages`);
  - lời gom và lời dặn (`readings.summary`, `advice`).
- **Nhật ký:** trang `/nhat-ky` và `/nhat-ky/[id]` đã có danh sách, chi tiết, ghi chú, "Điều đó đã xảy ra chưa", xóa từng phiên và xóa toàn bộ dữ liệu.

Còn thiếu:

1. Chưa có dự án Supabase và khóa Google OAuth (phần anh làm, xem Giai đoạn 0).
2. Sổ trong nhà chỉ có trang của phiên đang đọc; chưa lật về trang cũ được.
3. Dữ liệu chưa đủ để dựng lại trang sổ cũ đúng như lúc đọc:
   - `messages` không ghi lời nào thuộc lá nào;
   - từ khóa của trang tổng kết (`themes`) không được lưu.
4. Hai chỗ trong luồng đăng nhập còn hở:
   - câu hỏi khách đang viết mất khi chuyển sang trang Google;
   - đăng nhập lỗi thì quay về `/?loi=dang-nhap` mà không ai báo gì.

## Giai đoạn 0: anh dựng Supabase và Google (khoảng 30 phút, miễn phí)

Phần này cần tài khoản của anh, tôi không làm thay được. Nếu muốn, tôi viết một script hướng dẫn từng bước trong terminal.

1. **Tạo dự án Supabase** (gói Free) ở vùng Singapore.
2. **Chạy bốn migration** trong `supabase/migrations/`, theo thứ tự: SQL Editor → dán từng file → Run.
3. **Tạo OAuth Client trong Google Cloud Console** (loại Web application):
   - Authorized redirect URI: `https://<mã-dự-án>.supabase.co/auth/v1/callback`;
   - màn hình đồng ý dùng tên tạm "Ngôi Nhà Trong Rừng".
4. **Bật Google trong Supabase:** Authentication → Providers → Google, dán Client ID và Client Secret.
5. **Cấu hình địa chỉ trong Supabase** (Authentication → URL Configuration):
   - Site URL: tên miền production;
   - Redirect URLs: `http://localhost:3000/auth/callback`, `http://localhost:3020/auth/callback` và `https://<tên-miền>/auth/callback`.
6. **Điền khóa:**
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` vào `.env.local` (chạy local) và `.dev.vars` (preview Cloudflare);
   - trên Cloudflare: hai biến `NEXT_PUBLIC_*` đặt ở Build variables, khóa bí mật đặt bằng `npx wrangler secret put SUPABASE_SECRET_KEY`.
7. **Bỏ `DEMO_MODE=1`** trong `.claude/launch.json` khi muốn thử với dữ liệu thật.

## Giai đoạn 1: đăng nhập chạy trọn vẹn

1. **Giữ câu hỏi qua lúc đăng nhập.** Trước khi chuyển sang Google, lưu câu hỏi đang viết vào `sessionStorage` (qua `sessionSet`). Khi quay về thì tự điền lại vào ô hỏi, và Nguyệt nói một câu đón khách đã ghi tên.
2. **Báo lỗi đăng nhập.** Đã làm (2026-11-08): thấy `?loi=dang-nhap` thì khách được đưa về trước thềm nhà, người trong nhà nói lỗi ở phía mình và mời ghi tên lại. Cùng lúc, nút "Đăng nhập" trên thanh trên cùng được bỏ: khách lạ ghi tên ngay trước cửa khi đi theo lối mòn (DESIGN.md, mục Trước thềm).
3. **Thử đủ luồng:**
   - chưa ghi tên thì bị mời ghi tên;
   - ghi tên xong thì trải bài được;
   - chip "Còn N lượt tháng này" hiện đúng;
   - đăng xuất xong thì quay về trạng thái khách lạ;
   - khách quay lại thì được chào bằng tên.

## Giai đoạn 2: dữ liệu đủ để dựng lại trang sổ

1. **Migration `0005_so.sql`:**
   - `messages.card_position smallint null`: lời này thuộc lá nào, `null` là lời mở đầu hay lời gom;
   - `readings.themes text[]`: từ khóa của trang tổng kết.
2. **Ghi `card_position` lúc lưu.** Máy chủ tự tính trong `saveLines`: lời nằm sau dòng lật lá nào thì thuộc lá đó, dựa trên `revealPosition` có sẵn trong lời đọc. Không phải sửa trình duyệt.
3. **Lưu từ khóa.** `/api/reading/finish` ghi thêm `themes` cùng `summary` và `advice`.
4. **Hai API đọc**, chỉ cho chủ sổ xem (RLS đã chặn sẵn):
   - `GET /api/so?truoc=<mốc>`: mục lục, mỗi lần 20 trang, gồm ngày, câu hỏi, kiểu trải và các lá;
   - `GET /api/reading/[id]`: một trang đầy đủ, gồm lá, lời theo từng lá, lời gom, lời dặn, từ khóa, ghi chú và "đã xảy ra chưa".
5. **Phiên lưu trước migration** không có `card_position`: trang cũ hiện các lá, rồi lời Nguyệt liền một mạch bên dưới.

## Giai đoạn 3: sổ của Bấc lật về trang cũ

Dùng lại component `Notebook` và đúng bố cục trang đang có, không dựng giao diện mới.

1. **Mở sổ khi chưa trải bài.** Trong nhà, ở bước chọn việc, nút "Mở sổ" thay cho đường dẫn "Nhật ký". Khi đang đọc bài, sổ vẫn mở ở trang hôm nay như cũ.
2. **Trang mục lục:**
   - mỗi dòng gồm ngày, câu hỏi, các lá vẽ nhỏ và dấu đã ghi chú;
   - cuộn xuống thì tải thêm.
3. **Trang cũ dựng lại như lúc đọc:**
   - hình trải;
   - từng lá kèm lời Nguyệt;
   - trang tổng kết với lời gom, lời dặn và từ khóa.
4. **Mỗi trang cũ có thêm** ghi chú riêng, "Điều đó đã xảy ra chưa?" và xóa trang này. Các phần này chuyển từ `/nhat-ky/[id]` vào.
5. **Điều hướng:**
   - lật trang trước, trang sau;
   - "Về bàn hôm nay";
   - dùng được bàn phím và trình đọc màn hình;
   - trên điện thoại sổ mở dạng tấm trượt, trên màn rộng sổ nằm cạnh bàn, như hiện tại.
6. **Trạng thái:**
   - chưa ghi tên thì mở sổ sẽ được Nguyệt mời ghi tên;
   - sổ trống thì có lời mời trải bài đầu tiên;
   - đang tải hay lỗi mạng thì báo bằng giọng ngôi nhà, không hiện lỗi kỹ thuật.
7. **Đường dẫn `/?so=<id>`** mở thẳng một trang sổ, để dùng cho mục lục ngoài nhà.

## Giai đoạn 4: trang Nhật ký ngoài nhà

1. `/nhat-ky` thành mục lục: mỗi dòng dẫn tới `/?so=<id>`. Phần "Dữ liệu của cậu" (xóa toàn bộ dữ liệu) vẫn ở đây.
2. `/nhat-ky/[id]` chuyển hướng sang `/?so=<id>`, để những đường dẫn cũ vẫn mở được.
3. Cập nhật `docs/STATUS.md` và `DESIGN.md`.

## Kiểm tra

- Mỗi giai đoạn kết thúc bằng typecheck, lint và build; giao diện thì chụp desktop và mobile rồi tự xem.
- **Đăng nhập Google thật phải do anh bấm.** Tôi không được đăng nhập hay nhập mật khẩu tài khoản thật. Anh đăng nhập một lần trong cửa sổ trình duyệt của preview, rồi tôi thử tiếp phần còn lại trong phiên đó.
- Thử bằng một vài phiên trải bài thật. Có `ANTHROPIC_API_KEY` thì mỗi phiên tốn chưa tới 100đ; muốn không tốn gì thì tạm để trống khóa, lời sẽ được ghép từ dữ liệu.

## Chi phí và bất biến

- Supabase Free có 500 MB cơ sở dữ liệu. Một phiên chiếm khoảng 5–10 KB, đủ cho hàng chục nghìn phiên. Không thêm dịch vụ trả phí nào.
- Rút bài vẫn chỉ ở máy chủ; khóa bí mật không vào code; RLS giữ để khách chỉ xem được sổ của mình.

## Còn cần anh quyết

- Tên miền production, cần cho địa chỉ quay về của Google.
- Tên hiển thị trên màn hình đồng ý của Google (đang dùng tên tạm).
- Đăng nhập Apple: để tới khi làm app iOS.
