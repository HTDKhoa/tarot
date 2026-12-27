/**
 * Tiếng của ngôi nhà, tính thẳng ra mẫu âm: không tệp ghi âm, không thư viện, không nguồn ngoài. Cùng hạt giống thì ra đúng một tiếng.
 * Chạy `node art/am_thanh.mjs` (cần ffmpeg) để ghi public/assets/tieng/*.mp3 và bảng vị trí src/data/am_thanh.json.
 * Chủ dự án nghe và chọn ở docs/assessment/am-thanh/ (2026-12-27): lật lá chỉ có tiếng giấy, ở bàn bài không có nhạc; đệm và sáo trúc ở bìa rừng; Nguyệt nói thì im.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SR = 32000;
const TAU = Math.PI * 2;
const giay = (s) => Math.round(s * SR);
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const muot = (x) => { x = kep(x); return x * x * (3 - 2 * x); };
const db = (d) => 10 ** (d / 20);

/** Số ngẫu nhiên có hạt giống. */
function hat(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bộ lọc bậc hai (công thức RBJ). set() gọi được giữa chừng để quét tần số. */
function loc(kieu, f, q = 0.707) {
  let b0, b1, b2, a1, a2, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const set = (f, q) => {
    const w = (TAU * Math.min(f, SR * 0.45)) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
    if (kieu === "thap") { b0 = b2 = (1 - c) / 2 / a0; b1 = (1 - c) / a0; }
    else if (kieu === "cao") { b0 = b2 = (1 + c) / 2 / a0; b1 = -(1 + c) / a0; }
    else { b0 = al / a0; b1 = 0; b2 = -al / a0; }
    a1 = (-2 * c) / a0; a2 = (1 - al) / a0;
  };
  set(f, q);
  const chay = (x) => {
    const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
  chay.set = set;
  return chay;
}

const rong = (s) => new Float32Array(giay(s));
/** Cộng một nguồn đơn vào hai kênh; lech -1 trái, 1 phải. */
function dat(ra, x, luc = 0, to = 1, lech = 0, vong = false) {
  const g = [to * Math.cos(((lech + 1) * Math.PI) / 4), to * Math.sin(((lech + 1) * Math.PI) / 4)], d = giay(luc), n = ra[0].length;
  for (let c = 0; c < 2; c++) for (let i = 0; i < x.length; i++) {
    let j = i + d;
    if (j >= n) { if (!vong) break; j %= n; }
    ra[c][j] += x[i] * g[c];
  }
}
/** Đưa đỉnh về đúng mức dB, vuốt hai đầu 2 ms cho khỏi lụp bụp. */
function chuan(ra, dinh, vuot = true) {
  let m = 1e-9;
  for (const x of ra) for (const v of x) m = Math.max(m, Math.abs(v));
  const k = db(dinh) / m, e = giay(0.002);
  for (const x of ra) for (let i = 0; i < x.length; i++) x[i] *= k * (vuot ? Math.min(1, i / e, (x.length - 1 - i) / e) : 1);
  return ra;
}
/** Vang của căn phòng gỗ: tám đường trễ nuôi nhau, tắt dần, bớt chói sau mỗi vòng. */
function vang(ra, { dai = 0.5, uot = 0.2, toi = 2600, duoi = dai } = {}) {
  const n = ra[0].length + giay(duoi), tre = [0.0231, 0.0297, 0.0371, 0.0411, 0.0437, 0.0533, 0.0617, 0.0739].map(giay), K = tre.length;
  const o = tre.map((d) => new Float32Array(d)), g = tre.map((d) => 10 ** ((-3 * d) / SR / dai)), nho = new Float32Array(K), v = new Float32Array(K);
  const a1 = Math.exp((-TAU * toi) / SR), kq = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) {
    const a = ra[0][i] || 0, b = ra[1][i] || 0;
    let tong = 0;
    for (let k = 0; k < K; k++) tong += v[k] = o[k][i % tre[k]];
    tong /= K / 2;
    for (let k = 0; k < K; k++) {
      nho[k] = (v[k] - tong) * (1 - a1) + nho[k] * a1;
      o[k][i % tre[k]] = nho[k] * g[k] + (k % 2 ? b : a) * 0.4;
    }
    kq[0][i] = a + uot * (v[0] - v[2] + v[4] - v[6]);
    kq[1][i] = b + uot * (v[1] - v[3] + v[5] - v[7]);
  }
  return kq;
}
/** Một cú gõ: vài mode gỗ rung rồi tắt. modes: [Hz, giây tắt, độ to]. */
function go(modes, dai, r, on = 0.004) {
  const x = rong(dai);
  for (const [f, tat, to] of modes) {
    const ph = r() * 0.6;
    for (let i = 0; i < x.length; i++) x[i] += to * Math.sin((TAU * f * i) / SR + ph) * Math.exp(-i / SR / tat) * Math.min(1, i / SR / on);
  }
  return x;
}
/** Một cú xì ngắn: tiếng ồn qua lọc dải, lên nhanh, tắt theo hàm mũ. */
function xi(f, q, tat, r, len = 0.001) {
  const x = rong(tat * 7 + len), b = loc("dai", f, q);
  for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = b(r() * 2 - 1) * Math.min(1, t / len) * Math.exp(-Math.max(0, t - len) / tat); }
  return x;
}
/** Tiếng ồn nền kéo dài, hai đầu nối liền: phần thừa ở cuối hòa vào đầu. hinh(t) là độ to. */
function nenOn(dai, lam) {
  const n = giay(dai), f = giay(1.5), x = new Float32Array(n + f);
  for (let i = 0; i < x.length; i++) x[i] = lam(i / SR, i);
  for (let i = 0; i < f; i++) { const u = (i / f) * (Math.PI / 2); x[i] = x[i] * Math.sin(u) + x[n + i] * Math.cos(u); }
  return x.subarray(0, n);
}
const hai = (s) => [rong(s), rong(s)];

