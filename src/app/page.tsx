import HomeClient from "@/components/ui/HomeClient";
import { ScenePreload } from "@/components/ui/ScenePreload";
import { OPEN_GRAPH, SITE_NAME, SITE_URL, jsonLd } from "@/lib/seo";

/** Google đọc mô tả ở layout.tsx (nói rõ web làm gì); ai nhận link qua Zalo, Facebook thì thấy giai thoại. */
export const metadata = {
  openGraph: {
    ...OPEN_GRAPH,
    description: "Chuyện kể rằng bên gốc liễu già có một cô gái biết xem bài. Người ta đồn khách chưa kịp hỏi, cô đã biết họ đang lo chuyện gì.",
  },
};

/** Tên web Google ghi trên mỗi kết quả tìm kiếm. */
const SITE = jsonLd({ "@type": "WebSite", name: SITE_NAME, alternateName: ["Stray Cards", "straycards.com"], url: `${SITE_URL}/`, inLanguage: "vi" });

export default function Page() {
  return (
    <>
      <ScenePreload />
      <HomeClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={SITE} />
    </>
  );
}
