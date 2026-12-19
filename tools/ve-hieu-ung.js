'use strict';
/* ============================================================
   HÌNH VẼ CỦA HIỆU ỨNG THEO TỪNG CÂU (thiệp giáng sinh)
   Cùng phong cách với tờ tranh cuối: nét mực xanh đậm, tô màu phẳng, nét hơi rung, hạt giấy.
   Anh và em dùng đúng hàm vẽ của tranh (coTrai, coGai trong ve-phac-thao.js), nên đổi dáng
   trong tranh thì hiệu ứng đổi theo.

   tools/dung-thiep.js gọi hieuUng() lúc dựng thiệp, không cần chạy riêng file này.

   Mỗi hình là một khung <div class="hv" data-m="tên"> gồm nhiều mảnh. Mỗi mảnh là một <svg> nhỏ
   vẽ bằng toạ độ của tranh (người cao khoảng 830), đặt quanh tâm khung. Thiệp đặt tâm khung vào
   khoảng trời trống và chỉnh biến --q (số điểm ảnh cho một đơn vị tranh), --W (bề rộng cột).
   Chuyển động chỉ dùng transform và opacity của từng mảnh để máy yếu vẫn mượt:
   nét rung và hạt giấy chỉ tính một lần lúc hình hiện.
   ============================================================ */
const { INK, coGai, coTrai, la, blob, f, datHatGiong } = require('./ve-phac-thao');

/* ---------- mảnh ----------
   vb: [x, y, rộng, cao] vùng vẽ (toạ độ tranh). o: [x, y] chỗ đặt gốc toạ độ của mảnh, tính từ tâm khung.
   xw: đặt gốc x theo phần bề rộng cột (0..1) thay cho tâm. day: mảnh trải hết bề ngang (mặt biển).
   goc: tâm xoay/phóng (toạ độ vẽ, mặc định giữa vùng vẽ). lop/st: lớp và biến css của khung bọc, lop2/st2: của svg bên trong.
   loc: bộ lọc (hv-ve mặc định; hv-lanh, hv-am nhuộm lạnh, ấm). */
function manh(o, inner) {
  const [vx, vy, vw, vh] = o.vb, [ox, oy] = o.o || [0, 0];
  const g = o.goc || [vx + vw / 2, vy + vh / 2];
  const tr = `calc(var(--q) * ${f(g[0] - vx)}px) calc(var(--q) * ${f(g[1] - vy)}px)`;
  const ngang = o.day ? 'left:0;width:100%'
    : `left:calc(${o.xw === undefined ? '50%' : f(o.xw * 100) + '%'} + var(--q) * ${f(ox + vx)}px);width:calc(var(--q) * ${f(vw)}px)`;
  const st = `${ngang};top:calc(var(--q) * ${f(oy + vy)}px);height:calc(var(--q) * ${f(vh)}px);transform-origin:${tr};${o.st || ''}`;
  return `<div class="m ${o.lop || ''}" style="${st}"><svg viewBox="${vx} ${vy} ${vw} ${vh}"${o.day ? ' preserveAspectRatio="none"' : ''}`
    + ` class="${o.lop2 || ''}" style="transform-origin:${tr};${o.st2 || ''}"><g filter="url(#${o.loc || 'hv-ve'})">${inner}</g></svg></div>`;
}

/* ---------- người ----------
   Gốc toạ độ ở giữa cổ, bàn chân chạm đất ở y 740 (như trong tranh). Đặt gốc ở y DAY so với tâm khung
   thì cả người nằm giữa khung. Trong tranh em đứng bên trái, anh bên phải, cách nhau 252, tay nắm tay. */
const DAY = -337, CACH = 252;
const VB_EM = [-150, -95, 300, 850], VB_ANH = [-150, -112, 290, 866];
let veEm = '', veAnh = '';
// vẽ thẳng vào từng mảnh, không dùng <use>: CSS nét mực không áp được vào bản sao của <use>
const em = (o = {}) => manh({ vb: VB_EM, goc: [0, 740], ...o, o: o.o || [0, DAY] }, veEm);
const anh = (o = {}) => manh({ vb: VB_ANH, goc: [0, 740], ...o, o: o.o || [0, DAY] }, veAnh);

