#!/usr/bin/env node
'use strict';
/* ============================================================
   VẼ BẢN PHÁC THẢO "CÔ GÁI ÔM HOA GIỮA ĐÀ LẠT"
   Chạy:  node tools/ve-phac-thao.js
   Kết quả: phac-thao.html (cảnh hoàng hôn bên hồ) và phac-thao-la-mozza.html (cảnh sân hiên La Mozza),
            mỗi file mở offline được

   Toàn bộ tranh là SVG sinh từ code, không dùng ảnh.
   Muốn chỉnh: sửa toạ độ / màu trong các hàm bên dưới rồi chạy lại.
   ============================================================ */
const fs = require('fs');
const path = require('path');

const W = 900, H = 1280;
const INK = '#3B4560';
const GAI = { x: 425, y: 350, s: 1.12 }; // vị trí + cỡ cô gái trong tranh
// Nét mặt: true = vẽ mắt, chân mày, mũi, môi theo ảnh owner gửi ngày 01/12.
//          false = mặt cũ không vẽ mắt (chỉ má hồng và nụ cười nhỏ).
const NET_MAT = false;
const MT = { x: 250, y: 522 }; // mặt trời lặn, vừa chạm dãy núi bên trái

/* ---------- số ngẫu nhiên có hạt giống (để lần nào vẽ cũng ra y hệt) ---------- */
let seed = 20261122;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const R = (a, b) => a + (b - a) * rnd();
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const f = (n) => Math.round(n * 10) / 10;
const g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));

/* ---------- chuyển động ----------
   lac(...) bọc một phần tranh để nó đung đưa quanh điểm (ox, oy).
   a: biên độ (độ), d: lệch pha (giây), t: chu kỳ (4 hoặc 2 giây để vòng lặp 4 giây khép kín).
   Chỉ chạy khi thẻ <svg> có lớp "dong" (tools/lam-gif.js bật lớp này để chụp GIF).
   Dùng bộ số ngẫu nhiên riêng (R2) để không làm xê dịch bố cục đã vẽ. */
let seed2 = 99;
const R2 = (a, b) => { seed2 = (Math.imul(seed2, 1664525) + 1013904223) >>> 0; return a + (b - a) * (seed2 / 4294967296); };
const lacMo = (ox, oy, a, d = 0, t = 4) => `<g class="lac" style="transform-origin:${f(ox)}px ${f(oy)}px;--a:${a}deg;--d:${f(-d)}s;--t:${t}s">`;
const lac = (inner, ox, oy, a, d = 0, t = 4) => lacMo(ox, oy, a, d, t) + inner + '</g>';

/* ---------- hình học ---------- */
function smoothClosed(pts) {
  const n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M${f(m0[0])},${f(m0[1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i], m = mid(p, pts[(i + 1) % n]);
    d += `Q${f(p[0])},${f(p[1])} ${f(m[0])},${f(m[1])}`;
  }
  return d + 'Z';
}
function smoothOpen(pts) {
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], q = pts[i + 1];
    const m = i === pts.length - 2 ? q : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    d += `Q${f(p[0])},${f(p[1])} ${f(m[0])},${f(m[1])}`;
  }
  return d;
}
function blob(cx, cy, rx, ry, n = 10, j = 0.15, rot = 0) {
  const pts = [];
  const c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + R(-j, j);
    const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return smoothClosed(pts);
}
const cubic = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
};

/* ============================================================
   NỀN: TRỜI, NÚI, ĐỒI THÔNG, HỒ
   ============================================================ */
const DINH = [[694, 50], [812, 45]]; // hai đỉnh LangBiang
const langbiang = (x) => 562 - 122 * g(x, DINH[0][0], DINH[0][1]) - 100 * g(x, DINH[1][0], DINH[1][1]) - 36 * g(x, 750, 150)
  - 26 * g(x, 180, 230) - 14 * g(x, 430, 130) + 3 * Math.sin(x / 23);
const ridge2 = (x) => 604 + 15 * Math.sin(x / 95 + 1) + 8 * Math.sin(x / 41 + 2) - 26 * g(x, 110, 150) - 16 * g(x, 830, 120);
const doi3T = (x) => 642 + 96 * (1 - g(x, 0, 330)) + 6 * Math.sin(x / 37);
const doi3P = (x) => 656 + 88 * (1 - g(x, 900, 300)) + 6 * Math.sin(x / 31 + 1);
const HO_Y = 744;
const dongCo = (x) => 874 - 20 * Math.sin(x / 170 + 0.6) + 5 * Math.sin(x / 47) + 24 * g(x, 450, 260);

function doi(fn, bottom, fill, extra = '') {
  let d = `M-12,${f(fn(-12))}`;
  for (let x = 0; x <= W + 12; x += 10) d += `L${x},${f(fn(x))}`;
  d += `L${W + 12},${bottom}L-12,${bottom}Z`;
  return `<path d="${d}" fill="${fill}" ${extra}/>`;
}

function thongXa(fn, x0, x1, hMin, hMax, fill) {
  let d = '';
  for (let x = x0; x < x1; x += R(7, 15)) {
    const y = fn(x) + 2, h = R(hMin, hMax), w = h * 0.28;
    d += `M${f(x - w)},${f(y)}L${f(x - w * 0.5)},${f(y - h * 0.45)}L${f(x - w * 0.75)},${f(y - h * 0.45)}`
      + `L${f(x)},${f(y - h)}L${f(x + w * 0.75)},${f(y - h * 0.45)}L${f(x + w * 0.5)},${f(y - h * 0.45)}L${f(x + w)},${f(y)}Z`;
  }
  return `<path d="${d}" fill="${fill}"/>`;
}

function thongVua(x, y, h, la, la2, than) {
  let s = `<path d="M${f(x)},${f(y)}L${f(x)},${f(y - h * 0.8)}" stroke="${than}" stroke-width="${f(Math.max(1.4, h * 0.035))}" stroke-linecap="round"/>`;
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const cy = y - h * (0.95 - t * 0.42), rx = h * (0.09 + t * 0.11), ry = h * 0.085;
    s += `<path d="${blob(x + R(-1, 1) * h * 0.03, cy, rx, ry, 7, 0.2)}" fill="${i % 2 ? la2 : la}"/>`;
  }
  return s;
}

function rungThong(fn, x0, x1, n, la, la2, than) {
  const cay = [];
  for (let i = 0; i < n; i++) {
    const x = R(x0, x1);
    const y = Math.min(HO_Y - 2, fn(x) + R(6, 70));
    cay.push([x, y, R(30, 52) * (0.75 + (y - 640) / 260)]);
  }
  cay.sort((a, b) => a[1] - b[1]);
  return cay.map(([x, y, h]) => thongVua(x, y, h, la, la2, than)).join('');
}

function thongLon(x, y, h, lean = 0) {
  const topX = x + lean, topY = y - h, w = h * 0.028;
  let s = `<path class="n" d="M${f(x - w)},${f(y)}L${f(topX - w * 0.25)},${f(topY + h * 0.1)}L${f(topX + w * 0.25)},${f(topY + h * 0.1)}L${f(x + w)},${f(y)}Z" fill="#33252E"/>`;
  // vài vệt vỏ cây
  for (let i = 0; i < 5; i++) {
    const yy = y - h * R(0.05, 0.42);
    s += `<path class="nm" d="M${f(x + R(-w, w) * 0.5)},${f(yy)}l${f(R(-1, 1))},${f(-R(8, 16))}"/>`;
  }
  // tán thông ba lá: từng tầng cành vươn ngang, đầu cành là một đệm lá có kim tua tủa
  const tx = (k) => x + lean * (1 - k);
  const tan = (cx, cy, rx, ry, fill) => {
    let p = '';
    for (let j = 0; j < 6; j++) {
      const q = (j / 5 - 0.5) * 2;
      p += kim(cx + q * rx * 0.88, cy - ry * 0.5 * (1 - q * q * 0.7), h * 0.036, -90 + q * 38, 62, 9, '#1D2530');
    }
    p += `<path class="n nh" d="${blob(cx, cy, rx, ry, 13, 0.16)}" fill="${fill}"/>`;
    p += `<path d="${blob(cx - rx * 0.2, cy - ry * 0.5, rx * 0.4, ry * 0.16, 8, 0.2)}" fill="#E08A45" opacity=".5"/>`;
    for (let j = 0; j < 4; j++) {
      const q = (j / 3 - 0.5) * 2;
      p += kim(cx + q * rx * 0.7, cy + ry * 0.7, h * 0.026, 90 + q * 30, 55, 6, '#1D2530');
    }
    return p;
  };
  const tiers = 6;
  let canh = '', dem = '';
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const k = 0.05 + t * 0.44;
    const side = i === 0 ? 0 : (i % 2 ? 1 : -1);
    const rx = h * (0.07 + t * 0.075) * R(0.9, 1.12), ry = h * 0.034 * R(0.92, 1.2);
    const cx = tx(k) + side * rx * 0.62, cy = topY + h * k;
    canh += `<path d="M${f(tx(k + 0.06))},${f(cy + h * 0.06)} Q${f((tx(k) + cx) / 2)},${f(cy + ry * 1.4)} ${f(cx)},${f(cy)}" stroke="#33252E" stroke-width="${f(h * 0.011)}" fill="none" stroke-linecap="round"/>`;
    dem += tan(cx, cy, rx, ry, i % 2 ? '#303A47' : '#28313E');
    if (i > 0) {
      const rx2 = rx * R(0.5, 0.68), cx2 = tx(k + 0.04) - side * rx2 * 0.95, cy2 = cy + h * 0.045;
      canh += `<path d="M${f(tx(k + 0.09))},${f(cy2 + h * 0.05)} Q${f((tx(k) + cx2) / 2)},${f(cy2 + ry)} ${f(cx2)},${f(cy2)}" stroke="#33252E" stroke-width="${f(h * 0.009)}" fill="none" stroke-linecap="round"/>`;
      dem += tan(cx2, cy2, rx2, ry * 0.85, i % 2 ? '#28313E' : '#303A47');
    }
  }
  return s + canh + dem;
}

function may(cx, cy, w, op = 0.8, mau = '#FFFFFF') {
  let s = `<g class="troi" style="--d:${f(-R2(0, 4))}s;--dx:${f(R2(4, 9))}px"><g opacity="${op}" fill="${mau}">`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${f(w * 0.5)}" ry="${f(w * 0.09)}"/>`;
  s += `<ellipse cx="${f(cx - w * 0.18)}" cy="${f(cy - w * 0.07)}" rx="${f(w * 0.2)}" ry="${f(w * 0.1)}"/>`;
  s += `<ellipse cx="${f(cx + w * 0.1)}" cy="${f(cy - w * 0.1)}" rx="${f(w * 0.24)}" ry="${f(w * 0.12)}"/>`;
  s += `<ellipse cx="${f(cx + w * 0.3)}" cy="${f(cy - w * 0.04)}" rx="${f(w * 0.14)}" ry="${f(w * 0.07)}"/>`;
  return s + '</g></g>';
}

function nhaTho(x, y) {
  // Nhà thờ nhỏ có tháp chuông, nhìn từ xa
  return `<g transform="translate(${x},${y})">
    <path class="nx" fill="#E8B79A" d="M-4,0 L-4,-17 L26,-17 L26,0 Z"/>
    <path class="nx" fill="#6E3644" d="M-7,-17 L11,-29 L29,-17 Z"/>
    <path class="nx" fill="#E8B79A" d="M-15,0 L-15,-34 L-4,-34 L-4,0 Z"/>
    <path class="nx" fill="#6E3644" d="M-17,-34 L-9.5,-56 L-2,-34 Z"/>
    <path d="M-9.5,-56 v-9 M-12.5,-62 h6" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M-9.5,-27 v6 M3,-11 v6 M11,-11 v6 M19,-11 v6" stroke="#FFE07A" stroke-width="2.2" stroke-linecap="round"/>
  </g>`;
}
function bietThu(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})">
    <path class="nx" fill="#E3B196" d="M0,0 L0,-11 L22,-11 L22,0 Z"/>
    <path class="nx" fill="#6E3644" d="M-3,-11 L5,-21 L19,-21 L25,-11 Z"/>
    <path class="nx" fill="#6E3644" d="M15,-21 v-6 h4 v6"/>
    <path d="M6,-7 v4 M15,-7 v4" stroke="#FFE07A" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

/* ---------- lá thông tiền cảnh ---------- */
function kim(cx, cy, r, dir, spread, n, col) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (dir + R(-spread, spread)) * Math.PI / 180;
    const l = r * R(0.65, 1.1);
    d += `M${f(cx)},${f(cy)}L${f(cx + Math.cos(a) * l)},${f(cy + Math.sin(a) * l)}`;
  }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>`;
}
function canhThong(pts, w, fans) {
  // pts: đường đi của cành; fans: số chùm lá dọc cành
  let s = `<path d="${smoothOpen(pts)}" fill="none" stroke="#2E2230" stroke-width="${w}" stroke-linecap="round"/>`;
  const n = pts.length;
  for (let i = 0; i < fans; i++) {
    const t = 0.25 + 0.75 * (i / (fans - 1 || 1));
    const idx = Math.min(n - 2, Math.floor(t * (n - 1)));
    const lt = t * (n - 1) - idx;
    const x = pts[idx][0] + (pts[idx + 1][0] - pts[idx][0]) * lt;
    const y = pts[idx][1] + (pts[idx + 1][1] - pts[idx][1]) * lt;
    const dir = Math.atan2(pts[idx + 1][1] - pts[idx][1], pts[idx + 1][0] - pts[idx][0]) * 180 / Math.PI;
    s += kim(x, y, R(34, 48), dir + pick([-55, 50, 0, -30, 35]), 62, 20, '#1C2A2C');
    s += kim(x + R(-6, 6), y + R(-6, 6), R(26, 38), dir + pick([-40, 40, 10]), 70, 14, '#2F4543');
  }
  return s;
}

/* ---------- hoa cỏ ---------- */
function la(x, y, len, rot, fill) {
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`
    + `<path class="n" fill="${fill}" d="M0,0 C${f(len * 0.3)},${f(-len * 0.38)} ${f(len * 0.78)},${f(-len * 0.3)} ${f(len)},0 C${f(len * 0.78)},${f(len * 0.3)} ${f(len * 0.3)},${f(len * 0.38)} 0,0Z"/>`
    + `<path class="nm" d="M${f(len * 0.08)},0 L${f(len * 0.9)},0"/></g>`;
}
const TU_CAU = {
  xanh: ['#A9C4EE', '#8FB0E4', '#C2D5F5', '#7B9FD9'],
  tim: ['#C9BDEB', '#B3A3E0', '#DAD0F3', '#9F8FD4'],
  hong: ['#F3C6D6', '#EBAFC5', '#F9DCE6', '#DF98B4'],
  trang: ['#E6EEF9', '#D3E0F4', '#F4F8FD', '#BFD0EC'],
};
function tuCau(cx, cy, r, pal) {
  let s = `<path class="n" d="${blob(cx, cy, r, r * 0.86, 12, 0.1)}" fill="${pal[1]}"/>`;
  const n = Math.round(r * r / 52);
  for (let i = 0; i < n; i++) {
    const a = R(0, 6.283), d = Math.sqrt(rnd()) * r * 0.8;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.86;
    s += `<use href="#h4" transform="translate(${f(x)},${f(y)}) rotate(${Math.round(R(0, 90))}) scale(${f(R(0.85, 1.3))})" fill="${pick(pal)}"/>`;
  }
  return s;
}
function daQuy(x, y, s, rot) {
  return `<use href="#dq" transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)})"/>`;
}

/* ============================================================
   ĐOÁ HOA: lily xanh, hồng kem, hồng môn xanh, hoa sao nhỏ
   ============================================================ */
function lily(x, y, size, rot, mau = 'xanh') {
  // lily kép: hai tầng sáu cánh mép lượn + cụm cánh nhỏ ở tâm
  const petal = (len, w, k) =>
    `M0,0 C${f(w * 0.55)},${f(-len * 0.06)} ${f(w * 1.08)},${f(-len * 0.28)} ${f(w * 0.96)},${f(-len * 0.5)}`
    + ` C${f(w * 1.12)},${f(-len * 0.62)} ${f(w * 0.7)},${f(-len * 0.8)} ${f(w * 0.4)},${f(-len * 0.88)}`
    + ` Q${f(w * 0.2 + k)},${f(-len * 1.06)} ${f(k)},${f(-len)}`
    + ` Q${f(-w * 0.2 + k)},${f(-len * 1.04)} ${f(-w * 0.42)},${f(-len * 0.87)}`
    + ` C${f(-w * 0.74)},${f(-len * 0.78)} ${f(-w * 1.14)},${f(-len * 0.6)} ${f(-w * 0.94)},${f(-len * 0.48)}`
    + ` C${f(-w * 1.06)},${f(-len * 0.28)} ${f(-w * 0.55)},${f(-len * 0.06)} 0,0Z`;
  const M = mau === 'xanh'
    ? { ngoai: 'url(#cx2)', trong: 'url(#cx1)', tam: '#E8F4FD', gan: '#F3FAFF' }
    : { ngoai: 'url(#ct2)', trong: 'url(#ct1)', tam: '#FFFDF0', gan: '#DCE5EF' };
  let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`;
  for (const [off, k, wk, fill] of [[30, 1, 0.31, M.ngoai], [0, 0.9, 0.33, M.trong]]) {
    for (let i = 0; i < 6; i++) {
      const a = off + i * 60 + R(-6, 6);
      const len = size * k * R(0.93, 1.05), w = size * wk;
      s += `<g transform="rotate(${f(a)})"><path class="nf" d="${petal(len, w, R(-2, 2))}" fill="${fill}"/>`
        + `<path d="M0,${f(-len * 0.16)} Q${f(w * 0.12)},${f(-len * 0.5)} 0,${f(-len * 0.86)}" fill="none" stroke="${M.gan}" stroke-width="1.5" stroke-linecap="round" opacity=".9"/></g>`;
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = 14 + i * 72 + R(-8, 8), len = size * R(0.4, 0.5), w = size * 0.17;
    s += `<g transform="rotate(${f(a)})"><path class="nf" d="${petal(len, w, 0)}" fill="${M.tam}"/></g>`;
  }
  s += `<circle r="${f(size * 0.07)}" fill="#F6E7B4" stroke="#5B7BA6" stroke-width=".8"/>`;
  return s + '</g>';
}
function rose(x, y, r, rot) {
  // hồng kem: viền ngoài năm cánh, bên trong là các lớp cánh xếp so le
  let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`;
  const vien = [];
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * 6.2832, k = 1 + 0.06 * Math.cos(5 * a);
    vien.push([Math.cos(a) * r * k, Math.sin(a) * r * k]);
  }
  s += `<path class="nf" d="${smoothClosed(vien)}" fill="#FFFDF5"/>`;
  for (const [k, fill, n, off] of [[0.8, '#FFFAEA', 3, 20], [0.6, '#FBF3DA', 3, 80], [0.4, '#F7EAC6', 2, 140], [0.22, '#F1DFAE', 2, 30]]) {
    const rr = r * k;
    s += `<circle r="${f(rr)}" fill="${fill}"/>`;
    for (let i = 0; i < n; i++) {
      const a0 = (off + i * (360 / n)) * Math.PI / 180, a1 = a0 + (360 / n - 24) * Math.PI / 180;
      s += `<path class="nk" d="M${f(Math.cos(a0) * rr)},${f(Math.sin(a0) * rr)} A${f(rr)},${f(rr)} 0 0 1 ${f(Math.cos(a1) * rr * 0.84)},${f(Math.sin(a1) * rr * 0.84)}"/>`;
    }
  }
  s += `<path class="nk" d="M${f(-r * 0.08)},${f(r * 0.03)} q${f(r * 0.08)},${f(-r * 0.2)} ${f(r * 0.2)},${f(-r * 0.05)}"/>`;
  return s + '</g>';
}
function hongMon(x, y, s, rot) {
  // hoa hồng môn nhuộm xanh: mo hình tim + lõi kem
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`
    + `<path class="nf" fill="url(#cx1)" d="M0,0 C${f(-s * 0.35)},${f(s * 0.35)} ${f(-s * 0.95)},${f(s * 0.05)} ${f(-s * 0.8)},${f(-s * 0.5)}`
    + ` C${f(-s * 0.65)},${f(-s * 0.95)} ${f(-s * 0.2)},${f(-s * 1.1)} 0,${f(-s * 1.38)}`
    + ` C${f(s * 0.2)},${f(-s * 1.1)} ${f(s * 0.65)},${f(-s * 0.95)} ${f(s * 0.8)},${f(-s * 0.5)}`
    + ` C${f(s * 0.95)},${f(s * 0.05)} ${f(s * 0.35)},${f(s * 0.35)} 0,0Z"/>`
    + `<path d="M${f(-s * 0.55)},${f(-s * 0.3)} C${f(-s * 0.5)},${f(-s * 0.7)} ${f(-s * 0.2)},${f(-s * 0.92)} ${f(-s * 0.04)},${f(-s * 1.2)}" fill="none" stroke="#EAF5FD" stroke-width="2.6" stroke-linecap="round" opacity=".95"/>`
    + `<path d="M0,${f(-s * 0.12)} L0,${f(-s * 1.2)} M0,${f(-s * 0.3)} Q${f(s * 0.4)},${f(-s * 0.4)} ${f(s * 0.62)},${f(-s * 0.62)} M0,${f(-s * 0.3)} Q${f(-s * 0.4)},${f(-s * 0.4)} ${f(-s * 0.62)},${f(-s * 0.62)}" fill="none" stroke="#7FAFDD" stroke-width="1" stroke-linecap="round" opacity=".8"/>`
    + `<path d="M0,${f(-s * 0.08)} Q${f(s * 0.14)},${f(-s * 0.42)} ${f(s * 0.08)},${f(-s * 0.74)}" fill="none" stroke="#5B7BA6" stroke-width="${f(s * 0.2 + 2)}" stroke-linecap="round"/>`
    + `<path d="M0,${f(-s * 0.08)} Q${f(s * 0.14)},${f(-s * 0.42)} ${f(s * 0.08)},${f(-s * 0.74)}" fill="none" stroke="#F8EDC4" stroke-width="${f(s * 0.2)}" stroke-linecap="round"/>`
    + '</g>';
}
function tulip(x, y, s, rot) {
  // nụ tulip trắng
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`
    + `<path class="nf" fill="url(#ct1)" d="M0,0 C${f(-s * 0.55)},${f(-s * 0.1)} ${f(-s * 0.62)},${f(-s * 0.8)} ${f(-s * 0.14)},${f(-s * 1.28)} Q0,${f(-s * 1.02)} ${f(s * 0.14)},${f(-s * 1.28)} C${f(s * 0.62)},${f(-s * 0.8)} ${f(s * 0.55)},${f(-s * 0.1)} 0,0Z"/>`
    + `<path class="nk" d="M${f(-s * 0.14)},${f(-s * 1.22)} Q${f(s * 0.06)},${f(-s * 0.6)} 0,${f(-s * 0.06)} M${f(s * 0.14)},${f(-s * 1.22)} Q${f(s * 0.34)},${f(-s * 0.6)} ${f(s * 0.14)},${f(-s * 0.1)}"/>`
    + '</g>';
}
function cumSao(x, y, n, spread) {
  // chùm hoa sao xanh nhỏ: vài nụ + các bông năm cánh
  let s = '';
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + R(-0.5, 0.5), d = spread * (i === 0 ? 0.1 : R(0.55, 1));
    pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
  }
  s += `<path d="${pts.map((p) => `M${f(x)},${f(y)}L${P(p)}`).join('')}" stroke="#7FA98A" stroke-width="1.2" fill="none"/>`;
  for (let i = 0; i < 3; i++) {
    const a = R(0, 6.2832), d = spread * R(0.9, 1.25);
    s += `<ellipse cx="${f(x + Math.cos(a) * d)}" cy="${f(y + Math.sin(a) * d)}" rx="2.6" ry="3.8" transform="rotate(${f(R(0, 180))} ${f(x + Math.cos(a) * d)} ${f(y + Math.sin(a) * d)})" fill="#B9D3C4" stroke="#5B7BA6" stroke-width=".7"/>`;
  }
  for (const p of pts) s += hoaSao(p[0], p[1], R(1.1, 1.45), R(0, 72));
  return s;
}
function ren(x, y, r, rot) {
  return `<use href="#ren" transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(r / 7)})"/>`;
}
function hatDa(x, y, r) {
  // hạt đá nhỏ đính trên cánh hoa
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#E4F6FF" stroke="#6FB2DA" stroke-width=".8"/><circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.35)}" fill="#FFFFFF"/>`;
}
function hoaSao(x, y, s, rot) {
  return `<use href="#sao5" transform="translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)})"/>`;
}
function lapLanh(x, y, r) {
  const k = r * 0.22;
  return `<path class="ll" style="animation-delay:${f(R(0, 3.2))}s" d="M${f(x)},${f(y - r)} Q${f(x + k)},${f(y - k)} ${f(x + r)},${f(y)} Q${f(x + k)},${f(y + k)} ${f(x)},${f(y + r)} Q${f(x - k)},${f(y + k)} ${f(x - r)},${f(y)} Q${f(x - k)},${f(y - k)} ${f(x)},${f(y - r)}Z"/>`;
}

