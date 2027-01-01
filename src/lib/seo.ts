import type { Metadata } from "next";

export const SITE_URL = "https://straycards.com";
export const SITE_NAME = "Ngôi Nhà Bên Gốc Liễu";

/** Khung chung khi chia sẻ link. Ảnh để ở public chứ không ở src/app để khỏi nằm trong gói máy chủ (giới hạn 3 MiB). */
export const OPEN_GRAPH = {
  type: "website",
  locale: "vi_VN",
  siteName: SITE_NAME,
  images: [{ url: "/assets/logo/chia-se.png", width: 1200, height: 630, alt: "Ngôi nhà gỗ sáng đèn bên gốc liễu trong đêm trăng" }],
} satisfies Metadata["openGraph"];

/** Dữ liệu có cấu trúc (schema.org) cho máy tìm kiếm, đặt trong <script type="application/ld+json">. */
export const jsonLd = (data: Record<string, unknown>) => ({
  __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c"),
});
