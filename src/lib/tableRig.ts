/**
 * Cầu nối toạ độ mặt bàn và nhịp ánh nến giữa cảnh 3D (CameraRig / Candle) và lớp DOM (TableView).
 * CameraRig gọi `apply()` đồng bộ ngay trong cùng khung vẽ với WebGL (không chạy vòng rAF riêng ở DOM),
 * nên lá bài và sổ bám chặt 1:1 vào mặt khăn ở mọi tần số màn hình (30/60/120 Hz) với 0 khung trễ.
 */
let targetEl: HTMLElement | null = null;
/** Các lá đang nằm trên khăn (tập sống của DOM: lá gắn thêm tự có mặt). null khi đang trải dải 78 lá úp. */
let cards: HTMLCollectionOf<Element> | null = null;
let candle = 1;
let lastAppliedCandle = -1;
let lastMoving: boolean | null = null;
let lastDx = "";
let lastDy = "";
let lastOp = "";
/** Lớp nằm trên khăn (hình trải, dải bài): vừa dời vừa co giãn quanh giữa vòng chấm như chính mặt khăn. */
let onCloth: HTMLElement[] = [];
let lastCloth = "";

/** Đặt tâm co giãn của từng lớp vào đúng giữa vòng chấm (đọc bố cục một lần, lúc máy bắt đầu rời hay về góc bàn). */
function pinCloth(el: HTMLElement, x: number, y: number) {
  const r = el.getBoundingClientRect();
  onCloth = [...el.querySelectorAll<HTMLElement>(":scope > .table-spread, :scope > .fan-zone")];
  for (const c of onCloth) c.style.transformOrigin = `${(x - r.left - c.offsetLeft).toFixed(1)}px ${(y - r.top - c.offsetTop).toFixed(1)}px`;
}
function freeCloth() {
  for (const c of onCloth) c.style.transform = c.style.transformOrigin = "";
  onCloth = [];
  lastCloth = "";
}
/**
 * Bước nhỏ nhất của ánh nến ghi xuống DOM. 0.04 ứng với chừng 1–2 mức màu trên 255 ở điểm sáng nhất của lá, nên mắt
 * không thấy bậc; nhờ vậy lá chỉ được ghi vài lần mỗi giây thay vì mỗi khung hình.
 */
const CANDLE_STEP = 0.04;

function paintCandle() {
  if (!cards) return;
  const v = candle.toFixed(2);
  for (let i = 0; i < cards.length; i++) (cards[i] as HTMLElement).style.setProperty("--candle-glow", v);
  lastAppliedCandle = candle;
}

export const tableRig = {
  /** Tiến độ chuyển góc: 0 = mặt Nguyệt, 1 = mặt bàn */
  progress: 0,
  /** Cường độ ánh nến lúc này (Candle ghi mỗi khung), khăn và viền sáng trên người Nguyệt lay cùng nhịp */
  get candle() {
    return candle;
  },
  /** Độ lệch px CSS của mặt bàn so với vị trí nghỉ ở góc bàn */
  dx: 0,
  dy: 0,
  /** Khăn đang co giãn chừng nào so với lúc nằm yên ở góc bàn, và giữa vòng chấm lúc ấy ở đâu trên màn (px CSS) */
  sx: 1,
  sy: 1,
  ringX: 0,
  ringY: 0,
  /** Máy đã đứng yên ở góc bàn: lớp DOM nằm đúng chỗ, đo được */
  get still() {
    return this.progress >= 0.996 && Math.abs(this.dx) <= 0.4 && Math.abs(this.dy) <= 0.4;
  },
  /** Gắn phần tử `.table-field` và áp ngay toạ độ + ánh nến hiện tại (gọi trong useLayoutEffect trước khi trình duyệt paint) */
  bind(el: HTMLElement | null) {
    freeCloth();
    targetEl = el;
    // Dải 78 lá úp không nhận nhịp nến: đo 2026-12-12, cả biên độ chập chờn chỉ đổi dưới 1 mức màu trên 99% điểm ảnh
    // của dải, trong khi mỗi lần ghi buộc trình duyệt tính lại style của cả 78 lá.
    cards = el && !el.querySelector(".fan-zone") ? el.getElementsByClassName("tarot-card") : null;
    lastAppliedCandle = -1;
    lastMoving = null;
    lastDx = "";
    lastDy = "";
    lastOp = "";
    this.apply();
    paintCandle();
  },
  /** Cập nhật cường độ ánh nến chập chờn từ cây nến 3D sang các lá bài DOM đang nằm trên khăn */
  setCandle(v: number) {
    candle = Math.min(1.35, Math.max(0.45, v));
    if (Math.abs(candle - lastAppliedCandle) >= CANDLE_STEP) paintCandle();
  },
  /** Áp trực tiếp biến CSS lên `.table-field` trong cùng khung với camera 3D */
  apply() {
    const el = targetEl;
    if (!el) return;
    const moving = !this.still;
    if (!moving && lastMoving === false) return;
    if (moving !== lastMoving) {
      // thuộc tính chứ không phải lớp: React ghi lại className khi khách đổi ý giữa chừng (is-exiting), lớp gắn tay sẽ mất
      el.toggleAttribute("data-moving", moving);
      lastMoving = moving;
      if (moving) pinCloth(el, this.ringX, this.ringY);
      else freeCloth();
    }
    if (moving) {
      const dxStr = `${this.dx.toFixed(1)}px`;
      const dyStr = `${this.dy.toFixed(1)}px`;
      const opStr = this.progress.toFixed(3);
      if (dxStr !== lastDx) {
        lastDx = dxStr;
        el.style.setProperty("--table-dx", dxStr);
      }
      if (dyStr !== lastDy) {
        lastDy = dyStr;
        el.style.setProperty("--table-dy", dyStr);
      }
      if (opStr !== lastOp) {
        lastOp = opStr;
        el.style.setProperty("--table-mood-op", opStr);
      }
      const cloth = `translate3d(${dxStr}, ${dyStr}, 0) scale(${this.sx.toFixed(4)}, ${this.sy.toFixed(4)})`;
      if (cloth !== lastCloth) {
        lastCloth = cloth;
        for (const c of onCloth) c.style.transform = cloth;
      }
    } else {
      el.style.removeProperty("--table-dx");
      el.style.removeProperty("--table-dy");
      el.style.removeProperty("--table-mood-op");
      lastDx = "";
      lastDy = "";
      lastOp = "";
    }
  },
};