/* Toạ độ đoá hoa (theo hệ của cô gái): tay cầm ở T, tâm bông ở F */
const BO = (() => {
  const T = [-13, 351], F = [98, 226];
  const len = Math.hypot(F[0] - T[0], F[1] - T[1]);
  const u = [(F[0] - T[0]) / len, (F[1] - T[1]) / len];
  const v = [-u[1], u[0]];
  const bp = (a, b) => [F[0] + a * u[0] + b * v[0], F[1] + a * u[1] + b * v[1]];
  const goc = Math.atan2(u[0], -u[1]) * 180 / Math.PI; // góc để "hướng lên" trùng trục bó hoa
  return { T, F, u, v, bp, goc, len };
})();
const P = (pt) => `${f(pt[0])},${f(pt[1])}`;

function boHoa() {
  const { T, bp, goc, u, v } = BO;
  const Tl = [T[0] - 9 * v[0], T[1] - 9 * v[1]], Tr = [T[0] + 9 * v[0], T[1] + 9 * v[1]];
  const gocV = Math.atan2(v[1], v[0]);
  // hướng (độ) của vectơ (a,b) trong hệ bó hoa, để xoay lá chĩa ra ngoài
  const huong = (a, b) => Math.atan2(a * u[1] + b * v[1], a * u[0] + b * v[0]) * 180 / Math.PI;
  const cham = (d, w = 6, gap = 8.5) => `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${w}" stroke-dasharray="0.1 ${gap}" stroke-linecap="round"/>`;
  let s = '<g id="bo-hoa">';

  // --- cán hoa (nằm gọn trong bàn tay)
  s += `<path d="M${P(T)} L-30,370" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>`;
  s += `<path d="M${P(T)} L-30,370" stroke="#F1F6FA" stroke-width="14" stroke-linecap="round"/>`;

  // --- giấy gói phía sau: hai lớp xoè như quạt, mép ren vỏ sò
  const sau = `M${P(Tl)} L${P(bp(18, -124))} Q${P(bp(58, -94))} ${P(bp(112, -84))} Q${P(bp(114, -38))} ${P(bp(148, 2))} Q${P(bp(110, 44))} ${P(bp(104, 98))} Q${P(bp(48, 102))} ${P(bp(6, 128))} L${P(Tr)}Z`;
  s += `<path class="n" d="${sau}" fill="#E4EDF5"/>` + cham(sau);
  const sau2 = `M${P(Tl)} L${P(bp(38, -106))} Q${P(bp(72, -70))} ${P(bp(126, -40))} Q${P(bp(106, 10))} ${P(bp(130, 56))} Q${P(bp(68, 78))} ${P(bp(28, 112))} L${P(Tr)}Z`;
  s += `<path class="n nh" d="${sau2}" fill="#F5F9FC"/>` + cham(sau2, 4.5, 7);
  // ren thêu dọc mép giấy
  for (const [a, b, r] of [[44, -108, 7], [74, -92, 6], [100, -78, 7], [124, -60, 6], [138, -22, 7], [140, 10, 6], [124, 38, 7], [112, 72, 6], [86, 92, 7], [54, 104, 6], [24, 116, 6]]) {
    s += ren(...bp(a, b), r, R(0, 60));
  }

  // --- nền hoa cho đầy, không hở giấy
  s += `<path d="${blob(...bp(28, -4), 90, 80, 14, 0.07, gocV)}" fill="#CFE3F3"/>`;
  s += `<path d="${blob(...bp(30, -4), 80, 62, 12, 0.1, gocV)}" fill="#B7D5EF" opacity=".85"/>`;
  // lá đệm thò ra quanh mép
  for (const [a, b, len, lech] of [[104, -44, 30, 0], [114, 34, 28, 10], [124, -6, 26, -8], [44, -100, 30, 12], [70, 88, 28, -10], [18, 110, 30, 0], [-24, -86, 28, 20], [-40, 84, 28, -10], [88, 70, 24, 14]]) {
    s += lac(la(...bp(a - 14, b * 0.86), len, huong(a - 20, b) + lech, pick(['#8FB79A', '#7FAA8C', '#9CC2A4'])), ...bp(a - 44, b * 0.5), 4, 0.35 + R2(0, 0.7));
  }

  // --- hoa, vẽ từ sau ra trước. lay(): mỗi bông ngả nhẹ theo gió quanh một điểm lùi về phía cuống
  const lay = (hinh, a, b, bien) => lac(hinh, ...bp(a - 46, b * 0.55), bien, 0.35 + R2(0, 0.7));
  s += lay(hongMon(...bp(88, -30), 36, goc - 12), 88, -30, 3.6);
  for (const [a, b, r] of [[50, 104, goc + 66], [60, 96, goc + 48], [74, 88, goc + 30]]) s += lay(tulip(...bp(a, b), 17, r), a, b, 4.5);
  s += lay(lily(...bp(64, -82), 30, goc - 60, 'trang'), 64, -82, 2.2);
  s += lay(cumSao(...bp(102, 62), 7, 19), 102, 62, 5.5);
  s += lay(rose(...bp(100, 20), 18, 10), 100, 20, 2.4);
  s += lay(lily(...bp(6, 96), 30, goc + 70, 'trang'), 6, 96, 2.2);
  s += lay(cumSao(...bp(30, 108), 5, 13), 30, 108, 5.5);
  s += lay(rose(...bp(14, -80), 20, -20), 14, -80, 2.4);
  s += lay(rose(...bp(56, 52), 20, 40), 56, 52, 2.4);
  s += lay(lily(...bp(44, -14), 52, goc + 8), 44, -14, 2.2);
  s += lay(hongMon(...bp(-20, -84), 30, goc - 112), -20, -84, 3.6);
  s += lay(cumSao(...bp(-10, -50), 7, 17), -10, -50, 5.5);
  s += lay(lily(...bp(-12, 30), 50, goc + 50), -12, 30, 2.2);
  s += lay(rose(...bp(-38, 66), 18, 70), -38, 66, 2.4);
  s += lay(rose(...bp(-46, -16), 23, 0), -46, -16, 2.4);
  s += lay(cumSao(...bp(-54, 28), 4, 10), -54, 28, 5.5);
  s += lay(cumSao(...bp(78, -66), 4, 11), 78, -66, 5.5);
  // hạt đá đính trên cánh
  for (const [a, b] of [[62, 4], [30, -36], [10, 46], [-30, 12], [72, -30], [-2, -66], [42, 72], [-44, 52], [90, 30], [22, 8], [-40, -30], [60, -56]]) {
    s += hatDa(...bp(a, b), R(1.8, 2.6));
  }

  // --- giấy gói phía trước: hai vạt chéo nhau, khoét sâu để lộ nhiều hoa
  const phaiMep = `M${P(bp(-10, 122))} Q${P(bp(-30, 64))} ${P(bp(-74, -6))}`;
  s += `<path class="n" d="M${P(Tr)} L${P(bp(-10, 122))} Q${P(bp(-30, 64))} ${P(bp(-74, -6))} L${P(Tl)}Z" fill="#EEF4F9"/>` + cham(phaiMep);
  const traiMep = `M${P(bp(-24, -120))} Q${P(bp(-50, -52))} ${P(bp(-82, 26))}`;
  s += `<path class="n" d="M${P(Tl)} L${P(bp(-24, -120))} Q${P(bp(-50, -52))} ${P(bp(-82, 26))} L${P(Tr)}Z" fill="#F8FBFD"/>` + cham(traiMep);
  s += `<path d="M${P(bp(-35, -108))} Q${P(bp(-60, -46))} ${P(bp(-92, 22))}" fill="none" stroke="#B4C6DB" stroke-width="1" stroke-dasharray="3 4"/>`;
  s += `<path d="M${P(bp(-24, 110))} Q${P(bp(-42, 58))} ${P(bp(-84, 0))}" fill="none" stroke="#B4C6DB" stroke-width="1" stroke-dasharray="3 4"/>`;
  // ren thêu trên vạt trước
  for (const [a, b, r] of [[-50, -84, 7], [-70, -52, 6], [-92, -22, 6], [-112, 2, 5], [-62, 86, 7], [-78, 52, 6], [-100, 26, 5], [-128, -8, 4.5]]) {
    s += ren(...bp(a, b), r, R(0, 60));
  }
  // nếp gấp giấy
  s += `<path class="nm" d="M${P(T)} Q${P(bp(-104, -34))} ${P(bp(-44, -86))}"/>`;
  s += `<path class="nm" d="M${P(T)} Q${P(bp(-96, 42))} ${P(bp(-46, 92))}"/>`;
  // nơ ruy băng xanh buộc ở cổ bó hoa
  const [nx, ny] = bp(-(BO.len - 26), 0);
  s += `<g transform="translate(${f(nx)},${f(ny)}) rotate(${f(goc)}) scale(.82)">`
    + `<path class="n nh" fill="#9FD8EC" d="M0,0 C-8,-16 -30,-18 -32,-4 C-33,8 -12,10 0,0Z"/>`
    + `<path class="n nh" fill="#9FD8EC" d="M0,0 C8,-16 30,-18 32,-4 C33,8 12,10 0,0Z"/>`
    + `<path d="M-6,-3 C-14,-10 -24,-10 -27,-4 M6,-3 C14,-10 24,-10 27,-4" fill="none" stroke="#D5F0F8" stroke-width="1.6" stroke-linecap="round"/>`
    + `<rect class="n nh" x="-5" y="-6" width="10" height="11" rx="3.5" fill="#86CBE3"/></g>`;
  return s + '</g>';
}

/* ============================================================
   ĐẦM VÀNG BƠ (theo ảnh owner gửi ngày 01/12)
   Cổ tim, thân ôm phủ ren thêu hoa nhỏ, hai đường may dọc.
   Vai bên trái tranh: dây mảnh thắt nơ xanh. Vai bên phải tranh: bèo nhún, vẽ riêng ở beoVai()
   vì phải nằm trên cánh tay. Chân váy xoè chữ A, lớp voan mỏng phủ ngoài dài hơn lớp lót.
   Không dùng R() ở đây để không làm xê dịch cây cỏ của các cảnh.
   ============================================================ */
const DAM = { c: '#F7EBB4', sh: '#E6D28A', hi: '#FFF8DC', ren: '#FFFDF3', chi: '#D8C27E', no: '#4A6FB0', noDam: '#34528C' };

function hoaRen(x, y, r) {
  // một bông ren thêu: năm cánh tròn nhỏ quanh nhuỵ
  let s = '';
  for (let k = 0; k < 5; k++) {
    const a = (k * 72 - 90) * Math.PI / 180;
    s += `<circle cx="${f(x + Math.cos(a) * r)}" cy="${f(y + Math.sin(a) * r)}" r="${f(r * 0.62)}"/>`;
  }
  return `<g fill="${DAM.ren}" stroke="${DAM.chi}" stroke-width=".7">${s}</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.4)}" fill="${DAM.chi}"/>`;
}