/* ---------- vật nhỏ, vẽ quanh gốc (0, 0) ---------- */
function tim(r, mau = '#EE6F86', bong = '#D2526C') {
  const d = `M0,${f(r * 0.95)} C${f(-r * 0.55)},${f(r * 0.55)} ${f(-r * 1.05)},${f(r * 0.15)} ${f(-r)},${f(-r * 0.35)}`
    + ` C${f(-r * 0.95)},${f(-r * 0.85)} ${f(-r * 0.3)},${f(-r)} 0,${f(-r * 0.5)} C${f(r * 0.3)},${f(-r)} ${f(r * 0.95)},${f(-r * 0.85)} ${f(r)},${f(-r * 0.35)}`
    + ` C${f(r * 1.05)},${f(r * 0.15)} ${f(r * 0.55)},${f(r * 0.55)} 0,${f(r * 0.95)}Z`;
  return `<path class="n" fill="${mau}" d="${d}"/>`
    + `<path fill="${bong}" opacity=".55" d="M${f(r * 0.9)},${f(-r * 0.2)} C${f(r * 0.85)},${f(r * 0.2)} ${f(r * 0.45)},${f(r * 0.55)} 0,${f(r * 0.9)} C${f(r * 0.35)},${f(r * 0.45)} ${f(r * 0.7)},${f(r * 0.15)} ${f(r * 0.9)},${f(-r * 0.2)}Z"/>`
    + `<ellipse cx="${f(-r * 0.5)}" cy="${f(-r * 0.45)}" rx="${f(r * 0.2)}" ry="${f(r * 0.12)}" transform="rotate(-35 ${f(-r * 0.5)} ${f(-r * 0.45)})" fill="#FFFFFF" opacity=".75"/>`;
}
function sao5(r, mau = '#FFD54A') {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.42 : r; d += (i ? 'L' : 'M') + f(k * Math.cos(a)) + ',' + f(k * Math.sin(a)); }
  return `<path class="n nh" fill="${mau}" d="${d}Z"/>`;
}
function lapLanh(r) { // sao bốn cánh nhỏ như trên bó hoa của tranh sinh nhật
  const k = r * 0.22;
  return `<path fill="#FFFFFF" stroke="#9CC4E4" stroke-width="${f(r * 0.1)}" d="M0,${-r} Q${k},${-k} ${r},0 Q${k},${k} 0,${r} Q${-k},${k} ${-r},0 Q${-k},${-k} 0,${-r}Z"/>`;
}
function hoa(r, canh, giua = '#F2C14E') {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const a = i * 72 - 90;
    s += `<ellipse class="n nh" cx="0" cy="${f(-r * 0.55)}" rx="${f(r * 0.38)}" ry="${f(r * 0.55)}" transform="rotate(${a + 90})" fill="${canh[i % 2]}"/>`;
  }
  for (let i = 0; i < 5; i++) s += `<path class="nm" d="M0,${f(-r * 0.25)} L0,${f(-r * 0.75)}" transform="rotate(${i * 72})"/>`;
  return s + `<circle class="n nh" r="${f(r * 0.24)}" fill="${giua}"/><circle cx="${f(-r * 0.07)}" cy="${f(-r * 0.08)}" r="${f(r * 0.07)}" fill="#FFF6DE"/>`;
}
function buom(r, mau, mau2) {
  const canh = (k) => `<g transform="scale(${k},1)">`
    + `<path class="n nh" fill="${mau}" d="M0,-4 C${f(r * 0.3)},${f(-r * 0.9)} ${f(r * 1.05)},${f(-r * 0.95)} ${f(r * 0.95)},${f(-r * 0.35)} C${f(r * 0.9)},${f(-r * 0.05)} ${f(r * 0.45)},${f(r * 0.05)} 0,2Z"/>`
    + `<path class="n nh" fill="${mau2}" d="M0,2 C${f(r * 0.45)},${f(r * 0.08)} ${f(r * 0.75)},${f(r * 0.35)} ${f(r * 0.55)},${f(r * 0.62)} C${f(r * 0.35)},${f(r * 0.85)} ${f(r * 0.05)},${f(r * 0.5)} 0,6Z"/>`
    + `<circle cx="${f(r * 0.6)}" cy="${f(-r * 0.45)}" r="${f(r * 0.1)}" fill="#FFFFFF" opacity=".85"/><circle cx="${f(r * 0.35)}" cy="${f(r * 0.42)}" r="${f(r * 0.07)}" fill="#FFFFFF" opacity=".8"/></g>`;
  // hai cánh vỗ quanh thân (lớp vo co giãn theo bề ngang), thân và râu đứng yên
  return `<g class="vo">${canh(1)}</g><g class="vo">${canh(-1)}</g>`
    + `<ellipse class="n nh" rx="${f(r * 0.07)}" ry="${f(r * 0.42)}" cy="${f(r * 0.05)}" fill="#5A4A6A"/>`
    + `<path class="nm" d="M-2,${f(-r * 0.35)} q-6,-18 -16,-24 M2,${f(-r * 0.35)} q6,-18 16,-24"/>`;
}
function denTroi(w) { // đèn trời giấy: miệng rộng phía trên, ngọn lửa nhỏ dưới đáy
  const h = w * 1.3;
  return `<circle r="${f(w * 1.05)}" cy="${f(h * 0.15)}" fill="#FFC86A" opacity=".2"/>`
    + `<path class="n" fill="#F7A54A" d="M${f(-w / 2)},${f(-h / 2)} Q0,${f(-h / 2 - w * 0.12)} ${f(w / 2)},${f(-h / 2)} L${f(w * 0.36)},${f(h / 2)} Q0,${f(h / 2 + w * 0.08)} ${f(-w * 0.36)},${f(h / 2)}Z"/>`
    + `<path fill="#FFE08A" opacity=".75" d="M${f(-w * 0.3)},${f(-h * 0.05)} Q0,${f(-h * 0.2)} ${f(w * 0.3)},${f(-h * 0.05)} L${f(w * 0.26)},${f(h * 0.42)} Q0,${f(h * 0.48)} ${f(-w * 0.26)},${f(h * 0.42)}Z"/>`
    + `<path class="nm" d="M${f(-w * 0.17)},${f(-h * 0.48)} L${f(-w * 0.13)},${f(h * 0.48)} M${f(w * 0.17)},${f(-h * 0.48)} L${f(w * 0.13)},${f(h * 0.48)}"/>`
    + `<path class="n nh" fill="#FFF1C9" d="M0,${f(h * 0.5)} c${f(w * 0.08)},${f(w * 0.08)} ${f(w * 0.06)},${f(w * 0.2)} 0,${f(w * 0.24)} c${f(-w * 0.06)},${f(-w * 0.04)} ${f(-w * 0.08)},${f(-w * 0.16)} 0,${f(-w * 0.24)}Z"/>`;
}
function may(w, mau = '#B9B6C8') {
  return `<path class="n nh" fill="${mau}" d="M${f(-w * 0.5)},${f(w * 0.12)} C${f(-w * 0.62)},${f(-w * 0.06)} ${f(-w * 0.42)},${f(-w * 0.2)} ${f(-w * 0.28)},${f(-w * 0.12)}`
    + ` C${f(-w * 0.22)},${f(-w * 0.34)} ${f(w * 0.12)},${f(-w * 0.36)} ${f(w * 0.16)},${f(-w * 0.16)} C${f(w * 0.34)},${f(-w * 0.26)} ${f(w * 0.56)},${f(-w * 0.12)} ${f(w * 0.5)},${f(w * 0.12)}Z"/>`
    + `<path fill="#FFFFFF" opacity=".35" d="M${f(-w * 0.2)},${f(-w * 0.16)} C${f(-w * 0.1)},${f(-w * 0.26)} ${f(w * 0.06)},${f(-w * 0.26)} ${f(w * 0.1)},${f(-w * 0.15)} C${f(0)},${f(-w * 0.2)} ${f(-w * 0.12)},${f(-w * 0.2)} ${f(-w * 0.2)},${f(-w * 0.16)}Z"/>`;
}