/* ---------- nền ---------- */

/** Bìa rừng: gió đi qua rặng liễu từng hơi một, hai con dế xa, thưa. 24 giây, nối vòng. */
function rung() {
  const D = 24, ra = hai(D);
  // gió: những hơi thở dài ngắn khác nhau, tròn vòng sau 24 giây
  const hoi = (t, p) => { const w = (TAU * t) / D; return kep(0.42 + 0.3 * Math.sin(w * 2 + p) + 0.2 * Math.sin(w * 3 + 1.7 + p) + 0.14 * Math.sin(w * 7 + 0.4)); };
  for (let c = 0; c < 2; c++) {
    const r = hat(11 + c), b = loc("dai", 300, 0.6), t2 = loc("thap", 900), la = loc("dai", 3100, 0.7), la2 = loc("thap", 4200), run = loc("thap", 7);
    let nau = 0;
    const x = nenOn(D, (t, i) => {
      const w = r() * 2 - 1, h = hoi(t, c * 0.5);
      nau = nau * 0.985 + w * 0.12;
      if (i % 64 === 0) b.set(230 + 330 * h, 0.6);
      // lá liễu: rất nhẹ, chỉ xào xạc khi hơi gió đủ mạnh
      const x2 = la2(la(w)) * h ** 3 * (0.6 + 6 * Math.abs(run(r() * 2 - 1)));
      return t2(b(nau)) * (0.25 + h) * 1.5 + x2 * 0.17;
    });
    ra[c].set(x);
  }
  const de = (seed, f, xung, cach, lech, to, bat) => {
    const r = hat(seed);
    for (const [tu, so] of bat) for (let k = 0, t = tu; k < so; k++, t += cach * (0.92 + r() * 0.2)) {
      const x = rong(xung * 0.03 + 0.02);
      for (let p = 0; p < xung; p++) for (let i = 0, a = giay(p * 0.029), n = giay(0.018); i < n; i++) {
        const u = i / n;
        x[a + i] += Math.sin((TAU * f * (1 - 0.012 * u) * i) / SR) * Math.sin(Math.PI * u) ** 2 * (0.6 + 0.2 * p);
      }
      dat(ra, x, t % D, to * (0.75 + 0.25 * r()), lech, true);
    }
  };
  de(5, 3950, 3, 0.82, -0.55, 0.05, [[1.2, 6], [9.4, 8], [18.9, 4]]);
  de(6, 3420, 4, 1.35, 0.7, 0.024, [[4.6, 5], [14.8, 6]]);
  return chuan(ra, -17, false);
}

