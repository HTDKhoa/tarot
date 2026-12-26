// Đặt HTML của các trang dựng sẵn (/, /la-bai, 78 trang lá, /goi, điều khoản, riêng tư) vào thư mục tệp tĩnh của Worker.
// Cloudflare trả tệp tĩnh trước khi gọi Worker: miễn phí, không giới hạn lượt, không tốn CPU. Không có bước này thì mỗi
// lần mở một trang dựng sẵn vẫn là một lượt trong 100.000 lượt mỗi ngày, và tốn 30-400 ms CPU (gói miễn phí cho 10 ms).
// wrangler tự chạy tệp này trước mỗi lần upload/deploy/dev (mục "build" trong wrangler.jsonc).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(dirname(fileURLToPath(import.meta.url))), ".open-next");
const assets = join(out, "assets");
if (!existsSync(join(assets, "BUILD_ID"))) throw new Error("Chưa có .open-next: chạy `npx opennextjs-cloudflare build` trước.");
// Lấy HTML từ chính bản OpenNext vừa đóng gói, không lấy từ .next: .next có thể đã được build lại, trỏ tới tệp mã khác.
const cache = join(out, "cache", readFileSync(join(assets, "BUILD_ID"), "utf8").trim());

const pages = readdirSync(cache, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name.endsWith(".cache"))
  .map((f) => join(f.parentPath, f.name))
  // …/<mã>/$/la-bai/the-fool.cache → la-bai/the-fool
  .map((file) => ({ file, page: file.replaceAll("\\", "/").split("/$/")[1]?.replace(/\.cache$/, "") }))
  .filter(({ page }) => page && !page.split("/").some((s) => s.startsWith("_")));

let n = 0;
for (const { file, page } of pages) {
  const { html } = JSON.parse(readFileSync(file, "utf8"));
  if (!html) continue;
  // mã trang trỏ tới phải có mặt trong cùng bản này
  for (const [, src] of html.matchAll(/(?:src|href)="\/(_next\/static\/[^"?]+)"/g))
    if (!existsSync(join(assets, src))) throw new Error(`Trang /${page} trỏ tới tệp không có: ${src}`);
  const to = join(assets, `${page}.html`);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, html);
  n++;
}
for (const must of ["index", "la-bai", "la-bai/the-fool", "goi", "rieng-tu", "dieu-khoan"])
  if (!existsSync(join(assets, `${must}.html`))) throw new Error(`Thiếu trang dựng sẵn /${must}: trang này có đang gọi cookies() hay force-dynamic không?`);
console.log(`[static-pages] ${n} trang HTML đã nằm trong tệp tĩnh`);
