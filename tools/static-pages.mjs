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

// CSS ghi thẳng vào HTML: trang vẽ được ngay khi HTML tới, khỏi đợi một tệp CSS chen chúc với phông chữ và mã trên mạng yếu.
// Thẻ link vẫn để đó nhưng tắt (disabled: trình duyệt không tải), vì React tìm đúng thẻ ấy lúc gắn vào trang; thiếu nó React
// sẽ tự tải CSS thêm lần nữa. Không dùng experimental.inlineCss của Next: nó chép CSS ba lần vào mỗi trang.
function inlineCss(html, page) {
  let found = 0;
  const done = html.replace(/<link rel="stylesheet" href="\/(_next\/static\/[^"?]+\.css)"( data-precedence="next")\/>/g, (_, src, order) => {
    found++;
    // url() trong tệp CSS tính theo chỗ của tệp (../media/…); nằm trong HTML thì phải đổi ra đường dẫn đầy đủ, không thì mất phông chữ
    const css = readFileSync(join(assets, src), "utf8").replace(/url\((["']?)([^"')]+)\1\)/g, (all, _q, url) => {
      if (/^(data:|https?:|#)/.test(url)) return all;
      const { pathname } = new URL(url, `https://x/${src}`);
      if (!existsSync(join(assets, pathname))) throw new Error(`CSS trỏ tới tệp không có: ${pathname}`);
      return `url(${pathname})`;
    });
    if (css.includes("</style")) throw new Error(`CSS có "</style", không ghi thẳng vào HTML được: ${src}`);
    return `<style${order}>${css}</style><link rel="stylesheet" href="/${src}"${order} disabled=""/>`;
  });
  if (!found) throw new Error(`Trang /${page} không thấy thẻ link CSS như mong đợi: Next đổi cách viết rồi, sửa lại inlineCss ở đây.`);
  return done;
}

const urls = [];
let n = 0;
for (const { file, page } of pages) {
  const { html } = JSON.parse(readFileSync(file, "utf8"));
  if (!html) continue;
  // mã trang trỏ tới phải có mặt trong cùng bản này
  for (const [, src] of html.matchAll(/(?:src|href)="\/(_next\/static\/[^"?]+)"/g))
    if (!existsSync(join(assets, src))) throw new Error(`Trang /${page} trỏ tới tệp không có: ${src}`);
  const to = join(assets, `${page}.html`);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, inlineCss(html, page));
  // địa chỉ chính do chính trang khai; trang gắn noindex thì không vào sơ đồ trang
  const url = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!url) throw new Error(`Trang /${page} không có thẻ canonical: xem alternates ở src/app/layout.tsx.`);
  if (!/<meta name="robots" content="[^"]*noindex/.test(html)) urls.push(url);
  n++;
}
for (const must of ["index", "la-bai", "la-bai/the-fool", "goi", "rieng-tu", "dieu-khoan"])
  if (!existsSync(join(assets, `${must}.html`))) throw new Error(`Thiếu trang dựng sẵn /${must}: trang này có đang gọi cookies() hay force-dynamic không?`);
// sơ đồ trang cho máy tìm kiếm (public/robots.txt trỏ tới): đúng những trang vừa đặt vào tệp tĩnh
writeFileSync(
  join(assets, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.sort().map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`,
);
console.log(`[static-pages] ${n} trang HTML đã nằm trong tệp tĩnh`);
