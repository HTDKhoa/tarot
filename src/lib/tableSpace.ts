/**
 * Mặt bàn là một mặt phẳng duy nhất nhìn từ hai chỗ. Toạ độ khăn (u, v) tính bằng px của ảnh tabletop.png: u 0–640 từ trái
 * sang, v từ mép xa (0) về phía khách. `project` đổi sang toạ độ khung 640×360 ở tiến độ góc máy t:
 *  - t = 0, góc mặt Nguyệt: mắt khách ngồi trước bàn, cao hơn mặt khăn 64 cm, cách mép xa 2 m; cùng một máy quay với phòng và
 *    Nguyệt trong cảnh Blender (art/blender/canh/dung.py): khăn 120 × 67,5 cm, tiêu cự 500 px, đường chân trời ở hàng 88;
 *  - t = 1, góc mặt bàn: nhìn thẳng từ trên, 1 px khăn = 1 px khung.
 * Shader của khăn, đồ vật đứng trên bàn, lá bài và đầu ngón tay Nguyệt đều đi qua hàm này, nên một lá nằm ở đâu trên khăn thì
 * ở cả hai góc máy nó vẫn ở đúng chỗ đó.
 */
export const TABLE_W = 640;
/** Chiều sâu khăn (px): bản màn ngang và bản màn dọc. */
export const tableDepth = (portrait: boolean) => (portrait ? 420 : 360);

const UNIT = 360;
const FACE = { a: 0.46875, k: 0.3375, b: 54, y0: 248 };
const FLAT = { a: 1, k: 0, b: UNIT, y0: 244 };

export interface TableView3 {
  a: number;
  k: number;
  b: number;
  y0: number;
}

export function tableParams(t: number, out: TableView3 = { ...FACE }): TableView3 {
  out.a = FACE.a + (FLAT.a - FACE.a) * t;
  out.k = FACE.k + (FLAT.k - FACE.k) * t;
  out.b = FACE.b + (FLAT.b - FACE.b) * t;
  out.y0 = FACE.y0 + (FLAT.y0 - FACE.y0) * t;
  return out;
}

const tmp: TableView3 = { ...FACE };
/** Điểm (u, v) trên khăn: vị trí trong khung và tỉ lệ một px khăn theo bề ngang tại đó. */
export function project(u: number, v: number, t: number) {
  const p = tableParams(t, tmp);
  const s = v / UNIT;
  const w = 1 / (1 - p.k * s);
  return { x: 320 + (u - 320) * p.a * w, y: p.y0 + p.b * s * w, scale: p.a * w };
}

/** Toạ độ khung ở góc mặt bàn (y theo khung) sang toạ độ khăn. */
export const frameToCloth = (x: number, y: number) => ({ u: x, v: y - FLAT.y0 });