/** Trong phòng: nến cháy, gỗ ấm, gió còn lại ngoài ô cửa tròn; lâu lâu bấc nến nổ lách tách. 20 giây, nối vòng. */
function phong() {
  const D = 20, ra = hai(D);
  for (let c = 0; c < 2; c++) {
    const r = hat(31 + c), tram = loc("dai", 150, 0.6), gio = loc("dai", 420, 0.8), lua = loc("dai", 620, 0.7), lay = loc("thap", 5);
    let nau = 0;
    ra[c].set(nenOn(D, (t) => {
      const w = r() * 2 - 1;
      nau = nau * 0.99 + w * 0.1;
      const h = 0.5 + 0.35 * Math.sin((TAU * t * 2) / D + c) + 0.15 * Math.sin((TAU * t * 5) / D);
      return tram(nau) * 0.3 + gio(nau) * h * 0.55 + lua(w) * 0.09 * (0.3 + 9 * Math.abs(lay(r() * 2 - 1)));
    }));
  }
  const r = hat(77);
  for (let t = 0.4; t < D; ) {
    const cum = r() < 0.3 ? 2 + Math.floor(r() * 3) : 1, lech = r() < 0.5 ? -0.5 : 0.45;
    for (let k = 0; k < cum; k++) dat(ra, xi(900 + r() * 2300, 2.2, 0.0012 + r() * 0.003, r, 0.0004), (t + k * (0.03 + r() * 0.07)) % D, 1.1 * (0.12 + r() ** 3), lech + r() * 0.2 - 0.1, true);
    t += 0.5 + r() * 2.1;
  }
  return chuan(ra, -19, false);
}

/* ---------- qua cửa ---------- */

/** Một bước chân: gót rồi mũi. da: lối lát đá; go: sàn gỗ. */
function buoc(nen, seed) {
  const r = hat(100 + seed), ra = hai(0.42), l = 0.12 * (seed % 2 ? 1 : -1), c = 1 + (r() - 0.5) * 0.14;
  if (nen === "da") {
    dat(ra, go([[92 * c, 0.03, 0.4], [184 * c, 0.02, 0.3]], 0.2, r), 0, 1, l);
    dat(ra, xi(620 * c, 0.9, 0.014, r, 0.003), 0, 1.5, l);
    dat(ra, xi(560 * c, 0.9, 0.018, r, 0.006), 0.085, 0.8, l);
    for (let k = 0; k < 9; k++) dat(ra, xi(1700 + r() * 1700, 1.4, 0.003 + r() * 0.004, r), 0.01 + r() * 0.13, 0.1 + 0.22 * r(), l + r() * 0.2);
  } else {
    dat(ra, go([[84 * c, 0.075, 1], [131 * c, 0.055, 0.55], [214 * c, 0.035, 0.28], [377 * c, 0.02, 0.1]], 0.4, r, 0.005), 0, 1, l);
    dat(ra, xi(420 * c, 0.8, 0.012, r, 0.004), 0, 0.6, l);
    dat(ra, go([[104 * c, 0.05, 0.4], [250 * c, 0.03, 0.14]], 0.25, r, 0.006), 0.1, 1, l);
  }
  return chuan(vang(ra, nen === "da" ? { dai: 0.18, uot: 0.07, toi: 1500 } : { dai: 0.45, uot: 0.2, toi: 1600 }), -15);
}