function vayVang() {
  const { c, sh, hi, ren, chi, no, noDam } = DAM;
  let s = '<g id="vay-vang">';
  // dây mảnh bên trái tranh
  const day = 'M-40,147 C-44,165 -49,184 -53,203';
  s += `<path d="${day}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="${day}" fill="none" stroke="${hi}" stroke-width="2.2" stroke-linecap="round"/>`;
  // lớp lót: thân cổ tim + chân váy chữ A
  const than = 'M-73,224 C-72,207 -64,197 -52,198 C-36,200 -16,210 -4,229 Q0,235 4,229 C16,210 36,200 52,198 C64,197 72,207 73,224'
    + ' C71,252 60,280 56,304 C66,340 82,380 86,424 L88,466 C44,476 -44,476 -88,466 L-86,424 C-82,380 -66,340 -56,304 C-60,280 -71,252 -73,224 Z';
  s += `<path class="n" fill="${c}" d="${than}"/>`;
  // mảng tối bên phải (nắng chiếu từ trái)
  s += `<path fill="${sh}" opacity=".7" d="M18,250 C36,300 46,380 42,472 C60,470 76,468 88,466 L86,424 C82,380 66,340 56,304 C60,280 71,252 73,224 C60,236 38,248 18,250Z"/>`;
  // ren thêu phủ thân trên
  const hoa = [[-58, 226], [-40, 222], [-22, 236], [22, 236], [40, 222], [58, 226],
    [-62, 250], [-46, 246], [-30, 254], [-12, 250], [12, 250], [30, 254], [46, 246], [62, 250],
    [-54, 272], [-38, 270], [-20, 276], [0, 268], [20, 276], [38, 270], [54, 272],
    [-46, 294], [-28, 292], [-10, 298], [10, 298], [28, 292], [46, 294]];
  for (const [x, y] of hoa) s += hoaRen(x, y, 3.6);
  s += `<g stroke="${chi}" stroke-width=".9" fill="none" opacity=".8">`
    + '<path d="M-58,226 q8,-6 18,-4 M-22,236 q-6,-10 -18,-14 M22,236 q6,-10 18,-14 M58,226 q-8,-6 -18,-4"/>'
    + '<path d="M-62,250 q8,6 16,-4 M-30,254 q8,4 18,-4 M30,254 q-8,4 -18,-4 M62,250 q-8,6 -16,-4"/>'
    + '<path d="M-54,272 q8,6 16,-2 M-20,276 q10,4 20,-8 M20,276 q-10,4 -20,-8 M54,272 q-8,6 -16,-2"/>'
    + '<path d="M-46,294 q9,4 18,-2 M-10,298 q10,4 20,0 M46,294 q-9,4 -18,-2"/></g>';
  // viền ren ôm theo cổ tim
  const co = 'M-73,224 C-72,207 -64,197 -52,198 C-36,200 -16,210 -4,229 Q0,235 4,229 C16,210 36,200 52,198 C64,197 72,207 73,224';
  s += `<path d="${co}" fill="none" stroke="${ren}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<path d="${co}" fill="none" stroke="${chi}" stroke-width="1.1" stroke-dasharray="1.6 3.2" transform="translate(0,4)"/>`;
  s += `<path class="n nh" d="${co}" fill="none"/>`;
  // hai đường may dọc + đường ráp eo
  s += `<path class="nm" d="M-30,234 C-34,258 -36,282 -34,306 M30,234 C34,258 36,282 34,306 M-56,304 C-20,313 20,313 56,304"/>`;
  // nếp xoè của lớp lót
  s += `<path d="M-24,316 C-32,370 -40,420 -44,470 M24,316 C30,370 38,420 42,470 M0,314 C-2,370 -2,420 0,474" fill="none" stroke="${sh}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
  s += `<path fill="${hi}" opacity=".8" d="M-54,330 C-64,380 -72,428 -74,468 L-62,470 C-60,428 -54,380 -46,332Z"/>`;
  // lớp voan mỏng phủ ngoài, gấu dài hơn lớp lót và bay theo gió
  const voan = 'M-58,316 C-70,356 -84,400 -90,440 L-95,487 Q-71,494 -47,488 Q-24,495 0,489 Q24,495 47,488 Q71,494 95,487 L90,440 C84,400 70,356 58,316 C20,326 -20,326 -58,316Z';
  s += `<g class="vay-gio"><path d="${voan}" fill="${c}" fill-opacity=".55" stroke="${INK}" stroke-width="1.4" stroke-opacity=".6" stroke-linejoin="round"/>`
    + `<path d="M-36,330 C-46,390 -56,440 -60,490 M36,330 C46,390 54,440 58,490 M-14,326 C-18,390 -22,440 -24,492 M14,326 C18,390 22,440 24,492" fill="none" stroke="${hi}" stroke-width="1.6" stroke-linecap="round" opacity=".75"/></g>`;
  // nơ xanh nhỏ trên dây mảnh
  s += `<g transform="translate(-49,184) rotate(-14)">`
    + lac(`<path class="n nh" fill="${no}" d="M-2,2 L-7,15 L-3,13 L-1,16Z M2,2 L7,15 L3,13 L1,16Z"/>`, 0, 0, -8, 0.3)
    + `<path class="n nh" fill="${no}" d="M0,0 C-6,-9 -15,-8 -15,0 C-15,8 -6,9 0,0Z M0,0 C6,-9 15,-8 15,0 C15,8 6,9 0,0Z"/>`
    + `<path d="M-11,-2 q3,-3 7,-1 M11,-2 q-3,-3 -7,-1" fill="none" stroke="#7E9AD0" stroke-width="1.2" stroke-linecap="round"/>`
    + `<circle r="3.4" fill="${noDam}" stroke="${INK}" stroke-width="1.1"/></g>`;
  return s + '</g>';
}

function beoVai() {
  // bèo nhún phủ vai bên phải tranh: mép trong chạy theo dây áo, mép ngoài lượn sóng, vài nếp gấp toả ra
  const { c, sh, hi } = DAM;
  let s = `<path class="n nh" fill="${c}" d="M38,146 C44,166 49,184 53,202 Q62,212 72,206 Q84,212 88,198 Q100,192 92,178 Q100,164 86,158 Q82,144 68,148 Q56,138 38,146Z"/>`;
  s += `<path fill="${sh}" opacity=".75" d="M60,200 Q72,206 80,204 Q88,200 88,198 Q98,190 92,178 C84,186 72,194 60,200Z"/>`;
  s += `<path d="M46,172 C58,170 74,166 88,160 M50,186 C62,186 78,184 92,178 M52,198 C62,200 70,204 72,206 M44,158 C54,154 62,150 68,148" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>`;
  s += `<path d="M48,164 C58,160 70,156 80,152" fill="none" stroke="${hi}" stroke-width="2" stroke-linecap="round" opacity=".9"/>`;
  return lac(s, 44, 150, -4, 0.5);
}

/* ============================================================
   BÉ THỎ BÔNG FRANILLA: thỏ bông màu kem, tai dài rủ có thêu chữ, cổ đeo yếm.
   Vẽ làm hai lớp vì cánh tay cô gái nằm xen giữa:
   thoSau() = thân, chân, yếm, đầu  →  cánh tay ôm  →  thoTruoc() = hai tai, hai tay thỏ
   Giữ cho bé MỀM và TRÒN: viền là các múi bông tròn, nét nhạt, không có góc nhọn.
   ============================================================ */
const THO = {
  x: -50,
  to: 'translate(-50 282) scale(1.15) translate(50 -290)', // vị trí + cỡ bé thỏ trong vòng tay
  kem: '#FCF7EE', bong: '#EEE3D2', sang: '#FFFEFA', vien: '#B3A38F', loTai: '#F8EEE0', mui: '#EDA3A6', ma: '#F6B8B4',
  chuTrai: 'Tặng Vê',   // chữ thêu trên tai bên trái tranh
  chuPhai: 'Minh Thư',  // chữ thêu trên tai bên phải tranh
  chiTheu: '#B5823A',   // màu chỉ thêu nâu vàng
};
function xu(cx, cy, rx, ry, n = 16, amp = 0.07) {
  // viền bông mềm: các múi tròn như mây chạy quanh hình bầu dục
  const pt = (a, k) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  const off = R(0, 6.2832 / n);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = off + (i / n) * 6.2832, a1 = off + ((i + 1) / n) * 6.2832;
    if (i === 0) d += `M${P(pt(a0, 1))}`;
    d += `Q${P(pt((a0 + a1) / 2, 1 + amp * R(1.7, 2.4)))} ${P(pt(a1, 1))}`;
  }
  return d + 'Z';
}
function bong(cx, cy, rx, ry, n, amp) {
  // một khối bông: quầng mờ phía sau cho cảm giác lông tơ + hình chính viền nhạt
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx + 2)}" ry="${f(ry + 2)}" fill="#FFF6E8" opacity=".55" filter="url(#mem)"/>`
    + `<path class="nt" d="${xu(cx, cy, rx, ry, n, amp)}" fill="${THO.kem}"/>`;
}
function longTo(cx, cy, rx, ry, n) {
  // vài nét lông tơ cong nhẹ, màu rất nhạt
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = R(0, 6.2832), k = Math.sqrt(rnd()) * 0.75;
    const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    d += `M${f(x - 3)},${f(y)}q3,3 6,0`;
  }
  return `<path d="${d}" fill="none" stroke="#E7DBC9" stroke-width="1.1" stroke-linecap="round"/>`;
}
function taiTho(ben, chu) {
  // ben = 1: tai bên phải tranh, -1: tai bên trái tranh. Tai xoè nhẹ ra ngoài, chữ thêu chạy dọc tai.
  return lacMo(THO.x + ben * 30, 227, -7, ben > 0 ? 0.45 : 0.25) + `<g transform="translate(${THO.x + ben * 30},227) rotate(${-ben * 14})">`
    + bong(0, 44, 15, 50, 18, 0.06)
    + `<ellipse cx="0" cy="46" rx="10.5" ry="40" fill="${THO.loTai}"/>`
    + `<ellipse cx="0" cy="46" rx="10.5" ry="40" fill="none" stroke="#E4D6C1" stroke-width=".8" stroke-dasharray="2 2.4"/>`
    + `<text class="theu" transform="translate(0,46) rotate(${ben * 90})" text-anchor="middle" dy=".33em" font-size="15.5">${chu}</text>`
    + '</g></g>';
}
function thoSau() {
  const cx = THO.x;
  let s = `<g id="tho" transform="${THO.to}">`;
  // thân tròn
  s += bong(cx - 1, 322, 28, 40, 18, 0.06);
  s += `<path d="${blob(cx + 6, 342, 15, 15, 9, 0.08)}" fill="${THO.bong}" opacity=".4"/>`;
  s += longTo(cx - 1, 338, 20, 18, 5);
  // hai chân tròn thõng xuống dưới cánh tay
  s += lac(bong(cx - 20, 366, 13, 10.5, 9, 0.07), cx - 20, 354, -5, 0.3);
  s += lac(bong(cx + 9, 368, 13, 10.5, 9, 0.07), cx + 9, 356, -5, 0.4);
  // yếm đeo cổ: nền trắng, viền chỉ nâu vàng, đường may chấm, một trái tim nhỏ
  s += `<path d="M${cx - 15},274 C${cx - 20},288 ${cx - 16},304 ${cx},306 C${cx + 16},304 ${cx + 20},288 ${cx + 15},274 Q${cx},282 ${cx - 15},274Z" fill="#FFFFFF" stroke="${THO.chiTheu}" stroke-width="1.3" stroke-linejoin="round"/>`;
  s += `<path d="M${cx - 11},281 C${cx - 14},290 ${cx - 11},300 ${cx},301.5 C${cx + 11},300 ${cx + 14},290 ${cx + 11},281" fill="none" stroke="#D2A866" stroke-width=".9" stroke-dasharray="2 2"/>`;
  s += `<path d="M${cx},291.5 C${cx - 1.5},288 ${cx - 7},289 ${cx - 6},293 C${cx - 5.3},296 ${cx - 2},297.5 ${cx},299.5 C${cx + 2},297.5 ${cx + 5.3},296 ${cx + 6},293 C${cx + 7},289 ${cx + 1.5},288 ${cx},291.5Z" fill="${THO.chiTheu}"/>`;
  // đầu bầu, to hơn thân một chút cho đáng yêu
  s += bong(cx, 250, 34, 29, 20, 0.055);
  s += `<path d="${blob(cx, 262, 15, 10, 9, 0.06)}" fill="${THO.sang}"/>`;
  s += longTo(cx, 233, 16, 6, 3);
  // má hồng
  s += `<ellipse cx="${cx - 20}" cy="259" rx="6.5" ry="4.2" fill="${THO.ma}" opacity=".5"/><ellipse cx="${cx + 20}" cy="259" rx="6.5" ry="4.2" fill="${THO.ma}" opacity=".5"/>`;
  // mắt hạt đen tròn có đốm sáng, mũi hồng nhỏ, miệng cười chữ w
  s += `<circle cx="${cx - 13}" cy="251" r="3.5" fill="#3A3238"/><circle cx="${cx + 13}" cy="251" r="3.5" fill="#3A3238"/>`;
  s += `<circle cx="${cx - 14.2}" cy="249.8" r="1.3" fill="#FFFFFF"/><circle cx="${cx + 11.8}" cy="249.8" r="1.3" fill="#FFFFFF"/>`;
  s += `<path d="M${cx - 3.6},257 Q${cx},255.4 ${cx + 3.6},257 Q${cx + 2.6},261 ${cx},261.6 Q${cx - 2.6},261 ${cx - 3.6},257Z" fill="${THO.mui}"/>`;
  s += `<path d="M${cx},261.6 v2 M${cx},263.6 q-2.6,3.2 -5.6,1 M${cx},263.6 q2.6,3.2 5.6,1" fill="none" stroke="#A8968A" stroke-width="1.1" stroke-linecap="round"/>`;
  return s + '</g>';
}
function thoTruoc() {
  const cx = THO.x;
  let s = `<g id="tho-truoc" transform="${THO.to}">`;
  // hai tai thêu chữ, vắt ra ngoài: tai trái tựa lên bắp tay, tai phải phủ lên mép giấy gói
  s += taiTho(-1, THO.chuTrai) + taiTho(1, THO.chuPhai);
  // hai tay thỏ tròn vắt lên cẳng tay
  s += bong(cx - 21, 305, 9.5, 11, 8, 0.07);
  s += bong(cx + 15, 311, 9.5, 11, 8, 0.07);
  return s + '</g>';
}

/* ============================================================
   CÔ GÁI. Gốc toạ độ: đỉnh đầu, trục giữa người. Nét mặt bật tắt bằng NET_MAT.
   ============================================================ */
/* ---------- nét mặt cô gái (vẽ theo ảnh, giữ nét tay mềm như phần còn lại của tranh) ----------
   Mắt nâu sẫm, mí trên đậm hơi rủ ở đuôi cho hiền, chân mày ngang mảnh nằm dưới lớp mái thưa,
   mũi nhỏ chỉ một nét cong, môi đầy màu hồng san hô hơi mỉm, má hồng đánh dưới mắt.
   Toạ độ theo khung đầu của coGai(): mặt rộng từ -42 tới 42, mái thưa phủ tới khoảng y = 50. */
function mat(cx, cy, d) {
  // d = -1: mắt bên trái tranh, đuôi mắt hướng sang trái; d = 1: ngược lại
  const trong = [cx - d * 8, cy + 0.6], ngoai = [cx + d * 9.2, cy + 1];
  const vien = `M${P(trong)} Q${f(cx - d)},${cy - 10} ${P(ngoai)} Q${cx},${cy + 7} ${P(trong)}Z`;
  const id = d < 0 ? 'mat-trai' : 'mat-phai';
  let s = `<clipPath id="${id}"><path d="${vien}"/></clipPath>`;
  s += `<path d="${vien}" fill="#FFFDF8"/>`;
  s += `<g clip-path="url(#${id})"><ellipse cx="${cx + d * 0.4}" cy="${cy - 0.2}" rx="5.2" ry="5.8" fill="#3B2520"/>`
    + `<ellipse cx="${cx + d * 0.4}" cy="${cy + 2}" rx="3.6" ry="2.8" fill="#6A4234" opacity=".55"/>`
    + `<path d="M${P(trong)} Q${f(cx - d)},${cy - 10} ${P(ngoai)}" fill="none" stroke="#3B2520" stroke-width="3" opacity=".25"/></g>`;
  s += `<circle cx="${cx - 1.6}" cy="${cy - 2}" r="1.8" fill="#FFFFFF"/><circle cx="${cx + 2}" cy="${cy + 2.2}" r=".85" fill="#FFFFFF" opacity=".85"/>`;
  // mí trên đậm + đuôi mắt hất nhẹ, mí dưới mảnh ở nửa ngoài, nếp mí mờ phía trên
  s += `<path d="M${P(trong)} Q${f(cx - d)},${cy - 10} ${P(ngoai)} l${d * 2.4},1.4" fill="none" stroke="#2E2230" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M${f(cx + d * 1)},${f(cy + 4.3)} Q${f(cx + d * 6.4)},${f(cy + 4)} ${f(cx + d * 9)},${f(cy + 1.4)}" fill="none" stroke="#8B5A4A" stroke-width=".9" stroke-linecap="round" opacity=".7"/>`;
  s += `<path d="M${f(cx - d * 4.8)},${f(cy - 6.4)} Q${f(cx + d * 1.5)},${f(cy - 10)} ${f(cx + d * 8.6)},${f(cy - 4.2)}" fill="none" stroke="#C98C78" stroke-width=".9" stroke-linecap="round" opacity=".75"/>`;
  return s;
}
function netMat() {
  let s = '';
  // má hồng đánh ngay dưới mắt
  s += `<ellipse cx="-24" cy="76" rx="10.5" ry="6.4" fill="#F2A39C" opacity=".5"/><ellipse cx="24" cy="76" rx="10.5" ry="6.4" fill="#F2A39C" opacity=".5"/>`;
  // chân mày ngang mảnh (mái thưa vẽ sau sẽ phủ lên, nhìn xuyên thấy)
  s += `<path d="M-27,51 Q-19,47.4 -9.5,49.4 M27,51 Q19,47.4 9.5,49.4" fill="none" stroke="#5A3226" stroke-width="2.3" stroke-linecap="round" opacity=".75"/>`;
  s += mat(-17, 61, -1) + mat(17, 61, 1);
  // mũi nhỏ: một nét cong và chút bóng dưới cánh mũi
  s += `<path d="M1.2,68 Q3.6,74 0.2,77.4" fill="none" stroke="#D2937E" stroke-width="1.4" stroke-linecap="round"/>`;
  s += `<path d="M-3,77.6 q1.6,1 3,0 M3.6,77.2 q.8,.6 1.4,0" fill="none" stroke="#D2937E" stroke-width="1" stroke-linecap="round" opacity=".8"/>`;
  // môi đầy, hồng san hô, khoé hơi nhếch lên
  s += `<g id="mieng"><path d="M-9.5,88.6 Q-5,85.6 -1.2,87.4 Q0,86.8 1.2,87.4 Q5,85.6 9.5,88.6 Q4.6,90.6 0,90.4 Q-4.6,90.6 -9.5,88.6Z" fill="#DE7774"/>`
    + `<path d="M-8.6,89.4 Q0,99.2 8.6,89.4 Q4.4,91.2 0,91 Q-4.4,91.2 -8.6,89.4Z" fill="#EA8F8A"/>`
    + `<path d="M-3.6,93.6 Q0,95 3.6,93.6" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>`
    + `<path d="M-10.2,88 Q-5,90.4 0,90.6 Q5,90.4 10.2,88" fill="none" stroke="#B4555A" stroke-width="1.3" stroke-linecap="round"/></g>`;
  return s;
}

function coGai(kieu = 'om') {
  // kieu 'om': ôm hoa và bé thỏ (thiệp sinh nhật). 'nam-tay': hai tay buông, tay bên phải tranh nắm tay anh.
  const om = kieu === 'om';
  const da = '#F8D9C6', daBong = '#EDBDA6', toc = '#7A4230', tocDam = '#512A1F', tocSang = '#AD6844';
  let s = '';

  // --- chân + giày
  s += `<path class="n" fill="${da}" d="M-64,470 C-66,516 -58,552 -52,584 C-56,618 -50,668 -44,712 L-22,712 C-16,668 -10,618 -14,584 C-10,552 -5,516 -3,470 Z"/>`;
  s += `<path class="n" fill="${da}" d="M3,470 C5,516 10,552 14,584 C10,618 16,668 22,712 L44,712 C50,668 56,618 52,584 C58,552 66,516 64,470 Z"/>`;
  s += `<path fill="${daBong}" opacity=".7" d="M-62,474 L-5,474 L-7,516 C-24,523 -44,521 -60,512Z"/>`;
  s += `<path fill="${daBong}" opacity=".7" d="M5,474 L62,474 L60,512 C44,521 24,523 7,516Z"/>`;
  s += `<path fill="${daBong}" opacity=".5" d="M34,520 C44,570 46,640 40,710 L44,712 C50,668 56,618 52,584 C57,556 62,534 62,514Z"/>`;
  s += `<path class="nm" d="M-42,580 q8,6 17,0 M25,580 q8,6 17,0"/>`;
  s += `<path class="n" fill="#F5F8FB" d="M-50,706 C-57,724 -52,740 -33,740 C-16,740 -11,724 -16,706 Z"/>`;
  s += `<path class="n" fill="#F5F8FB" d="M16,706 C11,724 16,740 33,740 C52,740 57,724 50,706 Z"/>`;
  // miệng giày búp bê lộ cổ chân
  s += `<path d="M-45,707 C-42,723 -24,723 -21,707Z" fill="${da}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  s += `<path d="M21,707 C24,723 42,723 45,707Z" fill="${da}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;

  // --- cổ, vai, ngực
  s += `<path class="n" fill="${da}" d="M-15,96 C-15,118 -17,130 -23,139 C-42,146 -62,148 -80,158 C-90,166 -92,180 -88,200 L-72,226 L72,226 L88,200 C92,180 90,166 80,158 C62,148 42,146 23,139 C17,130 15,118 15,96 Z"/>`;
  s += `<path fill="${daBong}" opacity=".7" d="M-15,101 C-6,113 6,113 15,101 C12,120 -12,120 -15,101Z"/>`;
  s += `<path class="nm" d="M-46,160 Q-28,167 -12,162 M46,160 Q28,167 12,162"/>`;

  // --- đầm
  s += vayVang();

  if (!om) {
    // hai cánh tay buông dọc thân; bàn tay bên phải tranh chìa ra nắm tay anh (tay anh vẽ đè lên)
    for (const k of [1, -1]) {
      const X = (x) => f(x * k);
      s += `<path class="n" fill="${da}" d="M${X(70)},152 C${X(86)},152 ${X(98)},164 ${X(100)},184 C${X(104)},220 ${X(110)},262 ${X(114)},300 C${X(118)},340 ${X(124)},380 ${X(130)},414 L${X(106)},418 C${X(100)},384 ${X(94)},344 ${X(90)},306 C${X(86)},270 ${X(78)},236 ${X(72)},204 C${X(70)},186 ${X(70)},168 ${X(70)},152 Z"/>`;
      s += `<path fill="${daBong}" opacity=".3" d="M${X(90)},306 C${X(94)},344 ${X(100)},384 ${X(106)},418 L${X(114)},417 C${X(108)},380 ${X(102)},340 ${X(98)},304Z"/>`;
      s += `<path fill="${da}" d="M${X(75)},155 C${X(70)},153.8 ${X(66)},154.4 ${X(65.5)},160 L${X(66)},190 L${X(76)},194 C${X(81)},180 ${X(81)},166 ${X(75)},155Z"/>`;
      s += `<path class="n" fill="${da}" d="M${X(106)},414 C${X(101)},430 ${X(105)},448 ${X(117)},452 C${X(129)},455 ${X(137)},442 ${X(131)},411 Z"/>`;
      s += `<path class="nm" d="M${X(110)},438 q${X(6)},4 ${X(13)},2"/>`;
    }
    s += beoVai();
  }
  // --- cánh tay bên phải tranh: phải vẽ SAU váy để cẳng tay nằm trước váy
  //     (bắp tay sẽ bị bó hoa che, cẳng tay đỡ dưới bó hoa rồi vòng ra nắm cổ bó)
  if (om) s += `<path class="n" fill="${da}" d="M70,152 C86,152 98,164 100,184 C106,226 124,272 128,308 C130,328 122,344 108,348 C80,356 46,366 14,374 L8,344 C40,338 72,326 96,312 C90,280 78,240 72,204 C70,186 70,168 70,152 Z"/>`;
  if (om) s += `<path fill="${daBong}" opacity=".4" d="M122,334 C102,347 62,358 16,368 L14,374 C46,366 80,356 108,348 C116,346 121,341 122,334Z"/>`;
  // bèo nhún trên vai phải tranh, nằm trên cánh tay
  if (om) s += beoVai();

  // --- ruy băng thả từ chỗ buộc
  const ruy = (pts, w) => {
    const d = smoothOpen(pts);
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 2.6}" stroke-linecap="butt"/>`
      + `<path d="${d}" fill="none" stroke="#9FD8EC" stroke-width="${w}" stroke-linecap="butt"/>`
      + `<path d="${d}" fill="none" stroke="#D5F0F8" stroke-width="${f(w * 0.25)}" stroke-linecap="butt" opacity=".9"/>`;
  };
  if (om) s += lac(ruy([[-18, 372], [-26, 410], [-16, 450], [-28, 496]], 9), -18, 372, -7, 0.45);
  if (om) s += lac(ruy([[-4, 370], [4, 422], [-4, 472], [10, 528]], 10), -4, 370, -6, 0.6);
  if (om) s += lac(ruy([[-10, 372], [-10, 402], [0, 442], [-10, 478]], 8), -10, 372, -8, 0.5);

  // --- đầu (nghiêng nhẹ về phía bó hoa)
  s += '<g transform="rotate(4 0 118)">';
  // búi tóc
  s += `<path class="n" fill="${toc}" d="${blob(8, -38, 31, 27, 11, 0.07)}"/>`;
  s += `<path d="M-12,-44 C-2,-62 24,-62 32,-42 M-6,-30 C6,-48 26,-46 30,-28 M2,-56 C10,-50 16,-42 16,-30" fill="none" stroke="${tocDam}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
  s += lac(`<path d="M-14,-52 C-22,-58 -28,-56 -32,-50 M30,-56 C38,-62 44,-58 46,-52 M12,-66 C12,-72 16,-76 20,-76" fill="none" stroke="${toc}" stroke-width="2" stroke-linecap="round"/>`, 8, -40, 7, 0.1, 2);
  // tai
  s += `<path class="n" fill="${da}" d="M-41,56 C-50,52 -52,66 -47,76 C-45,80 -42,80 -40,76Z"/>`;
  s += `<path class="n" fill="${da}" d="M41,56 C50,52 52,66 47,76 C45,80 42,80 40,76Z"/>`;
  // mặt
  s += `<path class="n" fill="${da}" d="M-42,48 C-43,14 -26,-4 0,-4 C26,-4 43,14 42,48 C42,74 28,98 10,107 C4,110 -4,110 -10,107 C-28,98 -42,74 -42,48 Z"/>`;
  if (NET_MAT) s += netMat();
  else {
    // má hồng + nụ cười nhỏ (không vẽ mắt)
    s += `<ellipse cx="-22" cy="74" rx="11" ry="7" fill="#F2A39C" opacity=".5"/>`;
    s += `<ellipse cx="22" cy="74" rx="11" ry="7" fill="#F2A39C" opacity=".5"/>`;
    s += `<path id="mieng" d="M-7,89 Q0,95 7,89" fill="none" stroke="#D2706E" stroke-width="2.2" stroke-linecap="round"/>`;
  }
  // tóc phủ đỉnh đầu + mái thưa
  s += `<path fill="${toc}" d="M-46,62 C-55,30 -51,-6 -22,-18 C-8,-23 12,-23 24,-17 C51,-5 55,30 46,62`
    + ` C45,50 42,41 37,32 C28,23 14,19 2,21 C-12,19 -27,23 -37,32 C-42,41 -45,50 -46,62 Z"/>`;
  s += `<path class="n" fill="none" d="M-46,62 C-55,30 -51,-6 -22,-18 C-8,-23 12,-23 24,-17 C51,-5 55,30 46,62"/>`;
  // mái thưa: một lớp tóc mỏng nhìn xuyên thấy trán, thêm vài sợi rõ nét rẽ nhẹ sang hai bên
  s += lacMo(2, 2, -3, 0.15, 2);
  s += `<path fill="${toc}" opacity=".5" d="M37,32 C39,38 38,43 35,46 C30,50 24,51 18,49 C13,51 8,50 5,46 C3,43 1,43 -1,46`
    + ` C-5,50 -11,51 -17,49 C-23,51 -29,50 -34,46 C-38,43 -39,38 -37,32 C-27,23 -12,19 2,21 C14,19 28,23 37,32Z"/>`;
  const mai = [
    [5, 21, 8, 34, 6, 47, 1.8], [10, 21, 15, 33, 14, 50, 2.2], [16, 22, 22, 33, 23, 49, 1.7], [22, 23, 29, 33, 31, 47, 2.2], [29, 26, 35, 33, 36, 43, 1.8],
    [-1, 21, -5, 34, -3, 47, 1.8], [-6, 21, -12, 33, -11, 50, 2.2], [-12, 22, -19, 33, -20, 49, 1.7], [-19, 23, -26, 33, -28, 47, 2.2], [-26, 26, -33, 33, -34, 43, 1.8],
  ];
  for (const [x0, y0, cx, cy, x1, y1, w] of mai) {
    s += `<path d="M${x0},${y0} Q${cx},${cy} ${x1},${y1}" fill="none" stroke="${toc}" stroke-width="${w}" stroke-linecap="round"/>`;
  }
  s += '</g>';
  // lọn tóc mai hai bên bay theo gió
  s += lac(`<path d="M-41,36 C-49,50 -50,66 -46,80 C-45,84 -46,88 -48,90 M-44,44 C-48,56 -48,66 -47,74" fill="none" stroke="${toc}" stroke-width="2.4" stroke-linecap="round"/>`, -41, 36, -9, 0.2);
  s += lac(`<path d="M41,36 C49,50 50,66 46,80 C45,84 46,88 48,90 M44,44 C48,56 48,66 47,74" fill="none" stroke="${toc}" stroke-width="2.4" stroke-linecap="round"/>`, 41, 36, -11, 0.4);
  s += lac(`<path d="M44,56 C54,61 60,72 71,75 M45,64 C52,73 58,84 67,91" fill="none" stroke="${toc}" stroke-width="1.8" stroke-linecap="round"/>`, 44, 58, -10, 0.55, 2);
  // nếp tóc chải lên búi
  s += `<path d="M-32,22 C-26,0 -8,-14 4,-17 M32,22 C28,2 16,-12 8,-17 M-2,26 C-2,6 2,-8 6,-17 M-42,34 C-40,8 -22,-10 -8,-16 M42,34 C42,10 30,-8 18,-15" fill="none" stroke="${tocDam}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
  s += `<path d="M-22,14 C-16,0 -6,-8 2,-11 M20,10 C18,2 14,-4 10,-8" fill="none" stroke="${tocSang}" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`;
  // hoa tai ngọc trai
  s += `<circle cx="-45" cy="82" r="3.4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>`;
  s += `<circle cx="45" cy="82" r="3.4" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>`;
  s += '</g>';

  if (!om) return s;
  // --- bó hoa (bó đứng yên, từng bông lay theo gió)
  s += boHoa();

  // --- bàn tay bên phải tranh nắm cổ bó hoa
  s += `<path class="n" fill="${da}" d="M16,343 C4,337 -14,337 -25,343 C-34,349 -33,365 -24,371 C-10,377 4,377 16,374 Z"/>`;
  s += `<path fill="${da}" d="M10,346 L20,345 L20,372 L10,373Z"/>`;
  s += `<path class="nm" d="M-26,349 q8,3 15,0 M-29,357 q9,3 17,0 M-26,365 q8,2 14,0"/>`;

  // --- bé thỏ bông: thân, chân, yếm, đầu (nằm sau cánh tay ôm)
  s += thoSau();

  // --- cánh tay bên trái tranh: gập khuỷu, ôm ngang người bé thỏ (hạ thấp để lộ yếm)
  s += `<path class="n" fill="${da}" d="M-70,152 C-86,152 -98,164 -100,184 C-106,224 -118,262 -120,298 C-121,316 -114,328 -100,330 C-82,334 -64,337 -46,338 L-44,314 C-58,310 -72,304 -82,296 C-80,266 -76,234 -72,204 C-70,186 -70,168 -70,152 Z"/>`;
  s += `<path fill="${daBong}" opacity=".28" d="M-82,296 C-80,266 -76,234 -72,204 L-80,206 C-86,240 -91,270 -93,296Z"/>`;
  s += `<path fill="${daBong}" opacity=".38" d="M-116,316 C-96,326 -68,330 -46,332 L-46,338 C-64,337 -82,334 -100,330 C-108,329 -114,324 -116,316Z"/>`;
  // xoá nét nối vai để cánh tay liền với vai
  s += `<path fill="${da}" d="M-75,155 C-70,153.8 -66,154.4 -65.5,160 L-66,190 L-76,194 C-81,180 -81,166 -75,155Z"/>`;
  // bàn tay ôm lấy sườn bé thỏ
  s += `<path class="n" fill="${da}" d="M-48,312 C-38,308 -26,310 -21,318 C-17,326 -20,337 -28,341 C-36,344 -44,342 -48,339 Z"/>`;
  s += `<path fill="${da}" d="M-51,315 L-43,314 L-43,337 L-51,337.5Z"/>`;
  s += `<path class="nm" d="M-24,319 q-6,1 -10,5 M-21,326 q-7,1 -11,5 M-24,334 q-6,0 -9,3"/>`;

  // --- hai tai thêu chữ và hai tay thỏ vắt lên cánh tay
  s += thoTruoc();
  return s;
}


