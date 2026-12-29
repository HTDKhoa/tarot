import { assetUrl } from "./assets";

/**
 * Bàn tay Nguyệt làm việc trên khăn (kéo bộ bài, vuốt dải, gom bài, đặt từng lá): tay_dat.png (art/nguyet_v2/tay_dat.py, tay áo ở tay_ao.py), chín khung,
 * hàng dưới là bóng. Mỗi khung vẽ bù phần lệch giữa các dáng, nên tay đi liền chứ không giật theo khung.
 */
const SHEET = "/assets/table/tay_dat.png";
const FRAMES = 9;
const CELL = { w: 177, h: 738 };
/** Giữa cạnh dưới của lá khi đã nằm yên, trong một ô hình; và bề ngang lá mà bàn tay ấy kẹp vừa. */
const HOME = { x: 127.5, y: 742 };
export const GRIP_CARD = 67;
/** Bàn tay ở khung ấy lệch bao nhiêu so với lúc chạm khăn: 0–2 đang cầm lá trên cao, 3–4 cạnh gần đã chạm, 5–6 lá nằm phẳng, 7–8 tay không. */
const SHIFT: [number, number][] = [[-49, -79], [-27, -41], [-10, -14], [-0.5, 0], [-0.5, 0], [0, 0], [0, 0], [-7, -14], [-15, -40]];

export const preloadHand = () => void (new Image().src = assetUrl(SHEET));

/** Bàn tay đang ở đâu: (x, y) là chỗ giữa cạnh dưới của lá nằm dưới tay (px CSS trên màn), k là px màn cho một px tranh, lift 0..1 là độ cao. */
export interface HandAt {
  x: number;
  y: number;
  k: number;
  frame: number;
  lift: number;
}

export function createHand(parent: Element) {
  const layer = document.createElement("div");
  layer.className = "place-layer";
  layer.ariaHidden = "true";
  // chưa được đặt chỗ thì chưa hiện: lá rút thêm chờ bàn dời chỗ một nhịp, tay từng nằm trơ ở góc màn trong nhịp ấy
  layer.style.visibility = "hidden";
  const parts = [1, 0].map((row) => {
    const el = document.createElement("div");
    el.className = `place-hand ${row ? "is-shade" : ""}`;
    el.style.width = `${CELL.w}px`;
    el.style.height = `${CELL.h}px`;
    el.style.transformOrigin = "0 0";
    el.style.backgroundImage = `url("${assetUrl(SHEET)}")`;
    layer.append(el);
    return { el, row };
  });
  parent.append(layer);
  // lớp bàn trượt theo máy quay nên gốc của lớp này không hẳn là góc màn
  const o = layer.getBoundingClientRect();

  const place = (p: HandAt, row: number) => {
    const [sx, sy] = SHIFT[p.frame];
    // bóng về dưới-trái vì nến ở góc trên phải; tay càng cao bóng càng rời xa
    const x = p.x - o.left - (sx + HOME.x) * p.k - (row ? (4 + p.lift * 16) * p.k : 0);
    const y = p.y - o.top - (sy + HOME.y) * p.k + (row ? (3 + p.lift * 12) * p.k : 0);
    return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${p.k.toFixed(4)})`;
  };
  const cell = (frame: number, row: number) => `${(frame / (FRAMES - 1)) * 100}% ${row * 100}%`;
  let lastFrame = -1;

  return {
    show(p: HandAt) {
      layer.style.visibility = "";
      const movedFrame = p.frame !== lastFrame;
      for (const { el, row } of parts) {
        if (movedFrame) el.style.backgroundPosition = cell(p.frame, row);
        el.style.transform = place(p, row);
      }
      lastFrame = p.frame;
    },
    /** Chạy cả đường đi bằng hoạt ảnh của trình duyệt, để tay và bài đi cùng một đồng hồ dù trang đang bận. k giữ nguyên suốt đường. */
    play(path: (ms: number) => HandAt, ms: number) {
      layer.style.visibility = "";
      const n = Math.ceil(ms / 33);
      const at = Array.from({ length: n + 1 }, (_, i) => path((ms * i) / n));
      for (const { el, row } of parts) {
        el.animate(at.map((p) => ({ transform: place(p, row) })), { duration: ms, fill: "both" });
        // tranh đổi khung cứng, không trượt giữa hai ô
        el.animate(at.map((p) => ({ backgroundPosition: cell(p.frame, row), easing: "step-end" })), { duration: ms, fill: "both" });
      }
      setTimeout(() => layer.remove(), ms);
    },
    layer,
    remove: () => layer.remove(),
  };
}

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Chậm lúc rời, chậm lúc tới. */
export const smooth = (u: number) => u * u * (3 - 2 * u);
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