/* ---------- chuyển động ----------
   Tên lớp ở đây khớp với @keyframes trong CSS bên dưới. Biến: --d trễ, --t chu kỳ, --a biên độ góc. */
const dd = (d) => `--d:${f(d)}s`;
// đi bộ: tịnh tiến từ chỗ đứng cũ (tính theo bề rộng cột) về chỗ mới, người nhún theo bước
const tuCot = (xw, toi) => `--x0:calc(var(--W) * ${f(xw - 0.5)} - var(--q) * ${f(toi)}px)`;

/* ---------- các hình ---------- */
function veTatCa() {
  datHatGiong(1225);
  veEm = coGai('nam-tay').replace(/ id="mieng"/g, '');
  veAnh = coTrai();
  const H = {};
  const doi = (x, lop = {}) => em({ o: [x - CACH / 2, DAY], ...lop.em }) + anh({ o: [x + CACH / 2, DAY], ...lop.anh });

  // tim: trái tim lớn lơ lửng, hai tim nhỏ bay lên hai bên
  H.tim = manh({ vb: [-180, -180, 360, 360], lop: 'bong' }, tim(150))
    + manh({ vb: [-60, -60, 120, 120], o: [-230, 60], lop: 'len-nho', st: dd(0) }, tim(48, '#F7A3B4', '#E58299'))
    + manh({ vb: [-60, -60, 120, 120], o: [220, 20], lop: 'len-nho', st: dd(-2.2) }, tim(40, '#F7A3B4', '#E58299'));

  // hoa: một bông lớn nở rồi hai bông nhỏ nở theo, lá xanh bên dưới, cả cụm lay nhẹ
  const cuong = (x0, y0, x1, y1) => `<path d="M${x0},${y0} Q${f((x0 + x1) / 2 + 18)},${f((y0 + y1) / 2)} ${x1},${y1}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M${x0},${y0} Q${f((x0 + x1) / 2 + 18)},${f((y0 + y1) / 2)} ${x1},${y1}" fill="none" stroke="#6E9E6A" stroke-width="5.5" stroke-linecap="round"/>`;
  H.hoa = manh({ vb: [-260, -40, 520, 300], o: [0, 40], lop2: 'lac', goc: [0, 260], st2: '--a:2.5deg;--t:4s' },
    cuong(0, 0, 0, 250) + cuong(-150, 90, -60, 250) + cuong(150, 100, 60, 250)
    + la(0, 170, 110, -150, '#7FB07A') + la(0, 200, 100, -30, '#5E9A6A') + la(-90, 220, 80, -160, '#5E9A6A') + la(90, 230, 80, -20, '#7FB07A'))
    + manh({ vb: [-130, -130, 260, 260], o: [0, 30], lop: 'no', st: dd(0.2) }, hoa(120, ['#F6B8C8', '#F9CCD8']))
    + manh({ vb: [-80, -80, 160, 160], o: [-150, 125], lop: 'no', st: dd(1) }, hoa(70, ['#FFF1E8', '#FBDDE4'], '#F2A93E'))
    + manh({ vb: [-80, -80, 160, 160], o: [150, 135], lop: 'no', st: dd(1.6) }, hoa(64, ['#C9BDEB', '#DAD0F3']));

  // bướm: ba con vỗ cánh chao lượn ngang khoảng trời trống
  H.buom = [['#F7B3C6', '#FBD3DD', 135, 0, 9], ['#A9C4EE', '#C9DAF5', 115, -3, 11], ['#FFD98A', '#FFE9B8', 100, -6, 8]].map(([m1, m2, r, d, t], i) =>
    manh({ vb: [-r * 1.1, -r * 1.3, r * 2.2, r * 2.3], o: [0, (i - 1) * 150], lop: 'luon', lop2: 'nghieng',
      st: `${dd(d)};--t:${t}s;--x0:calc(var(--W) * -.32);--x1:calc(var(--W) * -.08);--x2:calc(var(--W) * .14);--x3:calc(var(--W) * .3);--y1:calc(var(--q) * ${-90 + i * 30}px);--y2:calc(var(--q) * ${50 - i * 20}px)`,
      st2: dd(d * 0.7) }, buom(r, m1, m2))).join('');

  // lữ khách: anh xách đèn đi trên con đường quanh co, tới nơi thì ngôi sao bừng sáng
  const ANH_LK = 0.75; // nhỏ hơn người ở các câu khác cho đủ đường đi
  const den = `<g transform="translate(118,452) scale(1.5) translate(-118,-452)"><path d="M118,452 L118,492" stroke="${INK}" stroke-width="2.4"/>`
    + `<circle cx="118" cy="522" r="62" fill="#FFE08A" opacity=".25"/>`
    + `<path class="n" fill="#B4513C" d="M100,492 H136 L132,500 H104Z M102,548 H134 L138,556 H98Z"/>`
    + `<path class="n" fill="#FFD27A" d="M104,500 H132 Q140,524 132,548 H104 Q96,524 104,500Z"/>`
    + `<path d="M118,512 c6,6 5,16 0,20 c-5,-4 -6,-14 0,-20Z" fill="#FF9A4A"/></g>`;
  H['lu-khach'] = manh({ vb: [-40, -40, 1080, 120], day: true },
      `<path d="M0,40 C160,10 260,80 420,46 S700,10 1000,44" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="2 16" stroke-linecap="round" opacity=".55"/>`)
    // anh quay sang phải (lật ngang) nên bàn tay chìa ra nằm bên phải, xách chiếc đèn lồng
    + manh({ vb: [-120, -95, 280, 700], o: [0, 30 - 740 * ANH_LK], xw: 0.12, lop: 'lu-khach', st: '--x0:0px;--x1:calc(var(--W) * .6)' },
      `<g transform="scale(${ANH_LK})"><g transform="scale(-1,1)">${veAnh}</g>${den}</g>`)
    + manh({ vb: [-120, -120, 240, 240], xw: 0.86, o: [0, -300], lop: 'sao-dich' },
      `<circle r="120" fill="#FFE08A" opacity=".18"/><circle r="80" fill="#FFE08A" opacity=".22"/>${sao5(62)}`);

  // giọt nước mắt: rơi xuống mặt biển, sóng lan, chìm xuống thành đốm sáng, bọt nổi lên
  const bien = `<path class="n" fill="#4D5F9E" opacity=".92" d="M-40,30 C60,10 140,50 250,28 S460,8 560,30 S800,52 1040,26 V140 H-40Z"/>`
    + `<path d="M40,62 q60,-14 120,0 M330,58 q70,-14 140,0 M640,70 q60,-12 120,0 M860,56 q50,-10 100,0" fill="none" stroke="#C9D8FF" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
  H.giot = manh({ vb: [-40, 0, 1080, 140], o: [0, 140], day: true, st: 'height:calc(var(--q) * 210px)' }, bien)
    + manh({ vb: [-50, -150, 100, 160], o: [0, 165], goc: [0, 10], lop: 'giot-roi', st2: 'transform:scale(1.5)' },
      `<path class="n" fill="#BFDDF6" d="M0,-140 C14,-100 40,-60 40,-30 C40,-6 22,10 0,10 C-22,10 -40,-6 -40,-30 C-40,-60 -14,-100 0,-140Z"/>`
      + `<ellipse cx="-14" cy="-34" rx="7" ry="14" fill="#FFFFFF" opacity=".8"/>`)
    + [0, 0.35, 0.7].map((d) => manh({ vb: [-160, -40, 320, 80], o: [0, 168], lop: 'giot-song', st: dd(d) },
      `<ellipse rx="150" ry="30" fill="none" stroke="#E6F0FF" stroke-width="4"/>`)).join('')
    + manh({ vb: [-60, -60, 120, 120], o: [0, 200], lop: 'giot-chim' },
      `<circle r="52" fill="#E0F0FF" opacity=".25"/><circle class="n nh" r="18" fill="#F4FAFF"/><circle cx="-6" cy="-6" r="5" fill="#FFFFFF"/>`)
    + [[-40, 0.2], [30, 0.9], [-10, 1.6]].map(([x, d]) => manh({ vb: [-14, -14, 28, 28], o: [x, 230], lop: 'giot-bot', st: dd(d) },
      `<circle class="n nh" r="9" fill="#E6F2FF" opacity=".9"/>`)).join('');

  // chiếc ô: anh và em nắm tay đứng dưới chiếc ô đỏ giữa trời mưa
  let o = '';
  const R0 = 330, oy = -150;
  for (let i = 0; i < 5; i++) {
    const a0 = Math.PI + (i / 5) * Math.PI, a1 = Math.PI + ((i + 1) / 5) * Math.PI;
    const x0 = Math.cos(a0) * R0, x1 = Math.cos(a1) * R0;
    o += `<path class="n" fill="${i % 2 ? '#C9403A' : '#E0574A'}" d="M0,${oy - 170} Q${f((x0 + x1) / 2 * 0.95)},${f(oy - 150 * Math.abs(Math.sin((a0 + a1) / 2)) - 30)} ${f(x0)},${oy}`
      + ` Q${f((x0 + x1) / 2)},${oy - 40} ${f(x1)},${oy} Q${f((x0 + x1) / 2 * 0.95)},${f(oy - 150 * Math.abs(Math.sin((a0 + a1) / 2)) - 30)} 0,${oy - 170}Z"/>`;
  }
  H.o = manh({ vb: [-360, -360, 720, 840], o: [0, DAY], goc: [0, 430], lop2: 'lac', st2: '--a:1.5deg;--t:4s' },
    `<path d="M0,${oy - 170} V420 q0,26 -22,26" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M0,${oy - 170} V420 q0,26 -22,26" fill="none" stroke="#9C6F45" stroke-width="5" stroke-linecap="round"/>`
    + o + `<path class="n nh" fill="#F2E3C6" d="M-6,${oy - 196} h12 v28 h-12Z"/>`)
    + doi(0);

  // đèn trời: từng cặp bay lên cạnh nhau, lắc nhẹ
  H['den-troi'] = [[-100, 0], [100, -0.4], [-260, -5], [-60, -5.3]].map(([x, d], i) =>
    manh({ vb: [-150, -180, 300, 390], o: [x + (i > 1 ? 340 : 0), 0], lop: 'len', st: `${dd(d)};--t:10s`, lop2: 'lac', st2: `--a:4deg;--t:${3 + i * 0.4}s` }, denTroi(i % 2 ? 108 : 130))).join('');

  // chuông: chuông vàng thắt nơ đỏ, lá nhựa ruồi, đung đưa quanh móc treo, tiếng ngân lan hai bên
  const chuong = `<path class="n" fill="#F2C14E" d="M-16,-150 C-16,-168 16,-168 16,-150 C70,-140 92,-90 96,-30 C98,20 110,46 138,66 C150,76 140,92 120,92 H-120 C-140,92 -150,76 -138,66 C-110,46 -98,20 -96,-30 C-92,-90 -70,-140 -16,-150Z"/>`
    + `<path fill="#D9A13A" opacity=".7" d="M40,-128 C76,-104 86,-60 86,-20 C86,30 100,56 126,74 C138,82 132,90 120,90 H70 C76,40 78,-40 40,-128Z"/>`
    + `<path d="M-58,-100 C-70,-70 -74,-30 -72,10" fill="none" stroke="#FFF1C9" stroke-width="10" stroke-linecap="round" opacity=".7"/>`
    + `<path class="n nh" fill="#E9B44A" d="M-130,70 H130 V90 H-130Z" opacity=".9"/>`
    + `<circle class="n" cy="104" r="22" fill="#C98A2A"/>`;
  const no = `<path class="n" fill="#D9483A" d="M0,-150 C-30,-190 -86,-196 -84,-160 C-82,-130 -30,-140 0,-150Z M0,-150 C30,-190 86,-196 84,-160 C82,-130 30,-140 0,-150Z"/>`
    + `<path class="n" fill="#C9302C" d="M-6,-150 C-20,-120 -40,-90 -52,-70 L-36,-64 C-24,-90 -10,-118 -2,-146Z M6,-150 C20,-120 40,-90 52,-70 L36,-64 C24,-90 10,-118 2,-146Z"/>`
    + `<circle class="n nh" cy="-150" r="14" fill="#E85A4A"/>`
    + la(10, -176, 70, -30, '#3E7A4A') + la(-10, -176, 70, -150, '#2F6B4A')
    + `<circle class="n nh" cx="-8" cy="-186" r="9" fill="#D9302C"/><circle class="n nh" cx="9" cy="-190" r="9" fill="#D9302C"/>`;
  H.chuong = [-1, 1].map((k) => manh({ vb: [-60, -80, 120, 160], o: [k * 210, -10], lop: 'vang', st: dd(k > 0 ? -0.6 : 0) },
    `<path d="M${k * -30},-60 Q${k * 20},0 ${k * -30},60 M${k * 0},-40 Q${k * 36},0 0,40" fill="none" stroke="#FFE6B0" stroke-width="6" stroke-linecap="round"/>`)).join('')
    + manh({ vb: [-160, -230, 320, 370], o: [0, -20], goc: [0, -200], lop2: 'lac', st2: '--a:14deg;--t:2.4s' }, chuong + no);

  // mặt trời: nhô lên chậm từ chân trời, tia nắng xoay rất chậm
  let tia = '';
  for (let i = 0; i < 12; i++) tia += `<path d="M0,-150 L0,-185" transform="rotate(${i * 30})" stroke="#FFC27A" stroke-width="12" stroke-linecap="round"/>`;
  H['mat-troi'] = manh({ vb: [-200, -200, 400, 400], o: [0, -60], lop: 'moc' },
    `<circle r="200" fill="#FFD58A" opacity=".18"/><circle r="150" fill="#FFD58A" opacity=".22"/>`)
    + manh({ vb: [-200, -200, 400, 400], o: [0, -60], lop: 'moc', lop2: 'xoay', st2: '--t:60s' }, tia)
    + manh({ vb: [-130, -130, 260, 260], o: [0, -60], lop: 'moc' },
      `<circle r="110" fill="#FFD27A"/><path fill="#FFB86B" opacity=".6" d="M70,-85 A110,110 0 0,1 -60,92 A120,120 0 0,0 70,-85Z"/><circle cx="-40" cy="-45" r="22" fill="#FFF1C9" opacity=".8"/>`);

  // lá bay theo gió: lá xanh có gân, bay ngang trời, vừa bay vừa xoay
  datHatGiong(77);
  H.la = Array.from({ length: 7 }, (_, i) => {
    const h = (i * 0.618) % 1, y = (h - 0.5) * 380, t = 9 + h * 6, mau = ['#7FB07A', '#A8C97A', '#5E9A6A'][i % 3];
    return manh({ vb: [-10, -70, 220, 140], o: [-110, y], xw: 0, lop: 'gio', st: `${dd(-i * t / 7)};--t:${f(t)}s;--dy:calc(var(--q) * ${f(40 - h * 90)}px)`,
      lop2: 'xoay-la', st2: `${dd(-h * 2)};--t:${f(1.6 + h)}s` }, la(0, 0, 150 + h * 50, 0, mau));
  }).join('');

  // bùa yêu: vòng phép vẽ tay xoay chậm, sao năm cánh bên trong, sao lấp lánh quanh vòng
  let sao = '';
  for (let k = 0; k < 5; k++) {
    const a1 = -Math.PI / 2 + k * 2 * Math.PI / 5, a2 = a1 + 4 * Math.PI / 5;
    sao += `M${f(Math.cos(a1) * 150)},${f(Math.sin(a1) * 150)} L${f(Math.cos(a2) * 150)},${f(Math.sin(a2) * 150)}`;
  }
  let cham = '';
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; cham += `<circle class="n nh" cx="${f(Math.cos(a) * 172)}" cy="${f(Math.sin(a) * 172)}" r="7" fill="#FFE08A"/>`; }
  H.bua = manh({ vb: [-280, -280, 560, 560], lop2: 'xoay', st2: '--t:40s' },
    `<g transform="scale(1.4)"><circle r="190" fill="#C9B8F0" opacity=".16"/>`
    + `<circle r="186" fill="none" stroke="${INK}" stroke-width="11"/><circle r="186" fill="none" stroke="#F2C14E" stroke-width="6"/>`
    + `<circle r="152" fill="none" stroke="${INK}" stroke-width="8"/><circle r="152" fill="none" stroke="#F7D97A" stroke-width="4"/>`
    + `<path d="${sao}Z" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${sao}Z" fill="none" stroke="#F2C14E" stroke-width="4.5" stroke-linejoin="round"/>`
    + cham + `<g transform="scale(.9)">${tim(34, '#F28AA0', '#D9667E')}</g></g>`)
    + [[-320, -200, 0], [310, -170, -0.7], [330, 190, -1.3], [-300, 230, -0.4], [0, -350, -1]].map(([x, y, d]) =>
      manh({ vb: [-40, -40, 80, 80], o: [x, y], lop: 'chop', st: dd(d) }, lapLanh(36))).join('');

  // trăng lưỡi liềm như trong tranh, vài ngôi sao chớp quanh
  H.trang = manh({ vb: [-320, -320, 640, 640], lop: 'bong' },
    `<circle r="310" fill="#FFF3C4" opacity=".08"/><circle r="220" fill="#FFF3C4" opacity=".12"/>`
    + `<path transform="scale(4.5) translate(-160,-170)" d="M190,128 A44,44 0 1,0 190,212 A34,34 0 1,1 190,128Z" fill="#FFF0C0"/>`)
    + [[-330, -160, 0], [300, -230, -1], [340, 110, -2], [-280, 220, -1.5], [150, 300, -0.5]].map(([x, y, d], i) =>
      manh({ vb: [-14, -14, 28, 28], o: [x, y], lop: 'chop', st: dd(d) }, `<circle r="${i % 2 ? 6 : 9}" fill="#FFF6DE"/>`)).join('');

  // anh, em đứng riêng như trong tranh: em bên trái, anh bên phải
  H.anh = anh({ xw: 0.68 });
  H.em = em({ xw: 0.32 });

  // gặp: hai người từ hai phía đi lại gần, nắm tay nhau, trái tim hiện lên trên đầu
  const buocChan = (t) => `;--n:${Math.round(t / 0.5)}`;
  H.gap = em({ o: [-CACH / 2, DAY], lop: 'di', st: tuCot(0.32, -CACH / 2) + ';--t:3s', lop2: 'nhun', st2: buocChan(3) })
    + anh({ o: [CACH / 2, DAY], lop: 'di', st: tuCot(0.68, CACH / 2) + ';--t:3s', lop2: 'nhun', st2: buocChan(3) + ';--d:.25s' })
    + manh({ vb: [-90, -90, 180, 180], o: [0, -500], lop: 'hien-sau', st: dd(3) }, tim(70));
  // gần: tiến lại gần nhau nhưng chưa chạm tay
  H.gan = em({ o: [-170, DAY], lop: 'di', st: tuCot(0.26, -170) + ';--t:4.5s', lop2: 'nhun', st2: buocChan(4.5) })
    + anh({ o: [170, DAY], lop: 'di', st: tuCot(0.74, 170) + ';--t:4.5s', lop2: 'nhun', st2: buocChan(4.5) + ';--d:.25s' });

  // ngốc nghếch: anh lắc lư như choáng, ba ngôi sao nhỏ chạy vòng trên đầu
  H.ngoc = anh({ lop2: 'lac', st2: '--a:5deg;--t:1.6s' })
    + [0, -1, -2].map((d) => manh({ vb: [-40, -40, 80, 80], o: [0, DAY - 150], lop: 'quay', st: `${dd(d)};--t:3s` }, sao5(34))).join('');
  // tim đập rộn ràng: trái tim đỏ đập trước ngực anh
  H['tim-dap'] = anh() + manh({ vb: [-80, -80, 160, 160], o: [-20, DAY + 190], lop: 'dap', st: '--t:1.1s' }, tim(56, '#E8505B', '#C23A48'));
  // tự hỏi: bong bóng suy nghĩ bay lên trên đầu, bóng cuối có dấu hỏi
  H.nghi = anh() + [[70, -160, 16, 0], [120, -230, 26, 0.5], [180, -330, 58, 1]].map(([x, y, r, d], i) =>
    manh({ vb: [-r - 6, -r - 6, 2 * r + 12, 2 * r + 12], o: [x, DAY + y], lop: 'nghi', st: dd(d) },
      `<circle class="n" r="${r}" fill="#FFFFFF"/>` + (i === 2 ? `<text y="22" text-anchor="middle" font-size="64" font-weight="700" fill="${INK}" style="font-family:var(--chu-tay)">?</text>` : ''))).join('');
  // hai phiên bản: bên trái lạnh, gồng mình run nhẹ dưới đám mây xám; bên phải ấm, thả lỏng đung đưa, có trái tim nhỏ
  H['hai-ban'] = anh({ xw: 0.27, loc: 'hv-lanh', lop: 'run' }) + anh({ xw: 0.73, loc: 'hv-am', lop2: 'lac', st2: '--a:3deg;--t:3s' })
    + manh({ vb: [-110, -70, 220, 150], xw: 0.27, o: [0, DAY - 200], lop: 'bong' }, may(200)
      + `<path d="M-40,40 l-8,20 M0,46 l-8,20 M40,40 l-8,20" stroke="#9FB4D8" stroke-width="6" stroke-linecap="round"/>`)
    + manh({ vb: [-60, -60, 120, 120], xw: 0.73, o: [0, DAY - 190], lop: 'dap', st: '--t:1.4s' }, tim(44));
  // chiều em: hai người nắm tay như trong tranh, trái tim nhỏ trên hai bàn tay
  H.chieu = doi(0) + manh({ vb: [-60, -60, 120, 120], o: [0, DAY + 330], lop: 'bong' }, tim(44));
  return H;
}

