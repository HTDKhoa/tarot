"use client";
import { useEffect } from "react";
import { preload } from "react-dom";

/* Lớp ảnh của cảnh rừng (ForestScene.tsx). Đổi lớp trong ForestScene thì sửa ở đây. */
const FOREST_LAYERS = ["sky", "sky_glow", "house", "house_glow", "ground", "ground_glow", "near"];

/**
 * Tải ảnh bìa rừng cùng lúc với three.js, khỏi đợi three.js chạy xong mới xin. Chỉ bắt đầu khi trang đã bấm được: ảnh tĩnh
 * ForestStill che trong lúc chờ, còn tải từ HTML thì ảnh và mã 3D (~310 KB) giành đường truyền với mã của các nút, 4G
 * chậm phải nhìn màn chờ lâu thêm. crossOrigin trùng với TextureLoader của three, không thì trình duyệt tải lại lần nữa.
 */
export function ScenePreload() {
  useEffect(() => {
    for (const name of FOREST_LAYERS) preload(`/assets/forest/${name}.png`, { as: "image", crossOrigin: "anonymous" });
  }, []);
  return null;
}
