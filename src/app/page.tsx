import { preload } from "react-dom";
import HomeClient from "@/components/ui/HomeClient";

/*
 * Lớp ảnh của cảnh rừng (ForestScene.tsx). Tải trước từ HTML để ảnh về song song với JS: không có dòng này thì
 * three.js phải tải và chạy xong mới bắt đầu xin ảnh, cảnh hiện muộn ~1 s trên 4G chậm. crossOrigin trùng với
 * TextureLoader của three ("anonymous"), không thì trình duyệt tải lại lần nữa. Đổi lớp trong ForestScene thì sửa ở đây.
 */
const FOREST_LAYERS = ["sky", "sky_glow", "house", "house_glow", "ground", "ground_glow", "near"];

export default function Page() {
  for (const name of FOREST_LAYERS) preload(`/assets/forest/${name}.png`, { as: "image", crossOrigin: "anonymous" });
  return <HomeClient />;
}
