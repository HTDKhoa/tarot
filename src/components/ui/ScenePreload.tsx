"use client";

/*
 * Lớp ảnh của cảnh rừng (ForestScene.tsx). Tải trước từ HTML để ảnh về song song với JS: không có dòng này thì
 * three.js phải tải và chạy xong mới bắt đầu xin ảnh, cảnh hiện muộn ~1 s trên 4G chậm. crossOrigin trùng với
 * TextureLoader của three ("anonymous"), không thì trình duyệt tải lại lần nữa. Đổi lớp trong ForestScene thì sửa ở đây.
 */
const FOREST_LAYERS = ["sky", "sky_glow", "house", "house_glow", "ground", "ground_glow", "near"];

/**
 * Các thẻ tải trước của bìa rừng. Phải là client component: ở server component, React phát thêm gợi ý tải trước vào dữ
 * liệu trang, và gợi ý đó chạy cả khi trang khác mới chỉ tải trước trang chủ (nút "Vào nhà"), làm mọi trang phụ tải lây
 * cả cảnh rừng.
 */
export function ScenePreload({ chunks }: { chunks: string[] }) {
  return (
    <>
      {FOREST_LAYERS.map((name) => (
        <link key={name} rel="preload" as="image" href={`/assets/forest/${name}.png`} crossOrigin="anonymous" />
      ))}
      {chunks.map((f) => (
        <link key={f} rel="preload" as="script" href={`/_next/${f}`} fetchPriority="low" />
      ))}
    </>
  );
}