/* ---------- css: chỉ chạy khi khung có lớp hien ---------- */
// đi đường của lữ khách: 11 giây một vòng, nhún theo bước trong lúc đi, đứng lại khi tới nơi
let lk = '';
for (let p = 0; p <= 64; p += 2) {
  const x = p / 64, y = (p / 2) % 2 ? -14 : 0;
  lk += `${p}%{transform:translate(calc(var(--x0) + (var(--x1) - var(--x0)) * ${f(x)}),calc(var(--q) * ${f(y + Math.sin(x * 12) * -22)}px))${p === 0 ? ';opacity:0' : p === 4 ? ';opacity:1' : ''}}`;
}
lk += `92%{opacity:1;transform:translate(var(--x1),calc(var(--q) * ${f(Math.sin(12) * -22)}px))}100%{opacity:0;transform:translate(var(--x1),calc(var(--q) * ${f(Math.sin(12) * -22)}px))}`;
// ngôi sao chạy vòng trên đầu: đường elip dẹt
let quay = '';
for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4; quay += `${f(i * 12.5)}%{transform:translate(calc(var(--q) * ${f(Math.cos(a) * 110)}px),calc(var(--q) * ${f(Math.sin(a) * 30)}px)) scale(${f(0.8 + 0.25 * Math.sin(a))})}`; }