/* ============================================================
   ANH: vẽ theo ảnh owner gửi ngày 16/12 (ảnh không đưa vào repo).
   Tóc nâu rối nhẹ, mái phủ trán, kính gọng kim loại mảnh, không vẽ mắt (cùng kiểu với cô gái),
   áo len cổ tròn màu kem dài tay, quần trắng ống suông, giày trắng.
   Tay bên trái tranh nắm tay cô gái, tay bên phải tranh đút túi quần.
   Hệ toạ độ giống cô gái: gốc ở giữa cổ, bàn chân chạm đất ở y 740.
   ============================================================ */
const ANH = { len: '#F3EEDC', lenBong: '#DCD3B8', quan: '#F6F5F0', quanBong: '#D9D8D0', toc: '#8A5232', tocDam: '#5A321E', tocSang: '#B07448', kinh: '#B8B2A6' };
function coTrai() {
  const da = '#F6D5C0', daBong = '#E8B9A0';
  const { len, lenBong, quan, quanBong, toc, tocDam, tocSang, kinh } = ANH;
  let s = '';
  // --- quần trắng ống suông + giày trắng
  s += `<path class="n" fill="${quan}" d="M-78,318 C-82,420 -80,560 -74,712 L-14,712 C-12,600 -8,470 0,392 C8,470 12,600 14,712 L74,712 C80,560 82,420 78,318 Z"/>`;
  s += `<path fill="${quanBong}" opacity=".8" d="M40,330 C50,430 54,560 52,708 L74,712 C80,560 82,420 78,318Z"/>`;
  s += `<path d="M-46,420 C-48,520 -46,620 -44,708 M0,392 L0,350 M44,430 C46,520 46,620 46,708" fill="none" stroke="${quanBong}" stroke-width="2.2" stroke-linecap="round"/>`;
  for (const k of [-1, 1]) {
    s += `<path class="n" fill="#FBFBF8" d="M${f(k * 14)},706 C${f(k * 10)},728 ${f(k * 18)},742 ${f(k * 44)},742 C${f(k * 70)},742 ${f(k * 80)},730 ${f(k * 76)},706 Z"/>`;
    s += `<path d="M${f(k * 16)},728 H${f(k * 78)}" stroke="#D8D6CE" stroke-width="2"/>`;
  }
  // --- cổ
  s += `<path class="n" fill="${da}" d="M-18,40 C-18,62 -20,72 -24,84 L24,84 C20,72 18,62 18,40 Z"/>`;
  s += `<path fill="${daBong}" opacity=".7" d="M-18,46 C-6,58 6,58 18,46 C16,62 -16,62 -18,46Z"/>`;
  // --- cánh tay bên phải tranh: đút túi quần (vẽ trước thân áo để khuỷu tay ló ra ngoài)
  s += `<path class="n" fill="${len}" d="M72,96 C98,100 110,124 114,160 C118,198 122,230 120,252 C114,290 98,322 80,352 L56,338 C70,312 82,286 86,258 C88,222 82,172 72,130 Z"/>`;
  s += `<path fill="${lenBong}" opacity=".6" d="M106,170 C112,206 114,236 112,256 C106,290 92,318 76,344 L70,340 C86,314 98,288 102,258 C104,232 104,202 106,170Z"/>`;
  s += `<path class="nm" d="M96,262 q10,-4 20,-12 M84,300 q8,2 16,-4"/>`;
  // --- thân áo len cổ tròn, gấu bo
  s += `<path class="n" fill="${len}" d="M-24,82 C-50,86 -76,92 -90,104 C-98,140 -96,220 -92,300 C-90,316 -88,326 -84,334 C-30,344 30,344 84,334 C88,326 90,316 92,300 C96,220 98,140 90,104 C76,92 50,86 24,82 C10,90 -10,90 -24,82 Z"/>`;
  s += `<path fill="${lenBong}" opacity=".45" d="M40,110 C60,160 66,240 60,338 C70,337 78,336 84,334 C88,326 90,316 92,300 C96,220 98,140 90,104 C74,100 56,104 40,110Z"/>`;
  s += `<path class="n nh" fill="${len}" d="M-24,82 C-10,92 10,92 24,82 C20,94 -20,94 -24,82Z"/>`;
  s += `<path class="nm" d="M-86,318 C-30,328 30,328 86,318"/>`;
  s += `<path d="M-22,88 C-10,96 10,96 22,88" fill="none" stroke="${lenBong}" stroke-width="2"/>`;
  // vân len dệt dọc
  let van = '';
  for (let x = -76; x <= 76; x += 12) van += `M${x},${f(110 + Math.abs(x) * 0.1)} V${f(312 + (76 - Math.abs(x)) * 0.12)}`;
  s += `<path d="${van}" stroke="${lenBong}" stroke-width="1" opacity=".55"/>`;
  // miệng túi quần, tay đút trong túi
  s += `<path class="nm" d="M60,344 L74,394"/>`;
  // --- cánh tay bên trái tranh: buông chéo xuống nắm tay cô gái
  s += `<path class="n" fill="${len}" d="M-70,96 C-96,100 -108,124 -112,160 C-118,220 -122,320 -126,404 L-96,408 C-94,330 -88,250 -84,190 C-82,164 -76,134 -70,118 Z"/>`;
  s += `<path fill="${lenBong}" opacity=".7" d="M-84,190 C-88,250 -94,330 -96,408 L-104,407 C-102,330 -98,250 -92,196Z"/>`;
  s += `<path class="n nh" fill="${len}" d="M-128,396 L-94,400 L-95,414 L-129,410Z"/>`; // bo tay áo
  // bàn tay nắm lấy tay cô gái (đè lên tay cô gái)
  s += `<path class="n" fill="${da}" d="M-126,410 C-138,418 -142,436 -136,448 C-128,460 -110,460 -100,450 C-94,440 -95,422 -96,412 Z"/>`;
  s += `<path class="nm" d="M-132,428 q10,4 22,0 M-134,438 q10,4 22,0"/>`;
  // --- đầu
  s += '<g transform="translate(0,12) rotate(-3 0 40)">';
  s += `<path class="n" fill="${da}" d="M-40,-6 C-50,-12 -52,4 -46,14 C-44,18 -41,18 -39,14Z"/>`;
  s += `<path class="n" fill="${da}" d="M40,-6 C50,-12 52,4 46,14 C44,18 41,18 39,14Z"/>`;
  s += `<path class="n" fill="${da}" d="M-41,-14 C-42,-50 -24,-66 0,-66 C24,-66 42,-50 41,-14 C41,12 30,34 12,44 C5,48 -5,48 -12,44 C-30,34 -41,12 -41,-14 Z"/>`;
  // má hồng nhạt + nụ cười nhỏ, không vẽ mắt
  s += `<ellipse cx="-22" cy="12" rx="10" ry="6" fill="#EFA49A" opacity=".35"/><ellipse cx="22" cy="12" rx="10" ry="6" fill="#EFA49A" opacity=".35"/>`;
  s += `<path d="M-7,28 Q0,33 7,28" fill="none" stroke="#C9706A" stroke-width="2.1" stroke-linecap="round"/>`;
  // kính gọng kim loại mảnh, hơi tròn
  s += `<g fill="none" stroke="${kinh}" stroke-width="2.4"><rect x="-36" y="-14" width="30" height="22" rx="9"/><rect x="6" y="-14" width="30" height="22" rx="9"/><path d="M-6,-6 Q0,-10 6,-6 M-36,-8 L-42,-10 M36,-8 L42,-10"/></g>`;
  s += `<path d="M-30,-10 l6,-2 M12,-10 l6,-2" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
  // tóc nâu: khối tóc phồng trên đỉnh, mái rối phủ trán
  s += `<path class="n" fill="${toc}" d="M-46,-4 C-54,-40 -46,-76 -14,-86 C8,-92 34,-86 46,-66 C54,-50 52,-24 46,-4 C44,-18 40,-28 34,-34 C30,-26 24,-22 18,-20 C16,-28 12,-32 8,-34 C4,-26 -4,-22 -12,-22 C-12,-28 -14,-32 -18,-34 C-22,-26 -30,-22 -36,-22 C-40,-18 -44,-12 -46,-4 Z"/>`;
  s += `<path d="M-30,-70 C-18,-80 2,-82 18,-76 M-36,-52 C-24,-62 -6,-66 10,-62 M20,-64 C30,-60 38,-50 42,-40 M-6,-48 C-2,-40 2,-36 8,-34" fill="none" stroke="${tocDam}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="M-24,-74 C-14,-80 0,-82 10,-80 M24,-72 C32,-66 38,-58 40,-50" fill="none" stroke="${tocSang}" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`;
  // vài sợi tóc trên đỉnh lay theo gió
  s += lac(`<path d="M-6,-88 C-4,-98 4,-102 10,-100 M12,-88 C18,-96 26,-96 30,-92" fill="none" stroke="${toc}" stroke-width="2.2" stroke-linecap="round"/>`, 4, -86, 8, 0.3, 2);
  s += '</g>';
  return s;
}

/* ============================================================
   GHÉP CẢNH
   ============================================================ */
