/**
 * Vẽ mã QR (ISO/IEC 18004) từ chuỗi VietQR payOS trả về: kiểu byte, mức sửa lỗi M, phiên bản 1–20 (tối đa 666 byte;
 * chuỗi VietQR dài khoảng 150). Tự viết để trang không phải tải thêm thư viện hay gọi dịch vụ vẽ mã bên ngoài.
 */

/** Số byte sửa lỗi mỗi khối và số khối ở mức M, theo phiên bản 1–20. */
const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];

/** Số ô còn lại cho dữ liệu sau khi trừ các hình cố định. */
function rawModules(v: number) {
  let n = (16 * v + 128) * v + 64;
  if (v >= 2) {
    const a = Math.floor(v / 7) + 2;
    n -= (25 * a - 10) * a - 55;
    if (v >= 7) n -= 36;
  }
  return n;
}
const dataBytes = (v: number) => Math.floor(rawModules(v) / 8) - ECC[v - 1] * BLOCKS[v - 1];

/** Nhân trong trường GF(2^8), đa thức 0x11d. */
function mul(x: number, y: number) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

/** Byte sửa lỗi Reed-Solomon của một khối. */
function remainder(data: number[], degree: number) {
  const gen = new Array<number>(degree).fill(0);
  gen[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) gen[j] = mul(gen[j], root) ^ (gen[j + 1] ?? 0);
    root = mul(root, 2);
  }
  const rem = new Array<number>(degree).fill(0);
  for (const b of data) {
    const f = b ^ rem.shift()!;
    rem.push(0);
    gen.forEach((g, i) => (rem[i] ^= mul(g, f)));
  }
  return rem;
}

function codewords(text: string) {
  const bytes = [...new TextEncoder().encode(text)];
  let v = 1;
  const head = () => 4 + (v < 10 ? 8 : 16);
  while (v <= 20 && head() + bytes.length * 8 > dataBytes(v) * 8) v++;
  if (v > 20) throw new Error("Chuỗi quá dài cho mã QR");

  const bits: number[] = [];
  const put = (value: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  put(4, 4);
  put(bytes.length, v < 10 ? 8 : 16);
  bytes.forEach((b) => put(b, 8));
  const cap = dataBytes(v) * 8;
  put(0, Math.min(4, cap - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data = Array.from({ length: cap / 8 }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => (a << 1) | b, 0));

  // chia khối (các khối sau dài hơn một byte), rồi đan xen
  const count = BLOCKS[v - 1];
  const ecc = ECC[v - 1];
  const total = Math.floor(rawModules(v) / 8);
  const short = count - (total % count);
  const shortLen = Math.floor(total / count) - ecc;
  const blocks: number[][] = [];
  for (let i = 0, k = 0; i < count; i++) {
    const len = shortLen + (i < short ? 0 : 1);
    blocks.push(data.slice(k, k + len));
    k += len;
  }
  const checks = blocks.map((b) => remainder(b, ecc));
  const out: number[] = [];
  for (let i = 0; i <= shortLen; i++) for (const b of blocks) if (i < b.length) out.push(b[i]);
  for (let i = 0; i < ecc; i++) for (const c of checks) out.push(c[i]);
  return { v, out };
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** Điểm phạt của một mặt nạ: càng ít vệt dài, mảng đặc và hình giống mắt mã thì máy càng dễ đọc. */
function penalty(m: boolean[][]) {
  const n = m.length;
  let score = 0;
  let dark = 0;
  for (const at of [(i: number, j: number) => m[i][j], (i: number, j: number) => m[j][i]]) {
    for (let i = 0; i < n; i++) {
      let line = "";
      for (let j = 0; j < n; j++) line += at(i, j) ? "1" : "0";
      for (const run of line.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2;
      score += 40 * (line.match(/(?=00001011101|10111010000)/g)?.length ?? 0);
    }
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (m[y][x]) dark++;
      if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) score += 3;
    }
  return score + 10 * Math.floor(Math.abs((dark * 20) / (n * n) - 10));
}

/** Ma trận ô của mã QR: `true` là ô mực. Chưa có viền trống quanh mã. */
export function qrMatrix(text: string): boolean[][] {
  const { v, out } = codewords(text);
  const n = v * 4 + 17;
  const base = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const fixed = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const set = (x: number, y: number, on: boolean, m = base) => {
    m[y][x] = on;
    fixed[y][x] = true;
  };

  for (let i = 0; i < n; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && y >= 0 && x < n && y < n) set(x, y, d !== 2 && d !== 4);
      }
  if (v > 1) {
    const a = Math.floor(v / 7) + 2;
    const step = Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2;
    const pos = [6, ...Array.from({ length: a - 1 }, (_, i) => n - 7 - step * (a - 2 - i))];
    for (const cy of pos)
      for (const cx of pos) {
        if ((cx === 6 && cy === 6) || (cx === 6 && cy === n - 7) || (cx === n - 7 && cy === 6)) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
  }
  if (v >= 7) {
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const bits = (v << 12) | r;
    for (let i = 0; i < 18; i++) {
      const on = ((bits >>> i) & 1) === 1;
      const p = n - 11 + (i % 3);
      const q = Math.floor(i / 3);
      set(p, q, on);
      set(q, p, on);
    }
  }
  const format = (mask: number, m: boolean[][]) => {
    // mức M mang mã 00 nên phần dữ liệu chỉ còn số mặt nạ
    let r = mask;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const bits = ((mask << 10) | r) ^ 0x5412;
    const bit = (i: number) => ((bits >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i), m);
    set(8, 7, bit(6), m);
    set(8, 8, bit(7), m);
    set(7, 8, bit(8), m);
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i), m);
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i), m);
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i), m);
    set(8, n - 8, true, m);
  };
  format(0, base);

  // rải dữ liệu theo cột đôi, từ góc dưới phải, lên rồi xuống
  let i = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let k = 0; k < n; k++)
      for (const x of [right, right - 1]) {
        const y = ((right + 1) & 2) === 0 ? n - 1 - k : k;
        if (!fixed[y][x] && i < out.length * 8) {
          base[y][x] = ((out[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
  }

  let best = base;
  let low = Infinity;
  MASKS.forEach((mask, id) => {
    const m = base.map((row, y) => row.map((on, x) => on !== (!fixed[y][x] && mask(x, y))));
    format(id, m);
    const p = penalty(m);
    if (p < low) {
      low = p;
      best = m;
    }
  });
  return best;
}