const CSS = `
.hinh-ve{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.hinh-ve .an{position:absolute;width:0;height:0}
.hv{position:absolute;left:0;top:0;width:100%;height:0;display:none;opacity:0;transform-origin:50% 0;will-change:transform,opacity}
.hv.hien{display:block}
.hv .m{position:absolute;will-change:transform}
.hv .m>svg{display:block;width:100%;height:100%;overflow:visible}
.hinh-ve .n{stroke:${INK};stroke-width:1.5px;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}
.hinh-ve .nh{stroke-width:1.1px}
.hinh-ve .nm{fill:none;stroke:${INK};stroke-width:.9px;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round;opacity:.72}
.hv .vo{transform-box:view-box;transform-origin:0 0;animation:hv-vo .42s ease-in-out infinite}
.hv .bong{animation:hv-bong 4s ease-in-out var(--d,0s) infinite}
.hv .lac{animation:hv-lac var(--t,4s) ease-in-out var(--d,0s) infinite}
.hv .len-nho{animation:hv-len-nho 4.4s ease-out var(--d,0s) infinite}
.hv .no{animation:hv-no 2.4s cubic-bezier(.2,.8,.3,1.2) var(--d,0s) both}
.hv .luon{animation:hv-luon var(--t,9s) ease-in-out var(--d,0s) infinite alternate}
.hv .nghieng{animation:hv-lac 1.8s ease-in-out var(--d,0s) infinite;--a:10deg}
.hv .lu-khach{animation:hv-lu-khach 11s linear infinite}
.hv .sao-dich{animation:hv-sao-dich 11s ease-in-out infinite}
.hv .giot-roi{animation:hv-giot-roi 7s ease-in infinite}
.hv .giot-song{animation:hv-giot-song 7s ease-out calc(1.6s + var(--d,0s)) infinite;opacity:0}
.hv .giot-chim{animation:hv-giot-chim 7s ease-in-out infinite}
.hv .giot-bot{animation:hv-giot-bot 7s ease-out calc(2s + var(--d,0s)) infinite;opacity:0}
.hv .len{animation:hv-len var(--t,10s) linear var(--d,0s) infinite;opacity:0}
.hv .vang{animation:hv-vang 1.2s ease-out var(--d,0s) infinite}
.hv .moc{animation:hv-moc 6s cubic-bezier(.3,.7,.4,1) both}
.hv .xoay{animation:hv-xoay var(--t,40s) linear infinite}
.hv .gio{animation:hv-gio var(--t,10s) linear var(--d,0s) infinite}
.hv .xoay-la{animation:hv-xoay-la var(--t,2s) ease-in-out var(--d,0s) infinite alternate}
.hv .chop{animation:hv-chop 2.4s ease-in-out var(--d,0s) infinite}
.hv .di{animation:hv-di var(--t,3s) cubic-bezier(.3,.1,.4,1) both}
.hv .nhun{animation:hv-nhun .5s ease-in-out var(--d,0s) var(--n,6) both}
.hv .hien-sau{animation:hv-hien 1s cubic-bezier(.2,.8,.3,1.3) var(--d,0s) both,hv-dap 1.3s ease-in-out calc(var(--d,0s) + 1s) infinite}
.hv .quay{animation:hv-quay var(--t,3s) linear var(--d,0s) infinite}
.hv .dap{animation:hv-dap var(--t,1.2s) ease-in-out infinite}
.hv .nghi{animation:hv-nghi 3.6s ease-out var(--d,0s) infinite;opacity:0}
.hv .run{animation:hv-run .16s steps(2) infinite}
@keyframes hv-vo{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.4)}}
@keyframes hv-bong{0%,100%{transform:translateY(0)}50%{transform:translateY(calc(var(--q) * -16px))}}
@keyframes hv-lac{0%,100%{transform:rotate(calc(var(--a,3deg) * -1))}50%{transform:rotate(var(--a,3deg))}}
@keyframes hv-len-nho{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--q) * -200px)) scale(1)}}
@keyframes hv-no{from{opacity:0;transform:scale(.1) rotate(-50deg)}to{opacity:1;transform:scale(1) rotate(0)}}
@keyframes hv-luon{0%{transform:translate(var(--x0),0)}33%{transform:translate(var(--x1),var(--y1))}66%{transform:translate(var(--x2),var(--y2))}100%{transform:translate(var(--x3),0)}}
@keyframes hv-lu-khach{${lk}}
@keyframes hv-sao-dich{0%,52%{opacity:.35;transform:scale(.7)}64%{opacity:1;transform:scale(1.25)}72%,90%{opacity:1;transform:scale(1)}100%{opacity:.35;transform:scale(.7)}}
@keyframes hv-giot-roi{0%{opacity:0;transform:translateY(calc(var(--q) * -420px))}6%{opacity:1}22.8%{opacity:1;transform:translateY(0)}23%,100%{opacity:0;transform:translateY(0)}}
@keyframes hv-giot-song{0%{opacity:.9;transform:scale(.15)}45%,100%{opacity:0;transform:scale(1.5)}}
@keyframes hv-giot-chim{0%,23%{opacity:0;transform:translateY(0) scale(.4)}32%{opacity:1;transform:translateY(calc(var(--q) * 10px)) scale(1)}80%{opacity:1;transform:translateY(calc(var(--q) * 120px)) scale(.9)}95%,100%{opacity:0;transform:translateY(calc(var(--q) * 140px)) scale(.8)}}
@keyframes hv-giot-bot{0%{opacity:0;transform:translateY(calc(var(--q) * 60px))}15%{opacity:.9}55%,100%{opacity:0;transform:translateY(calc(var(--q) * -10px))}}
@keyframes hv-len{0%{opacity:0;transform:translateY(calc(var(--q) * 340px))}12%{opacity:1}72%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--q) * -520px))}}
@keyframes hv-vang{0%{opacity:0;transform:scale(.7)}30%{opacity:.9}100%{opacity:0;transform:scale(1.35)}}
@keyframes hv-moc{from{opacity:0;transform:translateY(calc(var(--q) * 300px))}30%{opacity:1}to{opacity:1;transform:translateY(0)}}
@keyframes hv-xoay{to{transform:rotate(360deg)}}
@keyframes hv-gio{0%{transform:translate(calc(var(--W) * -.12),0)}100%{transform:translate(calc(var(--W) * 1.12),var(--dy,0px))}}
@keyframes hv-xoay-la{0%{transform:translateY(calc(var(--q) * -20px)) rotate(-30deg)}100%{transform:translateY(calc(var(--q) * 20px)) rotate(40deg)}}
@keyframes hv-chop{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.25;transform:scale(.6)}}
@keyframes hv-di{from{transform:translateX(var(--x0))}to{transform:translateX(0)}}
@keyframes hv-nhun{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(calc(var(--q) * -14px)) rotate(1.5deg)}}
@keyframes hv-hien{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:scale(1)}}
@keyframes hv-dap{0%,35%,70%,100%{transform:scale(1)}12%{transform:scale(1.18)}46%{transform:scale(1.1)}}
@keyframes hv-quay{${quay}}
@keyframes hv-nghi{0%{opacity:0;transform:translateY(0) scale(.5)}18%{opacity:1;transform:scale(1)}75%{opacity:1;transform:translateY(calc(var(--q) * -20px))}100%{opacity:0;transform:translateY(calc(var(--q) * -40px))}}
@keyframes hv-run{0%{transform:translateX(-1px)}100%{transform:translateX(1px)}}
`;

