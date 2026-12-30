import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

/*
 * Font tự host qua next/font, tải trước, kèm font dự phòng đã chỉnh cỡ, để lúc font tải xong chữ không đổi bề ngang
 * và xô bố cục (CLS). Đo trên điện thoại 4G chậm: không tải trước thì bìa rừng xô 0.075 (VT323 là font pixel đơn cách,
 * font dự phòng tự chỉnh theo Arial không khớp); tải trước thì CLS ~0.002, đổi lại lần vẽ đầu chậm ~0.3 s.
 * File là bản gộp latin + tiếng Việt của @fontsource (src/app/fonts), mỗi kiểu một file. Bản demo một file vẫn dùng
 * @fontsource trực tiếp, nên globals.css giữ tên font gốc làm dự phòng.
 */
const vt323 = localFont({
  src: "./fonts/vt323-400.woff2",
  weight: "400",
  variable: "--font-vt323",
  fallback: ["ui-monospace", "monospace"],
});
const beVietnam = localFont({
  src: [
    { path: "./fonts/be-vietnam-pro-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/be-vietnam-pro-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-be-vietnam",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://straycards.com"),
  title: "Ngôi Nhà Bên Gốc Liễu · Tarot",
  description: "Chuyện kể rằng bên gốc liễu già có một cô gái biết xem bài. Người ta đồn khách chưa kịp hỏi, cô đã biết họ đang lo chuyện gì.",
  // ảnh hiện ra khi chia sẻ link; để ở public chứ không ở src/app để khỏi nằm trong gói máy chủ (giới hạn 3 MiB)
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "Ngôi Nhà Bên Gốc Liễu",
    images: [{ url: "/assets/logo/chia-se.png", width: 1200, height: 630, alt: "Ngôi nhà gỗ sáng đèn bên gốc liễu trong đêm trăng" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#08060d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/**
 * Trỏ hay chạm vào một lối thì trình duyệt tải trước trang ấy (Chrome, Edge; trình duyệt khác bỏ qua). Chỉ các trang dựng
 * sẵn: chúng là tệp tĩnh, không tốn lượt máy chủ. Nhật ký và thanh toán phải chạy máy chủ nên không tải trước.
 * Mấy trang chữ và Bộ bài thì dựng sẵn hẳn (prerender), bấm là có ngay; trang chủ có cảnh 3D nên chỉ tải trước.
 */
const ready = (...paths: string[]) => [{ where: { or: paths.map((href_matches) => ({ href_matches })) }, eagerness: "moderate" }];
const PREFETCH = JSON.stringify({
  prefetch: ready("/", "/\\?*", "/la-bai/*"),
  prerender: ready("/la-bai", "/goi", "/rieng-tu", "/dieu-khoan"),
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${vt323.variable} ${beVietnam.variable}`}>
      <body>
        {children}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: PREFETCH }} />
      </body>
    </html>
  );
}