function canh() {
  let s = '';

  // trời hoàng hôn: mây tầng trên sẫm màu gạch, bụng mây hắt nắng vàng
  s += `<rect x="-12" y="-12" width="${W + 24}" height="780" fill="url(#troi)"/>`;
  s += may(300, 96, 560, 0.5, '#A23C2A') + may(720, 60, 440, 0.45, '#A9402A') + may(640, 214, 400, 0.45, '#C24F28') + may(130, 236, 320, 0.4, '#B84828');
  s += may(450, 168, 330, 0.5, '#FFCB6B') + may(760, 300, 260, 0.45, '#FFC766') + may(250, 350, 300, 0.4, '#FFD27A');
  s += `<g fill="#C4532F" opacity=".5"><ellipse cx="610" cy="392" rx="210" ry="9"/><ellipse cx="240" cy="408" rx="170" ry="8"/><ellipse cx="800" cy="470" rx="130" ry="7"/></g>`;
  s += `<g fill="#FFE9A6" opacity=".75"><ellipse cx="420" cy="452" rx="220" ry="7"/><ellipse cx="170" cy="478" rx="150" ry="6"/><ellipse cx="660" cy="430" rx="170" ry="6"/></g>`;
  // quầng sáng chân trời + mặt trời vừa chạm dãy núi
  s += `<ellipse cx="330" cy="545" rx="430" ry="64" fill="#FFE9A0" opacity=".8" filter="url(#mo)"/>`;
  s += `<circle cx="${MT.x}" cy="${MT.y}" r="300" fill="url(#quang)"/>`;
  s += `<circle cx="${MT.x}" cy="${MT.y}" r="44" fill="#FFF4BE"/>`;
  // vài cánh chim bay về tổ
  s += `<path d="M612,214 q8,-9 15,0 q8,-8 15,1 M664,250 q6,-7 11,0 q6,-6 11,1 M560,238 q5,-6 9,0 q5,-5 9,1" class="chim" fill="none" stroke="#4A2A30" stroke-width="1.7" stroke-linecap="round" opacity=".8"/>`;

  // LangBiang hai đỉnh in bóng tím
  s += doi(langbiang, 760, '#5B3F66', 'stroke="#3F2B4B" stroke-width="1.4"');
  let gach = '';
  for (const [cx, w] of DINH) {
    for (let i = 0; i < 9; i++) {
      const x = cx + 8 + i * (w * 0.2), y = langbiang(x) + 6 + i * 2;
      gach += `M${f(x)},${f(y)}l${f(-10 - i)},${f(22 + i * 2)}`;
    }
  }
  s += `<path d="${gach}" fill="none" stroke="#3F2B4B" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`;
  // sương chiều hắt nắng dưới chân núi
  s += `<g filter="url(#mo)" fill="#FFB870"><ellipse cx="600" cy="562" rx="340" ry="24" opacity=".6"/><ellipse cx="170" cy="580" rx="260" ry="20" opacity=".65"/></g>`;
  s += may(752, 552, 250, 0.7, '#FFB573') + may(868, 564, 130, 0.65, '#F9A066');

  // dãy đồi xa có rặng thông nhỏ
  s += thongXa(ridge2, -10, W + 10, 12, 24, '#3E2A4C');
  s += doi(ridge2, 760, '#4C3459');
  s += `<g filter="url(#mo)" fill="#F59A68"><ellipse cx="330" cy="648" rx="330" ry="16" opacity=".45"/><ellipse cx="780" cy="642" rx="200" ry="14" opacity=".4"/></g>`;

  // hai sườn đồi thông ôm lấy hồ, nhà đã lên đèn
  let doi3 = '<g id="doi3">';
  doi3 += thongXa(doi3T, -10, 520, 16, 30, '#2C1F39');
  doi3 += doi(doi3T, HO_Y, '#3D2B4A');
  doi3 += thongXa(doi3P, 380, W + 10, 16, 30, '#281C35');
  doi3 += doi(doi3P, HO_Y, '#372644');
  doi3 += rungThong(doi3T, -10, 500, 34, '#2E2139', '#3A2A47', '#231A2C');
  doi3 += rungThong(doi3P, 420, W + 10, 34, '#2A1E35', '#362743', '#231A2C');
  doi3 += bietThu(226, 716, 1) + bietThu(318, 728, 0.8);
  doi3 += nhaTho(276, 700);
  doi3 += thongVua(254, 722, 36, '#2E2139', '#3A2A47', '#231A2C') + thongVua(304, 716, 30, '#2E2139', '#3A2A47', '#231A2C');
  doi3 += '</g>';
  s += doi3;

  // mặt hồ nhuộm màu trời + bóng đồi in xuống nước
  s += `<rect x="-12" y="${HO_Y}" width="${W + 24}" height="170" fill="url(#ho)"/>`;
  s += `<g clip-path="url(#cat-ho)" opacity=".5"><use href="#doi3" transform="translate(0,${HO_Y * 2}) scale(1,-1)"/></g>`;
  s += `<rect x="-12" y="${HO_Y}" width="${W + 24}" height="170" fill="url(#ho-suong)"/>`;
  // vệt nắng vàng loang trên mặt nước, ngay dưới mặt trời
  let nang = '';
  for (let i = 0; i < 36; i++) {
    const y = R(HO_Y + 4, HO_Y + 124), k = (y - HO_Y) / 124;
    const l = R(14, 46) * (0.6 + k);
    nang += `M${f(MT.x + R(-1, 1) * (24 + k * 72) - l / 2)},${f(y)}h${f(l)}`;
  }
  s += `<path class="long-lanh" d="${nang}" stroke="#FFF3B5" stroke-width="2.2" stroke-linecap="round" opacity=".9" fill="none"/>`;
  let song = '';
  for (let i = 0; i < 26; i++) {
    const y = R(HO_Y + 8, HO_Y + 118), x = R(0, W), l = R(18, 70);
    song += `M${f(x)},${f(y)}h${f(l)}`;
  }
  s += `<path d="${song}" stroke="#FFD98A" stroke-width="1.6" stroke-linecap="round" opacity=".6" fill="none"/>`;
  s += `<g filter="url(#mo)" fill="#FFD7A0"><ellipse cx="450" cy="${HO_Y + 4}" rx="380" ry="10" opacity=".5"/><ellipse cx="760" cy="790" rx="170" ry="12" opacity=".35"/></g>`;

  // đồng cỏ lúc chạng vạng, còn một vạt nắng cuối ngày
  s += doi(dongCo, H + 12, 'url(#co)', 'stroke="#2B2433" stroke-width="1.6" stroke-opacity=".5"');
  s += `<ellipse cx="300" cy="960" rx="340" ry="80" fill="#FFB25A" opacity=".3" filter="url(#mo)"/>`;
  // thông gần hai bên
  s += lac(thongLon(158, dongCo(158) + 10, 400, 10), 158, dongCo(158) + 10, 0.9, 0.25);
  s += lac(thongLon(752, dongCo(752) + 6, 236, -4), 752, dongCo(752) + 6, 1, 1.25);
  s += lac(thongLon(832, dongCo(832) + 12, 318, 6), 832, dongCo(832) + 12, 0.9, 1.4);
  s += lac(thongLon(890, dongCo(890) + 18, 392, -8), 890, dongCo(890) + 18, 0.8, 1.5);
  // dải cỏ hồng tháng mười một ở mép đồng cỏ, bắt nắng chiều
  let coHong = '';
  for (let i = 0; i < 150; i++) {
    const x = R(0, W), y = dongCo(x) + R(3, 30);
    coHong += `M${f(x)},${f(y)}q${f(R(-3, 3))},${f(-R(5, 9))} ${f(R(-5, 5))},${f(-R(10, 17))}`;
  }
  s += `<path class="gio" d="${coHong}" fill="none" stroke="#F08FA8" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`;
  // bóng cây đổ dài về bên phải
  s += `<g fill="#1B2626" opacity=".32" filter="url(#mo)"><ellipse cx="290" cy="894" rx="170" ry="11"/><ellipse cx="860" cy="902" rx="120" ry="12"/></g>`;
  // cỏ + hoa dại
  let hoaDai = '';
  const coBang = Array.from({ length: 7 }, () => '');
  for (let i = 0; i < 150; i++) {
    const x = R(0, W), y = R(dongCo(x) + 14, 1190), k = 0.6 + (y - 880) / 420;
    coBang[Math.min(6, Math.max(0, Math.floor((y - 860) / 48)))] += `M${f(x)},${f(y)}l${f(-3 * k)},${f(-9 * k)}M${f(x + 3 * k)},${f(y)}l${f(1 * k)},${f(-11 * k)}M${f(x + 6 * k)},${f(y)}l${f(4 * k)},${f(-8 * k)}`;
  }
  coBang.forEach((d, i) => { if (d) s += `<path class="gio" style="--d:${f(-i * 0.12)}s" d="${d}" fill="none" stroke="#2F4A40" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`; });
  for (let i = 0; i < 46; i++) {
    const x = R(0, W), y = R(dongCo(x) + 20, 1150), k = 0.7 + (y - 880) / 500;
    hoaDai += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.4 * k)}" fill="${pick(['#FFF1D0', '#FFE3A0', '#FFD98A', '#F9B8C4'])}"/>`;
  }
  s += hoaDai;

  // bụi dã quỳ bên phải
  s += `<path class="n" d="${blob(820, 1010, 104, 74, 14, 0.14)}" fill="#4A6B4A"/>`;
  s += `<path d="${blob(790, 990, 60, 40, 10, 0.2)}" fill="#6B8A52" opacity=".8"/>`;
  for (let i = 0; i < 14; i++) s += la(R(730, 890), R(960, 1060), R(22, 34), R(-160, -20), pick(['#3F5F45', '#4F7350']));
  for (const [x, y, k] of [[742, 962, 1], [786, 940, 1.15], [836, 950, 1.05], [880, 972, 1.2], [760, 1004, 1.2], [812, 992, 1.3], [862, 1020, 1.25], [724, 1030, 1.05], [796, 1044, 1.35], [846, 1068, 1.2], [896, 1046, 1.1]]) {
    s += lac(daQuy(x, y, k, R(0, 30)), x, y + 18, 7, x / W * 1.5 + R2(0, 0.4));
  }

  // bóng cô gái đổ dài về bên phải (nắng xiên từ bên trái)
  s += `<ellipse cx="${GAI.x + 120}" cy="${f(GAI.y + 730 * GAI.s)}" rx="190" ry="13" fill="#1B2626" opacity=".42" filter="url(#mo)"/>`;

  // hàng cẩm tú cầu phía sau (nằm sau lưng cô gái)
  const sau = [
    [44, 1104, 38, 'tim'], [128, 1122, 40, 'xanh'], [212, 1108, 36, 'trang'], [290, 1130, 38, 'xanh'],
    [596, 1128, 38, 'hong'], [676, 1108, 40, 'xanh'], [760, 1124, 38, 'tim'], [846, 1106, 40, 'xanh'],
  ];
  for (let i = 0; i < 22; i++) {
    const x = pick([R(-10, 330), R(560, W + 10)]);
    s += la(x, R(1100, 1160), R(30, 44), R(-170, -10), pick(['#3E6A55', '#4A7860', '#35604C']));
  }
  for (const [x, y, r, p] of sau) s += lac(tuCau(x, y, r, TU_CAU[p]), x, y + r, 3.2, x / W * 1.5 + R2(0, 0.4));

  // cô gái
  // cô gái đứng yên; chỉ tóc, hoa, tai thỏ, ruy băng và gấu váy động theo gió
  s += `<g id="co-gai" transform="translate(${GAI.x},${GAI.y}) scale(${GAI.s})">${coGai()}</g>`;

  // cẩm tú cầu tiền cảnh (che bàn chân)
  const cum = [
    [70, 1178, 48, 'xanh'], [166, 1196, 46, 'hong'], [256, 1188, 46, 'xanh'], [336, 1184, 40, 'tim'],
    [410, 1178, 38, 'xanh'], [486, 1176, 38, 'trang'], [566, 1184, 42, 'xanh'], [660, 1184, 46, 'tim'],
    [758, 1198, 48, 'xanh'], [850, 1180, 46, 'hong'],
    [20, 1246, 46, 'trang'], [118, 1262, 48, 'tim'], [214, 1266, 46, 'xanh'], [306, 1262, 44, 'trang'],
    [392, 1266, 42, 'hong'], [476, 1264, 44, 'xanh'], [564, 1262, 46, 'tim'], [660, 1262, 46, 'xanh'],
    [760, 1270, 46, 'trang'], [852, 1256, 48, 'xanh'],
  ];
  let laTC = '';
  for (let i = 0; i < 46; i++) {
    laTC += la(R(-10, W + 10), R(1170, 1290), R(34, 52), R(-170, -10), pick(['#3E6A55', '#4A7860', '#35604C']));
  }
  s += laTC;
  for (const [x, y, r, p] of cum) s += lac(tuCau(x, y, r, TU_CAU[p]), x, y + r, 3.2, x / W * 1.5 + R2(0, 0.4));

  // cánh hoa bị gió cuốn bay ngang tranh (chỉ hiện khi tranh động)
  for (let i = 0; i < 10; i++) {
    const mau = ['#FFFFFF', '#CFE6F8', '#F9C9D8', '#FFE9B0'][Math.floor(R2(0, 4))];
    s += `<g transform="translate(${f(R2(70, 720))},${f(R2(430, 1090))})"><g class="bay" style="--d:${f(-R2(0, 4))}s;--dx:${f(R2(170, 300))}px;--dy:${f(R2(-60, 40))}px">`
      + `<path class="xoay" d="M0,0 C3,-4.5 10,-4.5 13,0 C10,4.5 3,4.5 0,0Z" fill="${mau}" stroke="${INK}" stroke-width=".6" stroke-opacity=".5"/></g></g>`;
  }
  // gốc thông to sát mép trái in bóng sẫm, mép phải bắt một viền nắng; cành rủ phía trên
  s += `<path class="n" fill="#2E2230" d="M10,1300 C26,900 42,500 50,-20 L98,-20 C92,500 98,900 116,1300 Z"/>`;
  s += `<path fill="#C76A35" opacity=".7" d="M89,-20 L98,-20 C92,500 98,900 116,1300 L105,1300 C89,900 83,500 89,-20Z"/>`;
  let vo = '';
  for (let i = 0; i < 26; i++) {
    const y = R(20, 1080), x = 50 + R(-18, 26) + y * 0.01;
    vo += `M${f(x)},${f(y)}q${f(R(-4, 4))},${f(R(14, 26))} ${f(R(-3, 3))},${f(R(30, 52))}`;
  }
  s += `<path d="${vo}" fill="none" stroke="#1A1220" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
  s += lac(canhThong([[86, 236], [150, 214], [226, 206], [300, 176], [352, 168]], 7, 6) + canhThong([[170, 212], [200, 250], [236, 268]], 4, 3), 86, 236, 2.2, 0.1);
  s += lac(canhThong([[84, 92], [150, 70], [230, 76], [300, 48], [380, 52]], 6, 6), 84, 92, 2, 0.2);
  s += lac(canhThong([[W + 10, 34], [840, 60], [770, 62], [706, 96], [660, 98]], 6, 5), W + 10, 34, -2, 1.5);
  s += lac(canhThong([[W + 10, 150], [860, 158], [820, 190]], 4, 3), W + 10, 150, -2.6, 1.6);
  // tú cầu che gốc thông
  s += lac(tuCau(30, 1200, 44, TU_CAU.trang), 30, 1244, 3.2, 0.05) + lac(tuCau(104, 1232, 40, TU_CAU.tim), 104, 1272, 3.2, 0.2);
  return s;
}

/* ============================================================
   CẢNH 2: SÂN VƯỜN LA MOZZA LÚC HOÀNG HÔN
   Vẽ theo ảnh chụp thật của quán: ngồi ngoài vườn dưới những tán dù vải kem khung gỗ, nền sỏi,
   bàn bát giác mặt đá trắng chân sắt uốn, ghế sắt đen lưng mắt cáo có nệm kem viền đen,
   hàng cây bụi rậm xen hoa tím, bờ đá hộc bên trái, cây tùng bên phải, lá to ở góc dưới phải,
   nhìn ra khu biệt thự trắng của Đà Lạt trên đồi thông và dãy núi xa. Ánh sáng đổi sang hoàng hôn.
   ============================================================ */
const LM_MT = { x: 128, y: 536 }; // mặt trời lặn sau dãy đồi bên trái
const lmNuiXa = (x) => 566 + 10 * Math.sin(x / 140 + 1) + 5 * Math.sin(x / 53) - 22 * g(x, 560, 220);
const lmDoiT = (x) => 566 + 64 * (1 - g(x, 0, 300)) + 5 * Math.sin(x / 33);       // đồi thông bên trái
const lmDoiP = (x) => 560 + 76 * (1 - g(x, 900, 260)) + 5 * Math.sin(x / 29 + 1); // đồi thông bên phải
const SAN_Y = 892; // mép nền sỏi (chân hàng cây)
const SAT = '#26222C'; // sắt uốn sơn đen
const DA = ['#B79C7C', '#A88D6E', '#C4AA88', '#9A8062', '#BCA07E']; // đá hộc màu nâu vàng

function tuongDa(x0, y0, x1, y1, id) {
  // bờ đá hộc: nền vữa + các viên đá xếp so le
  let s = `<clipPath id="${id}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/></clipPath>`;
  s += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#8A7359"/><g clip-path="url(#${id})">`;
  for (let y = y0; y < y1;) {
    const h = R(20, 30);
    for (let x = x0 - R(0, 30); x < x1;) {
      const w = R(28, 58);
      s += `<rect x="${f(x)}" y="${f(y)}" width="${f(w - 3)}" height="${f(h - 3)}" rx="8" fill="${pick(DA)}" stroke="${INK}" stroke-width=".8" stroke-opacity=".4"/>`;
      x += w;
    }
    y += h;
  }
  return s + '</g>';
}
function bietThuTrang(x, y, k, mai, sang) {
  // biệt thự trắng mái dốc kiểu Pháp nhìn từ xa; sang = cửa sổ đã lên đèn
  const w = 30 * k, h = 19 * k;
  const cua = sang ? '#FFD98A' : '#9AA3BD';
  return `<g transform="translate(${f(x)},${f(y)})">`
    + `<path class="nx" d="M0,0 V${f(-h)} H${f(w)} V0Z" fill="#F6E6D2"/>`
    + `<path class="nx" d="M${f(-3 * k)},${f(-h)} L${f(w * 0.28)},${f(-h - 15 * k)} L${f(w * 0.78)},${f(-h - 15 * k)} L${f(w + 3 * k)},${f(-h)}Z" fill="${mai}"/>`
    + `<path class="nx" d="M${f(w * 0.54)},0 V${f(-h - 3 * k)} L${f(w * 0.72)},${f(-h - 19 * k)} L${f(w * 0.9)},${f(-h - 3 * k)} V0Z" fill="#FBEEDD"/>`
    + `<path d="M${f(w * 0.5)},${f(-h - 2 * k)} L${f(w * 0.72)},${f(-h - 21 * k)} L${f(w * 0.94)},${f(-h - 2 * k)}" fill="none" stroke="${mai}" stroke-width="${f(2.6 * k)}" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<path d="M${f(w * 0.12)},${f(-h * 0.7)} v${f(h * 0.34)} M${f(w * 0.32)},${f(-h * 0.7)} v${f(h * 0.34)} M${f(w * 0.72)},${f(-h * 0.8)} v${f(h * 0.4)}" stroke="${cua}" stroke-width="${f(3 * k)}" stroke-linecap="round"/>`
    + '</g>';
}
function tanDu(cx, cy, rx, ry) {
  // tán dù vải kem nhìn từ dưới lên: 8 múi, nan gỗ toả từ ổ dù, diềm vải rủ ở mép xa
  const V = [];
  for (let k = 0; k < 8; k++) {
    const a = (22.5 + 45 * k) * Math.PI / 180;
    V.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  const hub = [cx, cy - 8];
  let diem = '';
  for (let k = 0; k < 3; k++) { // ba cạnh ở nửa dưới (mép xa của tán)
    const A = V[k], B = V[k + 1], n = 6;
    let d = `M${P(A)}`;
    for (let i = 1; i <= n; i++) {
      const p0 = [A[0] + (B[0] - A[0]) * (i - 1) / n, A[1] + (B[1] - A[1]) * (i - 1) / n];
      const p1 = [A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n];
      d += ` Q${f((p0[0] + p1[0]) / 2)},${f((p0[1] + p1[1]) / 2 + 20)} ${P(p1)}`;
    }
    diem += `<path class="n nh" d="${d}Z" fill="#E6D9BC"/>`;
  }
  let s = `<g class="vay-gio">${diem}</g>`;
  for (let k = 0; k < 8; k++) s += `<path d="M${P(hub)} L${P(V[k])} L${P(V[(k + 1) % 8])}Z" fill="${k % 2 ? '#F7EEDA' : '#EEE2C6'}"/>`;
  s += `<ellipse cx="${cx - rx * 0.25}" cy="${cy + ry * 0.2}" rx="${rx * 0.5}" ry="${ry * 0.6}" fill="#FFD9A0" opacity=".35"/>`;
  s += `<path class="n" d="M${V.map(P).join(' L')}Z" fill="none"/>`;
  let nan = '', chong = '';
  for (let k = 0; k < 8; k++) {
    nan += `M${P(hub)}L${P(V[k])}`;
    chong += `M${cx},${cy + 22}L${f(hub[0] + (V[k][0] - hub[0]) * 0.52)},${f(hub[1] + (V[k][1] - hub[1]) * 0.52)}`;
  }
  s += `<path d="${nan}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/><path d="${nan}" fill="none" stroke="#B98A55" stroke-width="2.8" stroke-linecap="round"/>`;
  s += `<path d="${chong}" fill="none" stroke="#8A6238" stroke-width="2" stroke-linecap="round"/>`;
  return s + `<circle class="n nh" cx="${hub[0]}" cy="${hub[1]}" r="6" fill="#B98A55"/>`;
}
function tanDuGan() {
  // mép tán dù ngay trên đầu người xem, chiếm dải trên cùng của tranh
  const E = [[-20, 214], [60, 196], [330, 150], [640, 118], [920, 70]];
  const hub = [-70, -120];
  let s = '<path d="M-20,-20 L920,-20 L920,70 L640,118 L330,150 L60,196 L-20,214Z" fill="#F4EAD3"/>';
  for (let i = 0; i < E.length - 1; i += 2) s += `<path d="M${P(hub)} L${P(E[i])} L${P(E[i + 1])}Z" fill="#E9DDC0"/>`;
  s += '<path d="M-20,214 L60,196 L330,150 L640,118 L920,70 L920,40 L-20,150Z" fill="#FFD9A0" opacity=".3"/>';
  let diem = '';
  for (let i = 0; i < E.length - 1; i++) {
    const A = E[i], B = E[i + 1], n = Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 46);
    let d = `M${P(A)}`;
    for (let j = 1; j <= n; j++) {
      const p0 = [A[0] + (B[0] - A[0]) * (j - 1) / n, A[1] + (B[1] - A[1]) * (j - 1) / n];
      const p1 = [A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n];
      d += ` Q${f((p0[0] + p1[0]) / 2)},${f((p0[1] + p1[1]) / 2 + 26)} ${P(p1)}`;
    }
    diem += `<path class="n nh" d="${d}Z" fill="#E6D9BC"/>`;
  }
  s += `<g class="vay-gio">${diem}</g>`;
  s += `<path class="n" d="M${E.map(P).join(' L')}" fill="none"/>`;
  let nan = '';
  for (const e of E) nan += `M${P(hub)}L${P(e)}`;
  nan += `M${P(hub)}L920,-20`;
  return s + `<path d="${nan}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="${nan}" fill="none" stroke="#B98A55" stroke-width="3.4" stroke-linecap="round"/>`;
}
function hoaTim(cx, baseY, h, n, mau = ['#9B87D6', '#8672C4', '#B09EE6']) {
  // một bụi hoa tím (xô thơm, oải hương): thân xoè hình quạt, đầu mỗi thân là một bông dài
  let than = '', bong = '';
  for (let i = 0; i < n; i++) {
    const a = (-90 + (i / (n - 1) - 0.5) * 72 + R(-6, 6)) * Math.PI / 180;
    const l = h * R(0.72, 1.05);
    const x = cx + Math.cos(a) * l, y = baseY + Math.sin(a) * l;
    than += `M${f(cx + R(-7, 7))},${baseY}Q${f((cx + x) / 2 + R(-5, 5))},${f((baseY + y) / 2)} ${f(x)},${f(y)}`;
    bong += `<g transform="translate(${f(x)},${f(y)}) rotate(${f(a * 180 / Math.PI + 90)})"><ellipse cx="0" cy="-10" rx="4.2" ry="12" fill="${pick(mau)}" stroke="${INK}" stroke-width=".7" stroke-opacity=".5"/>`
      + `<path d="M-3,-4 h6 M-3.6,-10 h7.2 M-2.6,-16 h5.2" stroke="#6C5AAE" stroke-width=".9"/></g>`;
  }
  return `<path d="${than}" fill="none" stroke="#5E8A6A" stroke-width="1.7" stroke-linecap="round"/>` + bong;
}
function hangCay(yDinh, yDay) {
  // hàng cây bụi rậm sau chỗ ngồi: khối nền, mép trên lởm chởm, lá dài mọc chồng lên nhau
  let s = `<rect x="-12" y="${yDinh + 16}" width="${W + 24}" height="${yDay - yDinh}" fill="#3F5F49"/>`;
  for (let x = -10; x < W + 20; x += R(34, 52)) {
    s += `<path d="${blob(x, yDinh + R(8, 24), R(30, 44), R(20, 30), 9, 0.2)}" fill="${pick(['#3F5F49', '#47694F', '#3A5843'])}"/>`;
  }
  for (let c = 0; c < 10; c++) { // chia cụm để mỗi cụm lay riêng theo gió
    const xc = 0 + c * 100;
    let cum = '';
    for (let i = 0; i < 15; i++) {
      cum += la(xc + R(-62, 62), R(yDinh + 6, yDay - 26), R(24, 40), R(-128, -52), pick(['#4F7A55', '#5E8A60', '#6E9A6A', '#456E4D']));
    }
    s += lac(cum, xc, yDay, 1.3, xc / W * 1.5 + R2(0, 0.3));
  }
  return s;
}
function cayTung(x, y) {
  // cây tùng bên phải: thân vặn, tán lá dày xếp thành từng mảng
  let s = `<path d="M${x},${y} C${x - 8},${y - 90} ${x + 16},${y - 150} ${x - 6},${y - 230} C${x - 18},${y - 290} ${x + 4},${y - 330} ${x - 8},${y - 380}" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>`;
  s += `<path d="M${x},${y} C${x - 8},${y - 90} ${x + 16},${y - 150} ${x - 6},${y - 230} C${x - 18},${y - 290} ${x + 4},${y - 330} ${x - 8},${y - 380}" fill="none" stroke="#6B4E3A" stroke-width="14" stroke-linecap="round"/>`;
  const mang = [[-4, -500, 62, 44], [-46, -440, 58, 40], [44, -430, 60, 44], [-10, -384, 76, 46], [-58, -330, 56, 40], [52, -318, 62, 44], [0, -280, 70, 42], [-44, -214, 52, 36], [50, -196, 54, 38], [6, -150, 50, 32]];
  for (const [dx, dy, rx, ry] of mang) {
    s += `<path class="n nh" d="${blob(x + dx, y + dy, rx, ry, 12, 0.18)}" fill="${pick(['#2F5140', '#37604A', '#2A4838'])}"/>`;
    s += `<path d="${blob(x + dx - rx * 0.3, y + dy - ry * 0.35, rx * 0.45, ry * 0.3, 8, 0.2)}" fill="#7FA36A" opacity=".55"/>`;
    s += kim(x + dx + R(-10, 10), y + dy + ry * 0.5, 16, 90, 70, 9, '#24402F');
  }
  return s;
}
function laTo(x, y, k, rot, mau) {
  // lá to xẻ thuỳ ở tiền cảnh (góc dưới phải trong ảnh)
  let s = `<g transform="translate(${f(x)},${f(y)}) rotate(${f(rot)})">`;
  for (const a of [-76, -38, 0, 38, 76]) {
    const l = k * (a === 0 ? 1 : Math.abs(a) < 40 ? 0.9 : 0.68);
    s += `<g transform="rotate(${a})"><path class="n nh" d="M0,0 C${f(l * 0.24)},${f(-l * 0.3)} ${f(l * 0.3)},${f(-l * 0.7)} 0,${f(-l)} C${f(-l * 0.3)},${f(-l * 0.7)} ${f(-l * 0.24)},${f(-l * 0.3)} 0,0Z" fill="${mau}"/>`
      + `<path d="M0,${f(-l * 0.08)} V${f(-l * 0.86)}" stroke="#3E6B43" stroke-width="1.3" opacity=".7"/></g>`;
  }
  return s + '</g>';
}
function gheSat(x, y, lat) {
  // ghế sắt đen lưng mắt cáo, nệm kem viền đen. lat = -1 thì lật ngang (ghế quay mặt sang trái)
  const g1 = `<g transform="translate(${x},${y}) scale(${lat},1)">`;
  let s = '';
  // bốn chân + tay vịn
  s += `<path d="M-40,0 C-42,40 -45,80 -48,114 M40,0 C42,40 45,80 48,114 M-30,-6 C-30,36 -28,70 -26,96 M30,-6 C30,36 28,70 26,96" fill="none" stroke="${SAT}" stroke-width="4.6" stroke-linecap="round"/>`;
  s += `<path d="M-45,70 H45" stroke="${SAT}" stroke-width="3.4"/>`;
  // nệm lưng (nhìn từ sau thì nệm nằm sau lớp mắt cáo)
  s += `<rect x="-36" y="-108" width="72" height="94" rx="12" fill="#F1E8D4" stroke="${SAT}" stroke-width="2.4"/>`;
  // khung lưng mắt cáo
  let mat = '';
  for (let i = 1; i < 4; i++) mat += `M${-42 + i * 21},-116V-12`;
  for (let j = 1; j < 5; j++) mat += `M-42,${-116 + j * 21}H42`;
  s += `<path d="${mat}" fill="none" stroke="${SAT}" stroke-width="2.6"/>`;
  s += `<rect x="-42" y="-116" width="84" height="106" rx="10" fill="none" stroke="${SAT}" stroke-width="5"/>`;
  // nệm ngồi + tay vịn uốn
  s += `<path d="M-44,-12 H44 L50,6 H-50Z" fill="#F4ECDB" stroke="${SAT}" stroke-width="2.4" stroke-linejoin="round"/>`;
  s += `<path d="M-42,-60 C-66,-62 -70,-30 -52,-14 M42,-60 C66,-62 70,-30 52,-14" fill="none" stroke="${SAT}" stroke-width="4.2" stroke-linecap="round"/>`;
  return g1 + s + '</g>';
}
function banAn(cx, cy) {
  // bàn bát giác mặt đá trắng lấm tấm, chân sắt uốn
  let s = '';
  // chân sắt uốn hai bên + vòng giằng
  s += `<path d="M${cx - 74},${cy + 12} C${cx - 74},${cy + 66} ${cx - 14},${cy + 62} ${cx - 10},${cy + 96} C${cx - 6},${cy + 134} ${cx - 70},${cy + 140} ${cx - 88},${cy + 190}`
    + ` M${cx + 74},${cy + 12} C${cx + 74},${cy + 66} ${cx + 14},${cy + 62} ${cx + 10},${cy + 96} C${cx + 6},${cy + 134} ${cx + 70},${cy + 140} ${cx + 88},${cy + 190}" fill="none" stroke="${SAT}" stroke-width="5.4" stroke-linecap="round"/>`;
  s += `<ellipse cx="${cx}" cy="${cy + 146}" rx="50" ry="10" fill="none" stroke="${SAT}" stroke-width="4"/>`;
  s += `<path d="M${cx - 40},${cy + 14} C${cx - 36},${cy + 50} ${cx - 8},${cy + 56} ${cx},${cy + 84} C${cx + 8},${cy + 56} ${cx + 36},${cy + 50} ${cx + 40},${cy + 14}" fill="none" stroke="${SAT}" stroke-width="3.6" stroke-linecap="round"/>`;
  // mặt bàn bát giác (nhìn nghiêng nên dẹt) + độ dày
  const V = [];
  for (let k = 0; k < 8; k++) {
    const a = (22.5 + 45 * k) * Math.PI / 180;
    V.push([cx + 132 * Math.cos(a), cy + 31 * Math.sin(a)]);
  }
  s += `<path class="n" d="M${V.map((p) => P([p[0], p[1] + 10])).join(' L')}Z" fill="#CFC8B8"/>`;
  s += `<path class="n" d="M${V.map(P).join(' L')}Z" fill="#F6F2E8"/>`;
  let lam = '';
  for (let i = 0; i < 46; i++) {
    const a = R(0, 6.2832), d = Math.sqrt(rnd()) * 0.86;
    lam += `<circle cx="${f(cx + Math.cos(a) * 132 * d)}" cy="${f(cy + Math.sin(a) * 31 * d)}" r="${f(R(0.8, 1.7))}" fill="${pick(['#B9B2A2', '#D9C7A0', '#9E988C'])}"/>`;
  }
  s += lam;
  // pizza trên đĩa: viền bánh phồng, phô mai, cà chua, lá húng
  s += `<ellipse class="n nh" cx="${cx - 26}" cy="${cy + 6}" rx="62" ry="15" fill="#FBF8F0"/>`;
  s += `<ellipse class="n nh" cx="${cx - 26}" cy="${cy + 4}" rx="54" ry="12.5" fill="#E0AE62"/>`;
  s += `<ellipse cx="${cx - 26}" cy="${cy + 4}" rx="45" ry="9.6" fill="#F3D48A"/>`;
  for (const [dx, dy] of [[-30, -2], [-10, 3], [10, -3], [26, 2], [-20, 5], [2, 6], [30, -4]]) s += `<ellipse cx="${cx - 26 + dx}" cy="${cy + 4 + dy}" rx="5.5" ry="2.6" fill="#C9482F"/>`;
  for (const [dx, dy, r] of [[-22, -4, 20], [-2, -1, -30], [18, 4, 40], [-34, 3, 60]]) s += `<ellipse cx="${cx - 26 + dx}" cy="${cy + 4 + dy}" rx="4.6" ry="2" transform="rotate(${r} ${cx - 26 + dx} ${cy + 4 + dy})" fill="#4F8A4B"/>`;
  // tô mì Ý
  s += `<ellipse class="n nh" cx="${cx + 62}" cy="${cy - 8}" rx="36" ry="10" fill="#FBF8F0"/>`;
  s += `<ellipse cx="${cx + 62}" cy="${cy - 8}" rx="26" ry="6.4" fill="#E9B45A"/>`;
  s += `<path d="M${cx + 42},${cy - 8} q8,-6 16,0 q8,6 16,0 M${cx + 46},${cy - 5} q8,-5 14,0 q7,5 14,0" fill="none" stroke="#C98A32" stroke-width="1.3"/>`;
  // đĩa bánh mì + giá gỗ tam giác
  s += `<ellipse class="n nh" cx="${cx - 96}" cy="${cy - 6}" rx="24" ry="7" fill="#FBF8F0"/><ellipse cx="${cx - 96}" cy="${cy - 8}" rx="14" ry="4.4" fill="#D9A866" stroke="${INK}" stroke-width="1"/>`;
  s += `<path class="n nh" d="M${cx - 60},${cy - 12} L${cx - 46},${cy - 42} L${cx - 34},${cy - 12}Z" fill="#A9784B"/>`;
  // chai dầu ô liu + ly nước
  s += `<path class="n nh" d="M${cx + 4},${cy - 16} V${cy - 44} C${cx + 4},${cy - 50} ${cx + 8},${cy - 50} ${cx + 8},${cy - 56} H${cx + 14} C${cx + 14},${cy - 50} ${cx + 18},${cy - 50} ${cx + 18},${cy - 44} V${cy - 16}Z" fill="#6E8A52"/>`;
  s += `<rect x="${cx + 7}" y="${cy - 61}" width="8" height="6" rx="1.5" fill="${SAT}"/>`;
  s += `<path d="M${cx + 24},${cy - 44} L${cx + 26},${cy - 16} H${cx + 40} L${cx + 42},${cy - 44}Z" fill="#FFE9B8" fill-opacity=".75" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
  return s;
}

// Bộ bàn ghế: x, y là chỗ chân bàn chạm đất, k là độ phóng so với nét vẽ gốc.
// Cô gái cao khoảng 830 đơn vị, bàn ăn thật cao gần nửa người nên mặt bàn phải cách đất khoảng 190 * k đơn vị.
const BAN = { x: 684, y: 1136, k: 1.7 };

function canhLaMozza() {
  let s = '';

  // trời hoàng hôn: tím nhạt phía trên, xuống hồng san hô, cam rồi vàng sát chân trời
  s += `<rect x="-12" y="-12" width="${W + 24}" height="800" fill="url(#lm-troi)"/>`;
  s += may(600, 250, 360, 0.5, '#E58FA0') + may(170, 300, 300, 0.45, '#D98BB0') + may(420, 190, 300, 0.35, '#C59AD0');
  s += may(660, 392, 300, 0.6, '#FFD3A0') + may(250, 430, 280, 0.55, '#FFC99A') + may(470, 476, 240, 0.5, '#FFE2A8');
  s += `<g fill="#FFF0B8" opacity=".8"><ellipse cx="540" cy="516" rx="240" ry="7"/><ellipse cx="250" cy="532" rx="160" ry="6"/></g>`;
  // quầng sáng chân trời + mặt trời lặn sau dãy đồi bên trái
  s += `<ellipse cx="380" cy="560" rx="520" ry="72" fill="#FFE9A8" opacity=".85" filter="url(#mo)"/>`;
  s += `<circle cx="${LM_MT.x}" cy="${LM_MT.y}" r="280" fill="url(#quang)"/>`;
  s += `<circle cx="${LM_MT.x}" cy="${LM_MT.y}" r="42" fill="#FFF4BE"/>`;
  s += `<path class="chim" d="M560,330 q8,-9 15,0 q8,-8 15,1 M612,366 q6,-7 11,0 q6,-6 11,1" fill="none" stroke="#5A3F4A" stroke-width="1.7" stroke-linecap="round" opacity=".8"/>`;

  // dãy núi xa + hai sườn đồi thông
  s += doi(lmNuiXa, 760, '#A99BC6');
  s += `<g filter="url(#mo)" fill="#FFE2C2"><ellipse cx="520" cy="600" rx="380" ry="16" opacity=".7"/></g>`;
  s += thongXa(lmDoiT, -10, 520, 14, 26, '#587558') + doi(lmDoiT, 760, '#6E8A68');
  s += thongXa(lmDoiP, 380, W + 10, 14, 26, '#52704F') + doi(lmDoiP, 760, '#668362');

  // khu biệt thự trắng của Đà Lạt nằm giữa hai sườn đồi, vài nhà vừa lên đèn
  const nha = [];
  for (let i = 0; i < 26; i++) {
    const x = R(110, 880);
    nha.push([x, R(Math.max(lmDoiT(x), lmDoiP(x)) - 2, 668), R(0.75, 1.25)]);
  }
  nha.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of nha) {
    s += `<path d="${blob(x - 14 * k, y - 8 * k, 13 * k, 12 * k, 8, 0.2)}" fill="${pick(['#4F7354', '#5B8060', '#476A4C'])}"/>`;
    s += bietThuTrang(x, y, k, pick(['#7C7690', '#B5604A', '#8E6E7A', '#6E7C8C']), rnd() < 0.3);
  }
  s += `<g filter="url(#mo)" fill="#FFD3B0"><ellipse cx="450" cy="664" rx="420" ry="12" opacity=".45"/></g>`;

  // mái ngói đất nung của dãy nhà bên dưới, ló lên sau hàng cây
  const ngoi = 'M436,690 H672 V652 H452Z';
  s += `<path class="n nh" d="${ngoi}" fill="#B5604A"/>`;
  let gan = 'M444,671H672';
  for (let x = 458; x < 672; x += 14) gan += `M${x},654V690`;
  s += `<path d="${gan}" stroke="#8E4230" stroke-width="1.1" opacity=".6" fill="none"/>`;

  // hàng cây bụi rậm + các bụi hoa tím xen giữa
  s += hangCay(672, SAN_Y + 10);
  for (const [x, h, n] of [[36, 150, 9], [120, 170, 10], [210, 140, 8], [530, 120, 7], [640, 150, 9], [760, 130, 8]]) {
    s += lac(hoaTim(x, SAN_Y - 30, h, n, ['#9B6FD0', '#8457BE', '#B08AE0']), x, SAN_Y - 30, 4, x / W * 1.5 + R2(0, 0.4));
  }

  // cây tùng bên phải
  s += lac(cayTung(842, SAN_Y + 10), 842, SAN_Y + 10, 0.8, 1.45);

  // nền sỏi
  s += `<rect x="-12" y="${SAN_Y}" width="${W + 24}" height="${H - SAN_Y + 12}" fill="url(#lm-san)"/>`;
  let soi = '';
  for (let i = 0; i < 620; i++) {
    const y = R(SAN_Y + 2, H), k = 0.6 + (y - SAN_Y) / 300;
    soi += `<ellipse cx="${f(R(0, W))}" cy="${f(y)}" rx="${f(R(2.6, 5) * k)}" ry="${f(R(1.6, 3) * k)}" fill="${pick(['#E3D3B4', '#CDB893', '#BBA47E', '#D8C6A2', '#A9906C'])}"/>`;
  }
  s += soi;
  s += `<ellipse cx="300" cy="1010" rx="360" ry="90" fill="#FFB86B" opacity=".22" filter="url(#mo)"/>`;

  // bờ đá hộc bên trái, trên bờ có bụi hoa tím
  s += tuongDa(-12, 884, 168, 1004, 'lm-da');
  s += `<path class="n nh" d="M-12,884 H168 V1004" fill="none"/>`;
  s += lac(hoaTim(60, 890, 120, 9, ['#9B6FD0', '#8457BE', '#B08AE0']), 60, 890, 4, 0.1 + R2(0, 0.3));

  // tán dù vải kem: một tán ngay trên đầu, một tán che bàn ăn
  s += `<path d="M${BAN.x},300 V${BAN.y - 16}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${BAN.x},300 V${BAN.y - 16}" stroke="#B98A55" stroke-width="9.4" stroke-linecap="round"/>`;
  s += `<path d="M${BAN.x - 3},330 V${BAN.y - 26}" stroke="#D9B07A" stroke-width="2" opacity=".7"/>`;
  s += tanDu(BAN.x, 300, 252, 54);
  s += tanDuGan();

  // bàn ghế: ghế sau bàn, bàn bát giác, ghế bên phải quay lưng về phía người xem
  // Cả bộ vẽ quanh chân bàn (716, 1194) rồi phóng theo BAN.k, để mặt bàn cao ngang hông cô gái.
  s += `<ellipse cx="${BAN.x + 44 * BAN.k}" cy="${BAN.y + 4}" rx="${f(210 * BAN.k)}" ry="${f(15 * BAN.k)}" fill="#3A2B3F" opacity=".3" filter="url(#mo)"/>`;
  s += `<g class="ban-ghe" transform="translate(${BAN.x},${BAN.y}) scale(${BAN.k}) translate(-716,-1194)">`;
  s += gheSat(604, 1078, 1);
  s += banAn(716, 1004);
  s += gheSat(852, 1094, -1);
  s += '</g>';

  // bóng cô gái đổ dài về bên phải (nắng xiên từ trái)
  s += `<ellipse cx="${GAI.x + 110}" cy="${f(GAI.y + 732 * GAI.s)}" rx="170" ry="13" fill="#3A2B3F" opacity=".34" filter="url(#mo)"/>`;

  // cô gái đứng yên; tóc, hoa, tai thỏ, ruy băng và gấu váy động theo gió
  s += `<g id="co-gai" transform="translate(${GAI.x},${GAI.y}) scale(${GAI.s})">${coGai()}</g>`;

  // tiền cảnh: lá to xẻ thuỳ ở góc dưới phải, bụi hoa tím ở góc dưới trái
  for (const [x, y, k, rot] of [[792, 1262, 92, -18], [872, 1196, 84, 10], [836, 1300, 100, 30], [742, 1304, 78, -44], [896, 1290, 86, 52]]) {
    s += `<path d="M${x},${y} Q${x + 10},${y + 60} ${x + 4},${H + 20}" fill="none" stroke="#4E7A4A" stroke-width="4" stroke-linecap="round"/>`;
    s += lac(laTo(x, y, k, rot, pick(['#6FA35C', '#5B8F4E', '#7DB068'])), x, y + 40, 3, x / W * 1.5 + R2(0, 0.4));
  }
  for (const [x, h, n] of [[40, 150, 10], [118, 128, 9], [190, 104, 8]]) {
    s += lac(hoaTim(x, H + 14, h, n, ['#9B6FD0', '#8457BE', '#B08AE0']), x, H + 14, 3.6, x / W * 1.5 + R2(0, 0.4));
  }

  // cánh hoa bị gió cuốn bay ngang tranh (chỉ hiện khi tranh động)
  for (let i = 0; i < 9; i++) {
    const mau = ['#FFFFFF', '#CFE6F8', '#F9C9D8', '#C9B8F0'][Math.floor(R2(0, 4))];
    s += `<g transform="translate(${f(R2(120, 640))},${f(R2(430, 1090))})"><g class="bay" style="--d:${f(-R2(0, 4))}s;--dx:${f(R2(150, 260))}px;--dy:${f(R2(-60, 40))}px">`
      + `<path class="xoay" d="M0,0 C3,-4.5 10,-4.5 13,0 C10,4.5 3,4.5 0,0Z" fill="${mau}" stroke="${INK}" stroke-width=".6" stroke-opacity=".5"/></g></g>`;
  }
  return s;
}

/* ============================================================
   CẢNH 03: ĐÊM GIÁNG SINH TRƯỚC NHÀ THỜ ĐỨC BÀ SÀI GÒN
   Nhà thờ gạch đỏ hai tháp chuông mái nhọn, cửa sổ hoa hồng, tượng Đức Mẹ Hoà Bình phía trước,
   cây thông Noel bên trái, dây đèn giăng ngang, tuyết giả rơi (kiểu xịt tuyết ngoài phố đêm Noel),
   chậu trạng nguyên đỏ ở tiền cảnh. Phía xa là nhà cao tầng Sài Gòn lên đèn.
   ============================================================ */
const DB = { x: 664, nen: 968 }; // trục giữa mặt tiền nhà thờ, mép nền quảng trường
const GACH = '#B4513C', GACH_DAM = '#8E3A2C', VIEN = '#F2E3C6', MAI = '#5C6A86';
const MAU_DEN = ['#FFE08A', '#FF8A7A', '#9FE3B4', '#FFF6DE', '#9FCBFF'];

function denNhay(x, y, r, i) {
  // một bóng đèn nhỏ; vài bóng nhấp nháy khi tranh động (chu kỳ 2 giây để GIF lặp liền)
  const m = MAU_DEN[i % MAU_DEN.length];
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.4)}" fill="${m}" opacity=".22"/><circle${i % 3 === 0 ? ` class="nhap" style="--d:${f(-(i % 5) * 0.4)}s"` : ''} cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${m}"/>`;
}
function dayDen(x0, y0, x1, y1, vong, buoc, lech = 0) {
  // dây đèn võng xuống giữa, bóng đặt đều theo dây
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + vong * 2;
  let s = `<path d="M${x0},${y0} Q${f(cx)},${f(cy)} ${x1},${y1}" fill="none" stroke="#2A2440" stroke-width="1.3" opacity=".75"/>`;
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / buoc));
  for (let i = 1; i < n; i++) {
    const t = i / n, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    s += denNhay(x, y + 3, 3.2, i + lech);
  }
  return s;
}
function thapChuong(x0, x1) {
  // một tháp chuông: thân gạch, gờ trắng, tầng chuông có cửa vòm, mái nhọn lợp tôn xám xanh, thánh giá
  const w = x1 - x0, cx = (x0 + x1) / 2;
  let s = `<path class="n" d="M${x0},${DB.nen} V360 H${x1} V${DB.nen}Z" fill="${GACH}"/>`;
  // hàng gạch
  let g = '';
  for (let y = 380; y < DB.nen; y += 18) g += `M${x0},${y}H${x1}`;
  s += `<path d="${g}" stroke="${GACH_DAM}" stroke-width=".8" opacity=".45"/>`;
  // gờ trắng và trụ góc
  for (const y of [560, 760]) s += `<path class="n nh" d="M${x0 - 6},${y} H${x1 + 6} V${y + 14} H${x0 - 6}Z" fill="${VIEN}"/>`;
  s += `<path class="n nh" d="M${x0},${DB.nen} V360 H${x0 + 10} V${DB.nen}Z M${x1 - 10},${DB.nen} V360 H${x1}V${DB.nen}Z" fill="${GACH_DAM}"/>`;
  // cửa sổ vòm nhọn sáng đèn ở hai tầng
  for (const [y, h] of [[600, 120], [800, 110]]) {
    s += `<path class="n nh" d="M${cx - 16},${y + h} V${y + 22} Q${cx - 16},${y} ${cx},${y - 6} Q${cx + 16},${y} ${cx + 16},${y + 22} V${y + h}Z" fill="#FFD98A"/>`;
    s += `<path d="M${cx},${y} V${y + h} M${cx - 16},${y + 50} H${cx + 16}" stroke="${GACH_DAM}" stroke-width="2"/>`;
  }
  // tầng chuông
  s += `<path class="n" d="M${x0 - 4},360 V290 H${x1 + 4} V360Z" fill="${VIEN}"/>`;
  for (const ox of [-22, 22]) s += `<path class="n nh" d="M${cx + ox - 12},352 V316 Q${cx + ox - 12},300 ${cx + ox},298 Q${cx + ox + 12},300 ${cx + ox + 12},316 V352Z" fill="#3A3150"/>`;
  // mái nhọn
  s += `<path class="n" d="M${x0 - 8},292 L${cx},${110} L${x1 + 8},292Z" fill="${MAI}"/>`;
  s += `<path d="M${cx},116 L${cx + w * 0.12},292" stroke="#7E8CA8" stroke-width="5" opacity=".6"/>`;
  for (const t of [0.35, 0.6]) {
    const y = 110 + (292 - 110) * t, d = (w / 2 + 8) * t;
    s += `<path class="n nh" d="M${f(cx - d)},${f(y)} H${f(cx + d)}" fill="none"/>`;
  }
  s += `<path class="n" d="M${cx},112 V66 M${cx - 13},82 H${cx + 13}" fill="none" stroke-width="3.4"/>`;
  // dây đèn chạy dọc hai cạnh mái
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    s += denNhay(cx - (w / 2 + 8) * t, 110 + 182 * t, 2.6, i) + denNhay(cx + (w / 2 + 8) * t, 110 + 182 * t, 2.6, i + 2);
  }
  return s;
}
function nhaThoDucBa() {
  const X = DB.x;
  let s = '';
  // hai cánh thân nhà thấp hai bên
  s += `<path class="n" d="M418,${DB.nen} V700 H520 V${DB.nen}Z M808,${DB.nen} V700 H${W + 20} V${DB.nen}Z" fill="${GACH}"/>`;
  s += `<path class="n nh" d="M412,700 H524 V686 H412Z M804,700 H${W + 20} V686 H804Z" fill="${VIEN}"/>`;
  for (const x of [446, 486, 838, 878]) s += `<path class="n nh" d="M${x - 10},${DB.nen - 40} V780 Q${x},762 ${x + 10},780 V${DB.nen - 40}Z" fill="#FFD98A"/>`;
  // mặt tiền giữa: đầu hồi, cửa sổ hoa hồng
  s += `<path class="n" d="M${X - 56},${DB.nen} V560 L${X},500 L${X + 56},560 V${DB.nen}Z" fill="${GACH}"/>`;
  let g = '';
  for (let y = 580; y < DB.nen; y += 18) g += `M${X - 56},${y}H${X + 56}`;
  s += `<path d="${g}" stroke="${GACH_DAM}" stroke-width=".8" opacity=".45"/>`;
  s += `<path class="n nh" d="M${X - 64},560 L${X},494 L${X + 64},560 L${X + 56},566 L${X},508 L${X - 56},566Z" fill="${VIEN}"/>`;
  s += `<circle class="n" cx="${X}" cy="640" r="40" fill="${VIEN}"/><circle class="n nh" cx="${X}" cy="640" r="31" fill="#FFCF7A"/>`;
  let hoa = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; hoa += `M${X},640 L${f(X + 31 * Math.cos(a))},${f(640 + 31 * Math.sin(a))}`; }
  s += `<path d="${hoa}" stroke="${GACH_DAM}" stroke-width="2"/><circle cx="${X}" cy="640" r="9" fill="#FF9A6A" stroke="${GACH_DAM}" stroke-width="2"/>`;
  s += `<path class="n nh" d="M${X - 62},760 H${X + 62} V774 H${X - 62}Z" fill="${VIEN}"/>`;
  // ba cửa vòm lớn sáng đèn
  for (const [x, w, h] of [[X, 34, 150], [X - 104, 26, 120], [X + 104, 26, 120]]) {
    s += `<path class="n" d="M${x - w},${DB.nen} V${DB.nen - h + w} Q${x - w},${DB.nen - h} ${x},${DB.nen - h - 8} Q${x + w},${DB.nen - h} ${x + w},${DB.nen - h + w} V${DB.nen}Z" fill="#FFC86A"/>`;
    s += `<path d="M${x},${DB.nen - h} V${DB.nen}" stroke="${GACH_DAM}" stroke-width="2.4"/>`;
  }
  s += thapChuong(X - 166, X - 56) + thapChuong(X + 56, X + 166);
  // đèn hắt từ dưới lên mặt tiền
  s += `<ellipse cx="${X}" cy="${DB.nen}" rx="300" ry="160" fill="#FFB65C" opacity=".22" filter="url(#mo)"/>`;
  // dây đèn võng giữa hai tháp
  s += dayDen(X - 56, 560, X + 56, 560, 26, 14, 1);
  return s;
}
function tuongDucMe(x, y) {
  // tượng Đức Mẹ Hoà Bình màu trắng đứng trên bệ đá giữa vườn hoa trước nhà thờ
  let s = `<path class="n" d="M${x - 30},${y} V${y - 70} H${x + 30} V${y}Z" fill="#D8D0C2"/>`;
  s += `<path class="n nh" d="M${x - 38},${y - 70} H${x + 38} V${y - 82} H${x - 38}Z" fill="#E9E2D4"/>`;
  s += `<path class="n" d="M${x - 16},${y - 82} C${x - 20},${y - 120} ${x - 14},${y - 150} ${x - 8},${y - 168} C${x - 12},${y - 178} ${x - 10},${y - 194} ${x},${y - 196} C${x + 10},${y - 194} ${x + 12},${y - 178} ${x + 8},${y - 168} C${x + 14},${y - 150} ${x + 20},${y - 120} ${x + 16},${y - 82}Z" fill="#FAF6EE"/>`;
  s += `<path d="M${x - 9},${y - 130} q9,8 18,0" fill="none" stroke="#B9B0A2" stroke-width="1.4"/>`;
  s += `<circle cx="${x}" cy="${y - 186}" r="18" fill="none" stroke="#FFE7A0" stroke-width="2.4" opacity=".8"/>`;
  return s;
}
function cayThongNoel(x, y, h) {
  // cây thông Noel nhiều tầng, treo quả châu, đèn nhấp nháy, sao vàng trên ngọn
  let s = `<path class="n" d="M${x - 10},${y} V${y - 30} H${x + 10} V${y}Z" fill="#7A4A30"/>`;
  s += `<path class="n" d="M${x - 40},${y + 8} H${x + 40} L${x + 32},${y - 22} H${x - 32}Z" fill="#C8402F"/>`;
  const tang = 5;
  let den = '', chau = '';
  for (let i = 0; i < tang; i++) {
    const k = i / (tang - 1), yt = y - h + k * h * 0.74, w = h * (0.1 + k * 0.24), cao = h * 0.26;
    // đỉnh tầng, rồi mép dưới răng cưa đi từ phải sang trái
    const n = 6 + i * 2;
    let d = `M${x},${f(yt)}`;
    for (let j = n; j >= 0; j--) d += ` L${f(x - w + (2 * w) * j / n)},${f(yt + cao + (j % 2 ? -8 : 4))}`;
    s += `<path class="n" d="${d}Z" fill="${i % 2 ? '#2F6B4A' : '#2A5E42'}"/>`;
    s += `<path d="M${f(x - w * 0.15)},${f(yt + cao * 0.4)} Q${x},${f(yt + cao * 0.6)} ${f(x + w * 0.7)},${f(yt + cao * 0.85)}" fill="none" stroke="#3F8A5E" stroke-width="3" opacity=".6"/>`;
    for (let j = 0; j < 3 + i; j++) {
      const t = (j + 0.5) / (3 + i), xx = x - w * 0.85 + 1.7 * w * t, yy = yt + cao * (0.55 + 0.3 * Math.sin(t * Math.PI));
      if (j % 2) den += denNhay(xx, yy, 3, i * 3 + j);
      else chau += `<circle class="n nh" cx="${f(xx)}" cy="${f(yy + 4)}" r="${f(5 + i * 0.6)}" fill="${pick(['#D9483A', '#F2C14E', '#E8E2F4', '#4A78C2'])}"/>`;
    }
  }
  s += chau + den;
  // sao trên ngọn
  let d = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; d += (i ? 'L' : 'M') + f(x + r * Math.cos(a)) + ',' + f(y - h - 8 + r * Math.sin(a)); }
  s += `<circle cx="${x}" cy="${y - h - 8}" r="40" fill="#FFE58A" opacity=".25" filter="url(#mem)"/><path class="n nh" d="${d}Z" fill="#FFD54A"/>`;
  return s;
}
function tuyetGia() {
  // bông tuyết giả rơi chéo nhẹ, mỗi bông một nhịp lệch; vòng 4 giây để GIF lặp liền
  let s = '';
  for (let i = 0; i < 70; i++) {
    const x = R2(40, 860), y = R2(40, 1000), r = R2(1.6, 4.2);
    s += `<g transform="translate(${f(x)},${f(y)})"><circle class="roi" style="--d:${f(-R2(0, 4))}s;--dx:${f(R2(-20, 30))}px;--dy:${f(R2(160, 260))}px" r="${f(r)}" fill="#FFFFFF" opacity=".85"/></g>`;
  }
  return s;
}
function trangNguyen(x, y, k) {
  // chậu hoa trạng nguyên: lá đỏ xếp hình sao, lá xanh bên dưới
  let s = `<path class="n" d="M${x - 46 * k},${y} L${x - 36 * k},${y + 70 * k} H${x + 36 * k} L${x + 46 * k},${y}Z" fill="#B88A5A"/>`;
  s += `<path class="n nh" d="M${x - 50 * k},${y - 8 * k} H${x + 50 * k} V${y + 6 * k} H${x - 50 * k}Z" fill="#9C6F45"/>`;
  let la = '';
  for (const [dx, dy, mau, n, r] of [[-26, -26, '#3E7A4A', 6, 34], [24, -30, '#3E7A4A', 6, 32], [-18, -54, '#C9302C', 7, 30], [20, -60, '#D8392F', 7, 32], [0, -40, '#E04A3A', 7, 28]]) {
    const cx = x + dx * k, cy = y + dy * k;
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n + R(-0.15, 0.15), L = r * k * R(0.85, 1.1);
      const ex = cx + L * Math.cos(a), ey = cy + L * Math.sin(a), nx = -Math.sin(a) * L * 0.28, ny = Math.cos(a) * L * 0.28;
      la += `<path class="n nh" d="M${f(cx)},${f(cy)} Q${f((cx + ex) / 2 + nx)},${f((cy + ey) / 2 + ny)} ${f(ex)},${f(ey)} Q${f((cx + ex) / 2 - nx)},${f((cy + ey) / 2 - ny)} ${f(cx)},${f(cy)}Z" fill="${mau}"/>`;
    }
    if (mau !== '#3E7A4A') la += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(4 * k)}" fill="#F2C14E"/>`;
  }
  return s + lac(la, x, y, 2.4, x / W * 1.5);
}
function canhDucBa() {
  let s = `<defs>
    <linearGradient id="gs-troi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141A46"/><stop offset=".45" stop-color="#2A2E68"/><stop offset=".75" stop-color="#4A4682"/><stop offset="1" stop-color="#7A5E8E"/></linearGradient>
    <linearGradient id="gs-san" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E6476"/><stop offset="1" stop-color="#4C4458"/></linearGradient>
    <linearGradient id="gs-chieu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101436" stop-opacity=".2"/><stop offset=".55" stop-color="#101436" stop-opacity="0"/><stop offset="1" stop-color="#101436" stop-opacity=".22"/></linearGradient>
  </defs>
  <style>
    .dong .nhap{animation:nhap 2s ease-in-out var(--d,0s) infinite}
    .dong .roi{animation:roi 4s linear var(--d,0s) infinite}
    @keyframes nhap{0%,100%{opacity:1}50%{opacity:.25}}
    @keyframes roi{0%{opacity:0;transform:translate(0,0)}15%{opacity:.9}85%{opacity:.9}100%{opacity:0;transform:translate(var(--dx,0px),var(--dy,200px))}}
    @media (prefers-reduced-motion: reduce){ .dong .nhap,.dong .roi{animation:none} }
  </style>`;

  // trời đêm: xanh thẫm phía trên, tím hồng sát chân trời vì ánh đèn thành phố hắt lên
  s += `<rect x="-12" y="-12" width="${W + 24}" height="${DB.nen}" fill="url(#gs-troi)"/>`;
  let sao = '';
  for (let i = 0; i < 70; i++) sao += `<circle cx="${f(R(20, 880))}" cy="${f(R(20, 520))}" r="${f(R(0.8, 2))}"${i % 6 === 0 ? ` class="nhap" style="--d:${f(-R2(0, 2))}s"` : ''}/>`;
  s += `<g fill="#FFF6DE" opacity=".85">${sao}</g>`;
  // trăng non
  s += `<circle cx="160" cy="170" r="70" fill="#FFF3C4" opacity=".12" filter="url(#mem)"/><path d="M190,128 A44,44 0 1,0 190,212 A34,34 0 1,1 190,128Z" fill="#FFF0C0"/>`;
  s += may(260, 420, 340, 0.18, '#B9A6D8') + may(720, 300, 300, 0.14, '#B9A6D8');

  // nhà cao tầng Sài Gòn phía xa, lên đèn; Bitexco bên trái, Landmark 81 bên phải
  let nha = '', cua = '';
  for (let x = -10; x < W + 10;) {
    const w = R(40, 80), h = R(140, 300), y = 860 - h;
    nha += `M${f(x)},${DB.nen} V${f(y)} H${f(x + w)} V${DB.nen}Z`;
    for (let yy = y + 14; yy < 850; yy += 22) for (let xx = x + 8; xx < x + w - 8; xx += 14) if (rnd() < 0.32) cua += `<rect x="${f(xx)}" y="${f(yy)}" width="5" height="7"/>`;
    x += w + R(4, 18);
  }
  nha += 'M206,968 L216,470 Q226,420 244,404 L254,404 Q268,420 276,470 L286,968Z M196,530 L254,508 L258,518 L200,540Z';
  nha += 'M18,968 V420 H30 V360 H42 V300 H54 V240 L60,196 L66,240 V300 H78 V360 H90 V420 H102 V968Z';
  s += `<path d="${nha}" fill="#3B3866" opacity=".95"/><g fill="#FFE2A0" opacity=".7">${cua}</g>`;
  s += `<circle cx="60" cy="192" r="4" fill="#FF6A5A" class="nhap"/>`;

  // hàng cây dầu hai bên quảng trường
  for (const [x, y, r] of [[330, 760, 90], [400, 820, 70], [890, 700, 80]]) {
    s += `<path d="${blob(x, y, r, r * 0.9, 12, 0.18)}" fill="#26384A"/>`;
  }

  s += nhaThoDucBa();

  // nền quảng trường lát đá, có tuyết giả vương trên mặt đất
  s += `<rect x="-12" y="${DB.nen}" width="${W + 24}" height="${H - DB.nen + 12}" fill="url(#gs-san)"/>`;
  let da = '';
  for (let y = DB.nen + 18; y < H; y += 26 + (y - DB.nen) * 0.08) da += `M-12,${f(y)} H${W + 12}`;
  for (let i = -8; i <= 8; i++) da += `M${DB.x + i * 30},${DB.nen} L${f(DB.x + i * 120)},${H + 10}`;
  s += `<path d="${da}" stroke="#3C3448" stroke-width="1.2" opacity=".5" fill="none"/>`;
  let vun = '';
  for (let i = 0; i < 260; i++) vun += `<circle cx="${f(R(0, W))}" cy="${f(R(DB.nen + 6, H))}" r="${f(R(0.8, 2.6))}"/>`;
  s += `<g fill="#FFFFFF" opacity=".55">${vun}</g>`;
  s += `<ellipse cx="${DB.x}" cy="${DB.nen + 40}" rx="420" ry="90" fill="#FFB65C" opacity=".2" filter="url(#mo)"/>`;

  // vườn nhỏ quanh tượng Đức Mẹ
  s += `<path d="${blob(DB.x, DB.nen + 6, 120, 26, 12, 0.1)}" fill="#2E5240"/>`;
  s += tuongDucMe(DB.x, DB.nen + 4);

  // quầng sáng ấm phía sau lưng cô gái cho người không bị tách khỏi cảnh đêm
  s += `<ellipse cx="${GAI.x}" cy="${GAI.y + 360}" rx="200" ry="420" fill="#FFC88A" opacity=".16" filter="url(#mo)"/>`;
  // cây thông Noel bên trái, nằm sau cô gái
  s += cayThongNoel(118, 1010, 470);

  // dây đèn giăng ngang tranh, vắt từ cây thông sang cây dầu bên phải
  s += dayDen(-12, 420, 300, 470, 40, 22, 0) + dayDen(560, 450, W + 12, 400, 36, 22, 3);

  // bóng cô gái đổ nhẹ xuống nền (đèn hắt từ phía nhà thờ)
  s += `<ellipse cx="${GAI.x + 120}" cy="${f(GAI.y + 736 * GAI.s)}" rx="300" ry="14" fill="#201A30" opacity=".4" filter="url(#mo)"/>`;
  // hai người nắm tay nhau: cô gái bên trái, anh bên phải, cùng cỡ và cùng mặt đất
  s += `<g id="co-gai" transform="translate(${GAI.x},${GAI.y}) scale(${GAI.s})">${coGai('nam-tay')}</g>`;
  s += `<g id="anh" transform="translate(${f(GAI.x + 252 * GAI.s)},${GAI.y}) scale(${GAI.s})">${coTrai()}</g>`;

  // tiền cảnh: hai chậu trạng nguyên ở góc dưới
  s += trangNguyen(70, 1196, 1.1) + trangNguyen(838, 1210, 1.2);

  s += tuyetGia();
  return s;
}