/** Cửa gỗ: then nhấc, bản lề rên khẽ 1,7 giây, chạm vách. Bản lề dính rồi trượt nên tiếng là một chuỗi cú giật nhỏ. */
function cua() {
  const r = hat(210), ra = hai(2.15);
  dat(ra, go([[340, 0.02, 0.8], [910, 0.009, 0.35], [1620, 0.006, 0.16]], 0.1, r, 0.001), 0, 0.16, 0.1);
  dat(ra, go([[260, 0.026, 0.7], [700, 0.01, 0.3]], 0.1, r, 0.001), 0.09, 0.15, 0.1);
  const D = 1.62, x = rong(D + 0.15), mo = [[272, 9, 1], [455, 13, 0.8], [742, 16, 0.42], [1180, 18, 0.16]].map(([f, q, g]) => [loc("dai", f, q), g]);
  const em = loc("thap", 1500);
  let ph = 0, giat = 0, lay = 0;
  for (let i = 0; i < x.length; i++) {
    const t = i / SR, u = t / D;
    lay = lay * 0.9994 + (r() - 0.5) * 0.02;
    // nhanh dần rồi chậm lại theo đà cánh cửa; giữa chừng khựng một nhịp
    const f = (19 + 46 * Math.sin(Math.PI * kep(u)) ** 1.4 - 17 * Math.exp(-(((u - 0.46) / 0.05) ** 2))) * (1 + lay);
    ph += f / SR;
    if (ph >= 1) { ph -= 1; giat = 0.55 + 0.45 * r(); } else giat *= 0.72;
    let y = 0;
    for (const [b, g] of mo) y += b(giat + (r() - 0.5) * 0.02) * g;
    x[i] = em(y) * Math.sin(Math.PI * kep(u)) ** 0.7 * (1 - 0.6 * Math.exp(-(((u - 0.46) / 0.05) ** 2)));
  }
  chuan([x], 0, false);
  dat(ra, x, 0.14, 0.42, 0.12);
  dat(ra, go([[96, 0.07, 1], [158, 0.05, 0.5], [283, 0.025, 0.2]], 0.35, r, 0.004), 1.72, 0.2, 0.25);
  return chuan(vang(ra, { dai: 0.6, uot: 0.24, toi: 1500 }), -17);
}

/** Một ngọn nến tự bắt lửa: hơi phụp mềm rồi lửa đứng yên. */
function nen(seed = 0) {
  const r = hat(300 + seed), ra = hai(0.6), x = rong(0.5), b = loc("thap", 1500, 0.8), c = loc("cao", 130), cao = [1, 1.16, 0.9, 1.28][seed % 4];
  for (let i = 0; i < x.length; i++) {
    const t = i / SR;
    if (i % 16 === 0) b.set((260 + 1500 * Math.exp(-t / 0.05)) * cao, 0.8);
    x[i] = c(b(r() * 2 - 1)) * (t < 0.03 ? muot(t / 0.03) : Math.exp(-(t - 0.03) / 0.085)) * (1 + 0.35 * Math.sin(TAU * 23 * t + seed));
  }
  dat(ra, x, 0, 1);
  dat(ra, go([[74 * cao, 0.05, 0.3]], 0.25, r, 0.015), 0, 1);
  for (let k = 0; k < 3; k++) dat(ra, xi(1500 + r() * 1500, 2, 0.002, r), 0.1 + r() * 0.3, 0.25 * r(), r() - 0.5);
  return chuan(vang(ra, { dai: 0.5, uot: 0.2, toi: 1800 }), -18);
}

/* ---------- bài ---------- */

/** Một lá chạm lá khác. */
const la = (r, tram = 1) => {
  const x = rong(0.05), a = xi((1500 + r() * 1300) * tram, 0.9, 0.0035 + r() * 0.002, r), b = xi((520 + r() * 160) * tram, 1.1, 0.008, r);
  for (let i = 0; i < x.length; i++) x[i] = (a[i] || 0) * 0.8 + (b[i] || 0) * 0.9;
  return x;
};
/** Tay miết trên bài hay khăn: hinh(u) là độ to theo quãng đi, pan đi theo tay. */
function miet(ra, luc, dai, hinh, f, to, r, pan = () => 0) {
  const b = loc("dai", f(0), 0.8), h = loc("thap", 3600), d = giay(luc), n = giay(dai);
  for (let i = 0; i < n && d + i < ra[0].length; i++) {
    const u = i / n;
    if (i % 32 === 0) b.set(f(u), 0.8);
    const v = h(b(r() * 2 - 1)) * hinh(u) * to, p = ((pan(u) + 1) * Math.PI) / 4;
    ra[0][d + i] += v * Math.cos(p);
    ra[1][d + i] += v * Math.sin(p);
  }
}
const em = (ra, f) => { for (const x of ra) { const l = loc("thap", f); for (let i = 0; i < x.length; i++) x[i] = l(x[i]); } return ra; };

