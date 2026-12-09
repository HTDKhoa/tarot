/**
 * Cầu nối toạ độ mặt bàn và nhịp ánh nến giữa cảnh 3D (CameraRig / Candle) và lớp DOM (TableView).
 * CameraRig gọi `apply()` đồng bộ ngay trong cùng khung vẽ với WebGL (không chạy vòng rAF riêng ở DOM),
 * nên lá bài và sổ bám chặt 1:1 vào mặt khăn ở mọi tần số màn hình (30/60/120 Hz) với 0 khung trễ.
 */
let targetEl: HTMLElement | null = null;
let candle = 1;
let lastAppliedCandle = -1;
let lastMoving: boolean | null = null;
let lastDx = "";
let lastDy = "";
let lastOp = "";

export const tableRig = {
  /** Tiến độ chuyển góc: 0 = mặt Nguyệt, 1 = mặt bàn */
  progress: 0,
  /** Độ lệch px CSS của mặt bàn so với vị trí nghỉ ở góc bàn */
  dx: 0,
  dy: 0,
  /** Gắn phần tử `.table-field` và áp ngay toạ độ + ánh nến hiện tại (gọi trong useLayoutEffect trước khi trình duyệt paint) */
  bind(el: HTMLElement | null) {
    targetEl = el;
    lastAppliedCandle = -1;
    lastMoving = null;
    lastDx = "";
    lastDy = "";
    lastOp = "";
    this.apply();
    if (el) {
      el.style.setProperty("--candle-glow", candle.toFixed(3));
      lastAppliedCandle = candle;
    }
  },
  /** Cập nhật cường độ ánh nến chập chờn từ cây nến 3D sang lớp lá bài DOM */
  setCandle(v: number) {
    candle = Math.min(1.35, Math.max(0.45, v));
    if (!targetEl || Math.abs(candle - lastAppliedCandle) <= 0.015) return;
    targetEl.style.setProperty("--candle-glow", candle.toFixed(3));
    lastAppliedCandle = candle;
  },
  /** Áp trực tiếp biến CSS lên `.table-field` trong cùng khung với camera 3D */
  apply() {
    const el = targetEl;
    if (!el) return;
    const moving = this.progress < 0.996 || Math.abs(this.dx) > 0.4 || Math.abs(this.dy) > 0.4;
    if (!moving && lastMoving === false) return;
    if (moving !== lastMoving) {
      el.classList.toggle("is-moving", moving);
      lastMoving = moving;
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