function mepTranh() {
  // mép tranh loang lổ như màu nước dừng trên giấy
  const pts = [], m = 30;
  const step = 46;
  for (let x = m; x < W - m; x += step) pts.push([x + R(-8, 8), m + R(-9, 9)]);
  for (let y = m; y < H - m; y += step) pts.push([W - m + R(-9, 9), y + R(-8, 8)]);
  for (let x = W - m; x > m; x -= step) pts.push([x + R(-8, 8), H - m + R(-9, 9)]);
  for (let y = H - m; y > m; y -= step) pts.push([m + R(-9, 9), y + R(-8, 8)]);
  return smoothClosed(pts);
}

/* ---------- ký hiệu dùng lại ---------- */
function defs() {
  // bông tú cầu 4 cánh
  let h4 = '';
  for (const [x, y] of [[-3.3, -3.3], [3.3, -3.3], [3.3, 3.3], [-3.3, 3.3]]) h4 += `M${x - 3.7},${y}a3.7,3.7 0 1,0 7.4,0a3.7,3.7 0 1,0 -7.4,0`;
  // hoa sao 5 cánh
  let sao = '';
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * Math.PI / 180, b = a + 0.55, c = a - 0.55;
    sao += `M0,0 Q${f(Math.cos(c) * 4.6)},${f(Math.sin(c) * 4.6)} ${f(Math.cos(a) * 7)},${f(Math.sin(a) * 7)} Q${f(Math.cos(b) * 4.6)},${f(Math.sin(b) * 4.6)} 0,0`;
  }
  // dã quỳ 13 cánh
  let dq = '';
  for (let i = 0; i < 13; i++) dq += `<ellipse cx="0" cy="-9.5" rx="2.9" ry="6.6" transform="rotate(${f(i * 27.7)})"/>`;
  return `<defs>
    <linearGradient id="troi" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#C24A2C"/><stop offset=".22" stop-color="#E5641F"/><stop offset=".45" stop-color="#F5841C"/><stop offset=".62" stop-color="#FBA428"/><stop offset=".74" stop-color="#FFC64A"/><stop offset=".84" stop-color="#FFDD7E"/><stop offset="1" stop-color="#FFDD7E"/>
    </linearGradient>
    <radialGradient id="quang"><stop offset="0" stop-color="#FFF6C8" stop-opacity=".95"/><stop offset=".3" stop-color="#FFD867" stop-opacity=".6"/><stop offset="1" stop-color="#FF9A2E" stop-opacity="0"/></radialGradient>
    <linearGradient id="ho" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC660"/><stop offset=".45" stop-color="#F58E3A"/><stop offset="1" stop-color="#A7563F"/></linearGradient>
    <linearGradient id="ho-suong" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD27A" stop-opacity="0"/><stop offset=".6" stop-color="#E88A4A" stop-opacity=".25"/><stop offset="1" stop-color="#8E4A45" stop-opacity=".5"/></linearGradient>
    <linearGradient id="co" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8C8A52"/><stop offset=".35" stop-color="#5F7350"/><stop offset="1" stop-color="#3C4F47"/></linearGradient>
    <linearGradient id="chieu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1838" stop-opacity="0"/><stop offset=".62" stop-color="#2A1838" stop-opacity="0"/><stop offset="1" stop-color="#2A1838" stop-opacity=".26"/></linearGradient>
    <linearGradient id="lm-troi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C86C4"/><stop offset=".26" stop-color="#B48FC0"/><stop offset=".44" stop-color="#F0A09A"/><stop offset=".58" stop-color="#F9B26A"/><stop offset=".7" stop-color="#FFD27A"/><stop offset="1" stop-color="#FFE3A0"/></linearGradient>
    <linearGradient id="lm-san" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9C7A6"/><stop offset="1" stop-color="#B49E7C"/></linearGradient>
    <linearGradient id="lm-chieu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2440" stop-opacity="0"/><stop offset=".62" stop-color="#3A2440" stop-opacity="0"/><stop offset="1" stop-color="#3A2440" stop-opacity=".16"/></linearGradient>
    <clipPath id="cat-ho"><rect x="-12" y="${HO_Y}" width="${W + 24}" height="170"/></clipPath>
    <clipPath id="mep"><path d="${mepTranh()}"/></clipPath>
    <filter id="mo" x="-30%" y="-120%" width="160%" height="340%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="mem" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="rung" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="7" result="nhieu"/>
      <feDisplacementMap in="SourceGraphic" in2="nhieu" scale="4.5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="loang" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="3" seed="11"/>
      <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.5 0 0 0 -0.55"/>
    </filter>
    <filter id="hat" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3"/>
      <feColorMatrix values="0 0 0 0 0.24  0 0 0 0 0.27  0 0 0 0 0.38  0 0 0 0.16 0"/>
    </filter>
    <linearGradient id="cx1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8FC0EC"/><stop offset=".55" stop-color="#B9DBF6"/><stop offset="1" stop-color="#E6F3FD"/></linearGradient>
    <linearGradient id="cx2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7BB0E4"/><stop offset=".6" stop-color="#A3CDF1"/><stop offset="1" stop-color="#D0E7FA"/></linearGradient>
    <linearGradient id="ct1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#EEF2DC"/><stop offset=".5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
    <linearGradient id="ct2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E2ECF4"/><stop offset=".6" stop-color="#F4F8FC"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
    <g id="ren" fill="none" stroke="#A6BAD4" stroke-width=".9" stroke-linecap="round">
      <circle r="1.4"/>
      <ellipse cx="0" cy="-4.4" rx="2" ry="3"/><ellipse cx="0" cy="-4.4" rx="2" ry="3" transform="rotate(72)"/><ellipse cx="0" cy="-4.4" rx="2" ry="3" transform="rotate(144)"/><ellipse cx="0" cy="-4.4" rx="2" ry="3" transform="rotate(216)"/><ellipse cx="0" cy="-4.4" rx="2" ry="3" transform="rotate(288)"/>
      <path d="M7,6 q5,0 8,4 M7,6 q1,5 6,7"/>
    </g>
    <g id="h4"><path d="${h4}" stroke="${INK}" stroke-width=".7" stroke-opacity=".45"/><circle r="1.2" fill="#FFFFFF" opacity=".9"/></g>
    <g id="sao5"><path d="${sao}" fill="#86AEE2" stroke="${INK}" stroke-width=".8" stroke-opacity=".7"/><circle r="1.5" fill="#FFFFFF"/></g>
    <g id="dq"><g fill="#F7B531" stroke="${INK}" stroke-width=".7" stroke-opacity=".6">${dq}</g><circle r="4.6" fill="#A85A1C" stroke="${INK}" stroke-width=".7" stroke-opacity=".6"/></g>
  </defs>`;
}