/** Xào bài: đúng vòng tranh 1 giây 12 khung (nhấc xấp, lá đổ xuống từng lớp ở khung 5 tới 11, hai xấp khép lại). Bốn vòng không vòng nào giống nhau. */
function xao() {
  const ra = hai(4), r = hat(401);
  for (let v = 0; v < 4; v++) {
    const e = [1, 0.86, 0.95, 0.8][v];
    miet(ra, v + 0.03, 0.2, (u) => Math.sin(Math.PI * u) ** 2, (u) => 900 + 700 * u, 0.07 * e, r);
    const so = 17 + Math.floor(r() * 5);
    for (let k = 0; k < so; k++) {
      const u = (k + r() * 0.7) / so;
      dat(ra, la(r, 0.92 + 0.16 * u), v + 0.36 + 0.55 * u ** 0.9, e * (0.16 + 0.2 * Math.sin(Math.PI * u)) * (0.7 + 0.5 * r()), r() * 0.3 - 0.15, true);
    }
    dat(ra, go([[165, 0.022, 0.5], [310, 0.012, 0.25]], 0.12, r, 0.002), v + 0.93, 0.34 * e, 0, true);
    dat(ra, la(r, 0.8), v + 0.93, 0.32 * e, 0, true);
  }
  return chuan(em(ra, 4200), -18, false);
}

/** Đặt cả bộ xuống khăn: nặng tay, mềm, không vang. */
function datBo() {
  const r = hat(420), ra = hai(0.4);
  dat(ra, go([[104, 0.05, 1], [176, 0.03, 0.45]], 0.3, r, 0.004), 0, 1);
  dat(ra, xi(480, 0.7, 0.022, r, 0.003), 0, 1.3);
  dat(ra, la(r, 0.7), 0.012, 0.6);
  dat(ra, la(r, 0.8), 0.055, 0.3);
  return chuan(vang(em(ra, 2800), { dai: 0.35, uot: 0.12, toi: 1300 }), -14);
}

/** Vuốt bộ bài thành dải (0,98 giây) hay gom ngược lại (0,64 giây): lá rơi dày nhất ở giữa đường tay, tiếng đi theo tay. */
function dai(gom = false) {
  const D = gom ? 0.64 : 0.98, r = hat(gom ? 451 : 440), ra = hai(D + 0.25), s = gom ? -1 : 1, pan = (u) => s * (-0.6 + 1.2 * muot(u));
  miet(ra, 0, D, (u) => Math.sin(Math.PI * u) ** 1.3, (u) => 900 + 600 * Math.sin(Math.PI * u), 0.07, r, pan);
  const N = gom ? 22 : 30;
  for (let k = 0; k < N; k++) {
    // đảo hàm smoothstep: thời điểm tay đi được (k / N) quãng
    const y = (k + 0.5) / N, u = 0.5 - Math.sin(Math.asin(1 - 2 * y) / 3);
    dat(ra, la(r, 0.95 + 0.25 * u), u * D + r() * 0.006, 0.3 * (0.45 + 0.8 * r()), pan(u));
  }
  if (gom) { dat(ra, go([[150, 0.03, 0.7], [270, 0.016, 0.3]], 0.15, r, 0.003), D, 0.26, -0.6); dat(ra, la(r, 0.75), D, 0.35, -0.6); }
  return chuan(vang(em(ra, 4000), { dai: 0.35, uot: 0.1, toi: 1800 }), -16);
}

