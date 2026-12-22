import { workAsyncStorage } from "next/dist/server/app-render/work-async-storage.external";
import HomeClient from "@/components/ui/HomeClient";
import { ScenePreload } from "@/components/ui/ScenePreload";

/**
 * Tệp mã của cảnh 3D (three.js, ~220 KB nén) để tải trước từ HTML: `dynamic(..., { ssr: false })` chỉ xin chúng sau khi
 * mọi mã khác đã về và chạy, cảnh hiện muộn ~0.35 s. Tên tệp đổi theo mỗi lần build nên đọc từ bảng của Next, chính bảng
 * mà next/dynamic dùng để tải trước khi ssr bật. Đây là API nội bộ của Next: bản sau không còn bảng này thì danh sách
 * rỗng và cảnh vẫn chạy, chỉ mất phần tải sớm.
 */
const sceneChunks = () =>
  Object.values(workAsyncStorage.getStore()?.reactLoadableManifest ?? {})
    .flatMap((m) => m.files)
    .filter((f) => f.endsWith(".js"));

export default function Page() {
  return (
    <>
      <ScenePreload chunks={sceneChunks()} />
      <HomeClient />
    </>
  );
}