/* ---------- bộ lọc: nét rung, vệt loang màu nước và hạt giấy như tờ tranh ---------- */
const loc = (id, mau = '') => `<filter id="${id}" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.01" numOctaves="2" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="r0"/>
  ${mau ? `<feColorMatrix in="r0" values="${mau}" result="r"/>` : '<feMerge result="r"><feMergeNode in="r0"/></feMerge>'}
  <feTurbulence type="fractalNoise" baseFrequency="0.006 0.009" numOctaves="3" seed="11" result="l"/>
  <feColorMatrix in="l" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .18 0 0 0 -.066" result="l2"/>
  <feComposite in="l2" in2="r" operator="in" result="l3"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="3" result="h"/>
  <feColorMatrix in="h" values="0 0 0 0 .24  0 0 0 0 .27  0 0 0 0 .38  0 0 0 .2 0" result="h2"/>
  <feComposite in="h2" in2="r" operator="in" result="h3"/>
  <feMerge><feMergeNode in="r"/><feMergeNode in="l3"/><feMergeNode in="h3"/></feMerge>
</filter>`;
const DEFS = `<svg class="an" aria-hidden="true"><defs>${loc('hv-ve')}
${loc('hv-lanh', '.72 .08 .1 0 0  .05 .8 .15 0 0  .05 .1 1 0 .06  0 0 0 1 0')}
${loc('hv-am', '1 .08 0 0 .04  .04 .95 0 0 .02  0 0 .82 0 0  0 0 0 1 0')}</defs></svg>`;

function hieuUng() {
  const H = veTatCa();
  const html = `<div class="hinh-ve" id="hinh-ve" aria-hidden="true">${DEFS}`
    + Object.entries(H).map(([ten, s]) => `<div class="hv" data-m="${ten}">${s}</div>`).join('') + '</div>';
  return { html, css: CSS, ten: Object.keys(H) };
}

module.exports = { hieuUng };
