// Cấu hình OpenNext cho Cloudflare. Không dùng R2 để giữ ở gói miễn phí.
// Trang dựng sẵn lúc build (/, /la-bai, 78 trang lá, điều khoản, riêng tư) được đọc từ chính static assets của
// Worker thay vì render lại mỗi request; trang động (force-dynamic, API) vẫn render theo request như cũ.
// Cache này chỉ đọc, hợp với web không dùng revalidate.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