/* ---------- những điểm lấp lánh trên bó hoa (nằm ngoài lớp rung để chớp nhẹ không tốn máy) ---------- */
function lopLapLanh() {
  const { bp } = BO;
  let s = '<g class="lap-lanh">';
  for (const [a, b, r] of [[56, -24, 6], [-2, 40, 5.5], [104, 14, 4.5], [-50, -24, 4.5], [96, -40, 4], [10, 92, 4], [20, -84, 4], [62, 48, 4], [-34, 70, 3.6], [70, -86, 3.6]]) {
    const [x, y] = bp(a, b);
    s += lapLanh(GAI.x + x * GAI.s, GAI.y + y * GAI.s, r * GAI.s);
  }
  return s + '</g>';
}

/* ---------- danh sách các khung cảnh ----------
   Mỗi cảnh: hàm vẽ, vị trí cô gái, lớp phủ màu cuối cùng và phần chữ đi kèm trang. */
const CANH = {
  ho: {
    thu: 'sinh-nhat', tep: 'phac-thao', tieuDe: 'Phác thảo Đà Lạt', ve: canh, gaiX: 425,
    phu: `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#chieu)"/><rect x="0" y="0" width="${W}" height="${H}" fill="#FF8A2B" opacity=".07"/>`,
    moTa: "Phác thảo: cô gái búi tóc, không vẽ mắt, mặc đầm vàng bơ cổ tim thân ren, một vai bèo nhún, vai kia dây mảnh thắt nơ xanh, một tay ôm đoá hoa xanh trắng, tay kia ôm bé thỏ bông màu kem đeo yếm, hai tai thêu chữ Tặng Vê và Minh Thư, đứng trên đồng cỏ Đà Lạt lúc hoàng hôn, trời cam rực sau dãy núi tím, đồi thông in bóng, mặt hồ loang nắng vàng và đỉnh LangBiang phía xa",
    nhan: 'Phác thảo số 01 · thiệp sinh nhật', ten: 'Cô gái ôm hoa và bé thỏ giữa Đà Lạt',
    chuThich: 'Đà Lạt, một chiều hoàng hôn',
    ghiChu: "Trong tranh: hoàng hôn cam rực sau dãy núi, đỉnh LangBiang hai ngọn và đồi thông in bóng tím, nhà thờ nhỏ đã lên đèn bên mặt hồ loang nắng, bụi dã quỳ tháng mười một và cẩm tú cầu dưới chân. Đoá hoa vẽ theo bó thật: lily xanh, hồng kem, hồng môn xanh, hoa sao nhỏ, nụ tulip trắng, giấy ren trắng và ruy băng xanh. Tay còn lại ôm bé thỏ bông Franilla lông xù màu kem, cổ đeo yếm, hai tai thêu chữ nâu vàng.",
  },
  'la-mozza': {
    thu: 'sinh-nhat', tep: 'phac-thao-la-mozza', tieuDe: 'Phác thảo La Mozza', ve: canhLaMozza, gaiX: 306,
    phu: `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#lm-chieu)"/><rect x="0" y="0" width="${W}" height="${H}" fill="#FF9A4D" opacity=".06"/>`,
    moTa: 'Phác thảo: cô gái búi tóc, không vẽ mắt, mặc đầm vàng bơ cổ tim thân ren, một vai bèo nhún, vai kia dây mảnh thắt nơ xanh, một tay ôm đoá hoa xanh trắng, tay kia ôm bé thỏ bông màu kem, đứng trong sân vườn rải sỏi của quán La Mozza lúc hoàng hôn. Trên đầu là tán dù vải kem khung gỗ, bên phải là bàn bát giác mặt đá trắng chân sắt uốn bày pizza và mì Ý cùng ghế sắt đen nệm kem, sau lưng là hàng cây rậm xen hoa tím, xa hơn là khu biệt thự trắng của Đà Lạt trên đồi thông',
    nhan: 'Phác thảo số 02 · thiệp sinh nhật', ten: 'Hoàng hôn ở La Mozza',
    chuThich: 'La Mozza, Đà Lạt, lúc hoàng hôn',
    ghiChu: 'Trong tranh: sân vườn rải sỏi của La Mozza, hai tán dù vải kem khung gỗ, bàn bát giác mặt đá trắng chân sắt uốn bày pizza, mì Ý và bánh mì, ghế sắt đen lưng mắt cáo nệm kem viền đen, bờ đá hộc, hàng cây rậm xen hoa tím, cây tùng, lá to ở góc dưới, và khu biệt thự trắng của Đà Lạt trên đồi thông phía xa. Bố cục vẽ theo ảnh chụp thật của quán, ánh sáng đổi sang hoàng hôn.',
  },
  'duc-ba': {
    thu: 'giang-sinh', tep: 'phac-thao-duc-ba', tieuDe: 'Phác thảo Nhà thờ Đức Bà', ve: canhDucBa, gaiX: 250, lapLanh: false,
    phu: `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#gs-chieu)"/><rect x="0" y="0" width="${W}" height="${H}" fill="#3A3A8A" opacity=".06"/>`,
    moTa: 'Phác thảo: cô gái búi tóc, không vẽ mắt, mặc đầm vàng bơ cổ tim thân ren, vai thắt nơ xanh, một tay ôm đoá hoa xanh trắng, tay kia ôm bé thỏ bông màu kem, đứng trên quảng trường trước Nhà thờ Đức Bà Sài Gòn trong đêm Giáng sinh. Nhà thờ gạch đỏ hai tháp chuông mái nhọn có thánh giá, cửa sổ hoa hồng và ba cửa vòm sáng đèn, phía trước là tượng Đức Mẹ màu trắng. Bên trái là cây thông Noel treo quả châu và sao vàng trên ngọn, dây đèn nhiều màu giăng ngang, tuyết giả rơi, hai chậu trạng nguyên đỏ ở góc dưới, phía xa là nhà cao tầng Sài Gòn lên đèn dưới trời sao và trăng non',
    nhan: 'Phác thảo số 03 · thiệp giáng sinh', ten: 'Đêm Giáng sinh ở Nhà thờ Đức Bà',
    chuThich: 'Nhà thờ Đức Bà, Sài Gòn, đêm Giáng sinh',
    ghiChu: 'Trong tranh: Nhà thờ Đức Bà gạch đỏ với hai tháp chuông mái nhọn lợp tôn, cửa sổ hoa hồng và ba cửa vòm sáng đèn, dây đèn chạy dọc mái tháp; tượng Đức Mẹ Hoà Bình trắng giữa vườn nhỏ phía trước; cây thông Noel treo quả châu; dây đèn nhiều màu giăng ngang quảng trường; tuyết giả rơi như đêm Noel ngoài phố; hai chậu trạng nguyên; xa xa là Bitexco, Landmark 81 và nhà cao tầng lên đèn.',
  },
};