/** Khách rút một lá ra khỏi dải. */
function chon(seed = 0) {
  const r = hat(470 + seed), ra = hai(0.22);
  miet(ra, 0, 0.13, (u) => Math.sin(Math.PI * u ** 0.7) ** 1.5, (u) => 1100 + 900 * u, 0.24, r);
  dat(ra, la(r, 1), 0.105, 0.55);
  return chuan(vang(em(ra, 4200), { dai: 0.3, uot: 0.1, toi: 1800 }), -19);
}

/** Nguyệt đặt một lá xuống khăn. */
function datLa(seed = 0) {
  const r = hat(480 + seed), ra = hai(0.25), c = 1 + (r() - 0.5) * 0.16;
  dat(ra, go([[148 * c, 0.03, 0.9], [262 * c, 0.016, 0.35]], 0.2, r, 0.003), 0, 0.8);
  dat(ra, xi(700 * c, 0.8, 0.011, r, 0.002), 0, 1.1);
  dat(ra, la(r, 0.85), 0.004, 0.5);
  return chuan(vang(em(ra, 3200), { dai: 0.35, uot: 0.13, toi: 1500 }), -16);
}

/** Lật lá: gió lướt lúc lá quay (0,25 giây đầu), tới nửa vòng thì mặt lá chạm khăn. */
function lat(seed = 0) {
  const r = hat(500 + seed), ra = hai(0.6), c = 1 + (r() - 0.5) * 0.12;
  miet(ra, 0, 0.3, (u) => Math.sin(Math.PI * u ** 1.4) ** 2, (u) => (650 + 1500 * Math.sin(Math.PI * u)) * c, 0.6, r, (u) => 0.25 - 0.5 * u);
  dat(ra, la(r, 1.1 * c), 0.245, 0.75);
  dat(ra, go([[186 * c, 0.028, 0.8], [330 * c, 0.014, 0.3]], 0.15, r, 0.003), 0.262, 0.42);
  return chuan(vang(em(ra, 4600), { dai: 0.45, uot: 0.16, toi: 2200 }), -14);
}