function svg(ten) {
  const c = CANH[ten];
  // đặt lại hạt giống để mỗi cảnh luôn ra đúng một bức, không phụ thuộc thứ tự vẽ
  seed = 20261122; seed2 = 99; GAI.x = c.gaiX;
  const d = defs();
  const scene = c.ve();
  return `<svg class="tranh" id="tranh" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="tranh-ten">
  <title id="tranh-ten">${c.moTa}</title>
  ${d}
  <g filter="url(#rung)"><g clip-path="url(#mep)">
  ${scene}
  ${c.phu}
  <rect x="0" y="0" width="${W}" height="${H}" filter="url(#loang)" opacity=".12"/>
  <rect x="0" y="0" width="${W}" height="${H}" filter="url(#hat)"/>
  </g></g>
  ${c.lapLanh === false ? '' : lopLapLanh()}
</svg>`;
}

/* ============================================================
   TRANG HTML
   ============================================================ */
const CSS = `
/* Bố cục: một tờ giấy vẽ đặt giữa bàn; chữ nằm ngoài tranh, tranh là nhân vật chính */
:root{
  --ban:#E7EDEB; --muc:#2E384C; --muc-nhat:#5E6B82; --giay:#F9F6EF; --vien:#CBD5D3; --nhan:#2F6F86; --nut:#FFFFFF;
  --chu-de:"Iowan Old Style","Palatino Linotype","Book Antiqua",Palatino,Georgia,serif;
  --chu:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
}
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]){ --ban:#141A1F; --muc:#E8EDF3; --muc-nhat:#A0ACBD; --giay:#F3EFE6; --vien:#2B343D; --nhan:#8FCBDD; --nut:#1E262E; color-scheme:dark }
}
:root[data-theme="dark"]{ --ban:#141A1F; --muc:#E8EDF3; --muc-nhat:#A0ACBD; --giay:#F3EFE6; --vien:#2B343D; --nhan:#8FCBDD; --nut:#1E262E; color-scheme:dark }
*{box-sizing:border-box}
body{margin:0;background:var(--ban);color:var(--muc);font-family:var(--chu);font-size:16px;line-height:1.55}
.trang{max-width:680px;margin:0 auto;padding-block:clamp(20px,5vw,44px);
  padding-left:max(16px, env(safe-area-inset-left, 0px));padding-right:max(16px, env(safe-area-inset-right, 0px));
  display:flex;flex-direction:column;gap:clamp(16px,3.5vw,26px)}
.dau{display:flex;flex-direction:column;gap:6px}
.nhan{font-size:.75rem;letter-spacing:.16em;text-transform:uppercase;color:var(--nhan);font-weight:600;margin:0}
h1{font-family:var(--chu-de);font-weight:500;font-style:italic;font-size:clamp(1.6rem,6vw,2.3rem);line-height:1.15;margin:0;text-wrap:balance}
.to-giay{margin:0;background:var(--giay);border-radius:3px;padding:clamp(8px,2.2vw,16px) clamp(8px,2.2vw,16px) clamp(12px,3vw,20px);
  box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 18px 40px -22px rgba(20,30,45,.55),0 2px 6px rgba(20,30,45,.12)}
.tranh{display:block;width:100%;height:auto}
.to-giay img{display:block;width:100%;height:auto}
.canh{display:flex;flex-direction:column;gap:clamp(12px,3vw,18px)}
h2{font-family:var(--chu-de);font-weight:500;font-style:italic;font-size:clamp(1.2rem,4.4vw,1.5rem);line-height:1.2;margin:0}
.to-giay figcaption{font-family:var(--chu-de);font-style:italic;color:#5A6478;font-size:clamp(.82rem,2.6vw,.95rem);text-align:right;padding:6px clamp(6px,2vw,14px) 0}
.n{stroke:${INK};stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}
.nh{stroke-width:1.5}
.nm{fill:none;stroke:${INK};stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round;opacity:.72}
.ban-ghe .n{vector-effect:non-scaling-stroke}
.nx{stroke:${INK};stroke-width:1.1;stroke-linejoin:round;stroke-opacity:.75}
.nk{fill:none;stroke:#A39A82;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}
.nf{stroke:#5B7BA6;stroke-width:1.3;stroke-linejoin:round;stroke-linecap:round}
.nt{stroke:#B3A38F;stroke-width:1.25;stroke-linejoin:round;stroke-linecap:round}
.theu{font-family:'Charm','Lucida Calligraphy','Apple Chancery',cursive;font-weight:700;fill:#B5823A;stroke:#8E6527;stroke-width:.4;paint-order:stroke}
.ll{fill:#FFFFFF;stroke:#9CC4E4;stroke-width:.8;animation:chop 2s ease-in-out infinite}
@keyframes chop{0%,100%{opacity:.95}50%{opacity:.25}}
/* chuyển động đung đưa: chỉ chạy khi <svg class="tranh dong"> */
.dong .lac{animation:lac var(--t,4s) ease-in-out var(--d,0s) infinite}
.dong .troi{animation:troi 4s ease-in-out var(--d,0s) infinite}
.dong .gio{transform-box:fill-box;transform-origin:50% 100%;animation:gio 4s ease-in-out var(--d,0s) infinite}
.dong .vay-gio{transform-box:fill-box;transform-origin:50% 0%;animation:vay 4s ease-in-out -.45s infinite}
.bay{opacity:0}
.dong .bay{animation:bay 4s linear var(--d,0s) infinite}
.dong .xoay{transform-box:fill-box;transform-origin:center;animation:xoay 2s linear infinite}
.dong .chim{animation:chim 2s ease-in-out infinite}
.dong .long-lanh{animation:nhay 2s ease-in-out infinite}
@keyframes lac{0%,100%{transform:rotate(calc(var(--a,2deg) * -.2))}32%{transform:rotate(var(--a,2deg))}52%{transform:rotate(calc(var(--a,2deg) * .5))}70%{transform:rotate(calc(var(--a,2deg) * .85))}}
@keyframes troi{0%,100%{transform:translateX(calc(var(--dx,6px) * -1))}50%{transform:translateX(var(--dx,6px))}}
@keyframes gio{0%,100%{transform:skewX(1deg)}32%{transform:skewX(-6deg)}52%{transform:skewX(-2.5deg)}70%{transform:skewX(-4.5deg)}}
@keyframes vay{0%,100%{transform:skewX(-1deg)}32%{transform:skewX(6deg)}52%{transform:skewX(2.5deg)}70%{transform:skewX(4.5deg)}}
@keyframes bay{0%{opacity:0;transform:translate(0,0)}12%{opacity:.95}80%{opacity:.9}100%{opacity:0;transform:translate(var(--dx,200px),var(--dy,0px))}}
@keyframes xoay{to{transform:rotate(360deg)}}
@keyframes chim{0%,100%{transform:translateY(-2px)}50%{transform:translateY(3px)}}
@keyframes nhay{0%,100%{opacity:.95}50%{opacity:.5}}
@media (prefers-reduced-motion: reduce){ .ll,.dong .lac,.dong .troi,.dong .gio,.dong .vay-gio,.dong .bay,.dong .xoay,.dong .chim,.dong .long-lanh{animation:none} }
`;

// tools/ve-hieu-ung.js mượn nét vẽ nhân vật để vẽ hiệu ứng thiệp cùng một phong cách
module.exports = { INK, coGai, coTrai, la, blob, smoothClosed, smoothOpen, f, cayThongNoel, trangNguyen, dayDen, datHatGiong: (n) => { seed = n; seed2 = 99; } };

if (require.main === module) {
// phông chữ thêu trên tai thỏ và biển tên quán (tạo bằng: node tools/lay-font.js)
const FONT_FILE = path.join(__dirname, 'font-theu.css');
const FONT = fs.existsSync(FONT_FILE) ? fs.readFileSync(FONT_FILE, 'utf8') : '';
if (!FONT) console.warn('Chưa có tools/font-theu.css, chữ thêu sẽ dùng phông dự phòng. Chạy: node tools/lay-font.js');

const root = path.join(__dirname, '..');
const TRANH = {}; // tên cảnh -> SVG đã vẽ
for (const ten of Object.keys(CANH)) TRANH[ten] = svg(ten);

const hinh = (ten) => `<figure class="to-giay">
    ${TRANH[ten]}
    <figcaption>${CANH[ten].chuThich}</figcaption>
  </figure>`;

/* ---------- mỗi cảnh một file HTML riêng, mở offline được ---------- */
for (const [ten, c] of Object.entries(CANH)) {
  const full = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${c.tieuDe}</title>
<style>${CSS}</style>
</head>
<body>
<!-- ============================================================
     BẢN PHÁC THẢO cho thiệp sinh nhật: ${c.ten}.
     File này do tools/ve-phac-thao.js vẽ ra. Muốn đổi hình thì sửa
     trong script rồi chạy lại: node tools/ve-phac-thao.js
     ============================================================ -->

<main class="trang">
  <header class="dau">
    <p class="nhan">${c.nhan}</p>
    <h1>${c.ten}</h1>
  </header>

  ${hinh(ten)}

  <p class="ghi-chu">${c.ghiChu}</p>
</main>

<!-- PHÔNG CHỮ NHÚNG: đừng sửa -->
<style>${FONT}</style>
</body>
</html>
`;
  fs.writeFileSync(path.join(root, c.thu, c.tep + '.html'), full);
  console.log(`Đã vẽ xong: ${c.thu}/${c.tep}.html (${Math.round(full.length / 1024)} KB)`);
}

/* ---------- bản xem thử trên Artifact: gom các cảnh vào một trang ----------
   Chỉ cảnh mới nhất được nhúng dạng SVG; cảnh còn lại hiện bằng GIF (tạo bằng: node tools/lam-gif.js)
   để trong một trang không có hai SVG trùng id. */
const out2 = process.argv[2];
if (out2) {
  const gif = (ten, alt) => {
    const p = path.join(root, CANH[ten].thu, CANH[ten].tep + '.gif');
    return fs.existsSync(p)
      ? `<figure class="to-giay">
    <img src="data:image/gif;base64,${fs.readFileSync(p).toString('base64')}" width="540" height="768" alt="${alt}">
    <figcaption>Bản có gió, lặp mỗi 4 giây</figcaption>
  </figure>`
      : '';
  };
  const artifact = `<title>Phác thảo Đà Lạt</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>${CSS}</style>

<main class="trang">
  <header class="dau">
    <p class="nhan">Phác thảo thiệp sinh nhật · hai khung cảnh</p>
    <h1>Cô gái ôm hoa và bé thỏ ở Đà Lạt</h1>
  </header>

  <section class="canh">
    <h2>Cảnh 02 · ${CANH['la-mozza'].ten}</h2>
  ${hinh('la-mozza')}
  ${gif('la-mozza', 'Bản có gió của cảnh La Mozza: dây đèn nhấp nháy, lửa lò bập bùng, tóc, tai thỏ, ruy băng và oải hương lay theo gió')}
    <p class="ghi-chu">${CANH['la-mozza'].ghiChu}</p>
  </section>

  <section class="canh">
    <h2>Cảnh 01 · Hoàng hôn bên hồ</h2>
  ${gif('ho', 'Bản có gió của cảnh hoàng hôn bên hồ: tóc, tai thỏ, ruy băng, cành thông và hoa lay theo gió') || hinh('ho')}
    <p class="ghi-chu">${CANH.ho.ghiChu}</p>
  </section>
</main>

<style>${FONT}</style>`;
  fs.writeFileSync(out2, artifact);
}
}