/* ---------- nhạc bìa rừng: 48 giây, nối vòng, bốn hòa âm mỗi cái 12 giây ---------- */
const VONG = 48;
const HOA = [["D3", "A3", "F4", "C4"], ["A#2", "F3", "D4", "A3"], ["C3", "F3", "A3", "G4"], ["G2", "D3", "A#3", "F4"]];
const cao = (n) => { const [, a, o] = n.match(/^([A-G]#?)(\d)$/); return 440 * 2 ** ((["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].indexOf(a) - 9) / 12 + (+o - 4)); };
/** Trộn phần vang dư ở cuối vào đầu cho vòng liền. */
const khepVong = (ra, n) => ra.map((x) => { const y = x.slice(0, n); for (let i = n; i < x.length; i++) y[i - n] += x[i]; return y; });
/** Đệm: từng nốt dâng lên rất chậm, không nghe ra lúc bắt đầu, như ánh đèn trong nhà. */
function dem48() {
  const n = giay(VONG), ra = [new Float32Array(n), new Float32Array(n)], r = hat(77);
  HOA.forEach((ho, k) => ho.forEach((not, j) => {
    const f = cao(not), D = 17, m = giay(D), vao = k * 12 - 2.5 + j * 0.7, g0 = [0.9, 0.8, 0.5, 0.42][j];
    for (let c = 0; c < 2; c++) for (const [h, gh] of [[1, 1], [2, 0.34], [3, 0.12], [4, 0.05]]) {
      const w = (TAU * f * h * (1 + (c ? 1 : -1) * (0.0009 + 0.0005 * r()))) / SR, p = r() * TAU, wl = (TAU * (0.09 + 0.08 * r())) / SR, pl = r() * TAU;
      // sin tính bằng phép quay, độ to nội suy từng khúc 64 mẫu: nhanh hơn gọi Math.sin cho từng mẫu cả chục lần
      const muc = (i) => muot(i / SR / 5) * (1 - muot((i / SR - 9.5) / 7.5)) * g0 * gh * (0.78 + 0.22 * Math.sin(wl * i + pl));
      const cw = Math.cos(w), sw = Math.sin(w), kenh = ra[c];
      let s = Math.sin(p), co = Math.cos(p), j = (((giay(vao)) % n) + n) % n;
      for (let i = 0; i < m; i += 64) {
        const e0 = muc(i), de = (muc(i + 64) - e0) / 64;
        for (let q = 0; q < 64; q++) {
          kenh[j] += s * (e0 + de * q);
          [s, co] = [s * cw + co * sw, co * cw - s * sw];
          if (++j === n) j = 0;
        }
      }
    }
  }));
  return ra;
}
/** Sáo trúc xa: [giây, [nốt, dài]…]; mỗi câu là một hơi, nốt nối nhau bằng luyến. */
const CAU = [
  [3, [["A4", 1.7], ["C5", 0.55], ["D5", 2.9]]], [15.2, [["D5", 1.1], ["C5", 0.6], ["A4", 0.8], ["G4", 3]]],
  [27.4, [["G4", 0.9], ["A4", 0.55], ["C5", 3]]], [39, [["A4", 1], ["G4", 0.65], ["F4", 0.7], ["D4", 3.2]]],
];
function sao48() {
  const n = giay(VONG), ra = [new Float32Array(n), new Float32Array(n)], r = hat(303);
  for (const [luc, cau] of CAU) {
    const het = cau.reduce((s, [, d]) => s + d, 0), x = rong(het + 0.6), h1 = loc("dai", 900, 1.4), h2 = loc("cao", 1800), b = loc("thap", 2600);
    let ph = 0, lf = Math.log2(cao(cau[0][0])) - 0.07, nay = 0, hoi = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / SR;
      let a = 0, k = 0;
      while (k < cau.length - 1 && t >= a + cau[k][1]) a += cau[k++][1];
      const trong = t - a, dich = Math.log2(cao(cau[k][0]));
      lf += (dich - lf) * (1 - Math.exp(-1 / SR / 0.035));
      nay += (muot((trong - 0.45) / 0.9) - nay) * (1 - Math.exp(-1 / SR / 0.05));
      const f = 2 ** (lf + nay * 0.0065 * Math.sin(TAU * 4.7 * t));
      ph += (TAU * f) / SR;
      // hơi nhẹ đi một chút ở chỗ luyến; làm mượt để không lụp bụp
      hoi += ((k && trong < 0.07 ? 0.78 : 1) - hoi) * (1 - Math.exp(-1 / SR / 0.03));
      const to = muot(t / 0.16) * (1 - muot((t - het + 0.75) / 1.2)) * hoi * (0.9 + 0.1 * nay * Math.sin(TAU * 4.7 * t + 1));
      const o = r() * 2 - 1;
      if (i % 128 === 0) h1.set(f, 3);
      x[i] = b(Math.sin(ph) + 0.2 * Math.sin(2 * ph) + 0.09 * Math.sin(3 * ph) + 0.55 * h1(o) + 0.012 * h2(o)) * to;
    }
    dat(ra, x, luc, 1, 0.25, true);
  }
  return ra;
}
const nhacVong = (ra) => khepVong(vang(ra, { dai: 3.2, uot: 0.42, toi: 1900, duoi: 4 }), giay(VONG));
/** Đệm và sáo, trộn lại. */
function nhac() {
  const a = nhacVong(dem48()), b = nhacVong(sao48());
  chuan(a, -6, false); chuan(b, -7, false);
  return a.map((x, c) => x.map((v, i) => v * 0.7 + b[c][i] * 0.75));
}

/* ---------- xuất tệp ---------- */

/** Độ to của từng tiếng so với nhau (dB), trộn sẵn vào tệp; web chỉ phát. */
const MUC = { rung: 0, phong: -2, cua: 6, buocDa: 3, buocGo: -1, nen: 5, xao: 7, datBo: 3, trai: 9, gom: 6, chon: 5, datLa: 5, lat: 2, nhac: -11 };
/** Mỗi tệp là một dải nhiều tiếng nối nhau; mỗi tiếng có vài biến thể [mẫu, to nhỏ riêng]. Tệp vào nhà tải trước, tệp bài tải sau. */
const DAI = {
  vao_nha: {
    buocDa: [1, 0.9, 0.95, 0.8].map((g, i) => [buoc("da", i), g]),
    buocGo: [1, 0.75, 0.5].map((g, i) => [buoc("go", i), g]),
    cua: [[cua(), 1]],
    nen: [0.9, 0.78, 0.66, 0.54].map((g, i) => [nen(i), g]),
  },
  bai: {
    xao: [[xao(), 1]],
    datBo: [[datBo(), 1]],
    trai: [[dai(false), 1]],
    gom: [[dai(true), 1]],
    chon: [0, 1, 2].map((i) => [chon(i), 1]),
    datLa: [0, 1, 2].map((i) => [datLa(i), 1]),
    lat: [0, 1, 2].map((i) => [lat(i), 1]),
  },
};
/** Nền và vòng xào lặp mãi: hai đầu nối thêm một khúc của chính nó, nên điểm lặp vẫn liền dù bộ giải mã mp3 có lệch vài mili giây. */
const NOI = 0.15;
const LAP = new Set(["xao"]);
const HO = 0.12;

const goc = fileURLToPath(new URL("..", import.meta.url));
mkdirSync(`${goc}public/assets/tieng`, { recursive: true });

function ghi(ten, [l, r], kbps) {
  const b = new Float32Array(l.length * 2);
  for (let i = 0; i < l.length; i++) { b[i * 2] = l[i]; b[i * 2 + 1] = r[i]; }
  const ra = `${goc}public/assets/tieng/${ten}.mp3`;
  const p = spawnSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-", "-map_metadata", "-1", "-fflags", "+bitexact", "-c:a", "libmp3lame", "-b:a", `${kbps}k`, ra], { input: Buffer.from(b.buffer) });
  if (p.status !== 0) throw new Error(`ffmpeg: ${p.error ?? p.stderr}`);
  console.log(`${ten}.mp3`, (l.length / SR).toFixed(1), "giây,", Math.round(statSync(ra).size / 1024), "KB");
}
const to = (ra, k) => ra.map((x) => x.map((v) => v * k));
/** Thêm NOI giây của chính vòng lặp vào hai đầu. */
const vong = (ra) => ra.map((x) => { const p = giay(NOI); return Float32Array.from([...x.subarray(-p), ...x, ...x.subarray(0, p)]); });
/** Bỏ phần đuôi vang đã tắt hẳn. */
const cat = (ra) => {
  let n = ra[0].length;
  while (n > 1 && Math.abs(ra[0][n - 1]) < 3e-4 && Math.abs(ra[1][n - 1]) < 3e-4) n--;
  return ra.map((x) => x.subarray(0, n));
};
const so3 = (x) => Math.round(x * 1000) / 1000;

const bang = { noi: NOI, nen: {}, tieng: {} };
for (const [ten, lam] of Object.entries({ rung, phong, nhac })) {
  const x = to(lam(), db(MUC[ten]));
  bang.nen[ten] = x[0].length / SR;
  ghi(ten, vong(x), ten === "nhac" ? 64 : 48);
}
for (const [tep, cac] of Object.entries(DAI)) {
  const khuc = [];
  let luc = HO;
  for (const [ten, bien] of Object.entries(cac)) {
    bang.tieng[ten] = { tep, bien: [] };
    for (const [x, g] of bien) {
      const lap = LAP.has(ten), y = to(lap ? vong(x) : cat(x), db(MUC[ten]) * g);
      bang.tieng[ten].bien.push([so3(luc + (lap ? NOI : 0)), so3(lap ? x[0].length / SR : y[0].length / SR)]);
      khuc.push([luc, y]);
      luc += y[0].length / SR + HO;
    }
  }
  const ra = [rong(luc), rong(luc)];
  for (const [t, y] of khuc) for (let c = 0; c < 2; c++) ra[c].set(y[c], giay(t));
  ghi(tep, ra, 64);
}
writeFileSync(`${goc}src/data/am_thanh.json`, JSON.stringify(bang, null, 2) + "\n");
