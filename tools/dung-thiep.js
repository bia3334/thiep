#!/usr/bin/env node
'use strict';
/* ============================================================
   DỰNG THIỆP KÉO
   Chạy:  node tools/dung-thiep.js sinh-nhat     → sinh-nhat/index.html
          node tools/dung-thiep.js giang-sinh    → giang-sinh/index.html
          node tools/dung-thiep.js giang-sinh ra.html   → thêm bản xem thử cho Artifact
   Kết quả là một file duy nhất, mở offline được.

   Thiệp gồm: màn nhập mật mã, rồi một câu chuyện kéo dọc. Mỗi lần kéo xuống,
   một khoảnh khắc chạy lên, trời đổi màu dần, cuối cùng là tờ tranh có gió (GIF) kèm lời chúc.

   MUỐN SỬA LỜI: sửa file của thiệp đó trong tools/thiep/ (lời, mật mã, màu trời, nền, nhạc) rồi chạy lại.
   Chỗ nào còn nằm trong [ngoặc vuông] là chữ giữ chỗ, chưa phải lời thật.
   Thêm thiệp mới: chép một file trong tools/thiep/ thành tên mới, sửa nội dung, rồi chạy với tên đó.
   ============================================================ */
const fs = require('fs');
const path = require('path');

/* ---------- NỘI DUNG: lấy từ tools/thiep/<tên thiệp>.js ---------- */
const TEN_THIEP = process.argv[2] || 'sinh-nhat';
const TEP_NOI_DUNG = path.join(__dirname, 'thiep', TEN_THIEP + '.js');
if (!fs.existsSync(TEP_NOI_DUNG)) throw new Error(`Không có tools/thiep/${TEN_THIEP}.js. Các thiệp đang có: ${fs.readdirSync(path.join(__dirname, 'thiep')).map((t) => t.replace(/\.js$/, '')).join(', ')}`);
const {
  MAT_MA, TIEU_DE_TAB, KHOA, THU, THU_NGAN, NUT, MO_DAU_GOI, MO_DAU_NHAC, LOI_DAN, LOI_CUOI, KY_TEN, GIF_CUOI, MO_TA_GIF,
  MOC_MAU, DEM, NEN, MAT_TROI, HIEU_UNG, MAU_HIEU_UNG, NHAC_TEP: NHAC_DUONG, MAU_CONG,
  CHU_THU, // 'tay': thân thư dùng phông viết tay (Charm) thay cho phông sách
} = require(TEP_NOI_DUNG);
// THU_NGAN = null: thiệp chỉ có một bản thư, không có nút đổi bản.
const CO_BAN_NGAN = Array.isArray(THU_NGAN);
if (CO_BAN_NGAN && THU_NGAN.length !== THU.length - 1) throw new Error('Bản ngắn phải có đúng một mục cho mỗi đoạn thư, trừ đoạn cuối.');
const vanBan = (man) => (typeof man === 'string' ? man : man.doan); // phần văn xuôi của một màn
if (CO_BAN_NGAN) THU_NGAN.forEach((dong, i) => dong.forEach((d) => {
  const goc = vanBan(THU[i]), vt = goc.toLowerCase().indexOf(d.toLowerCase());
  if (vt < 0 || goc.slice(vt + 1, vt + d.length) !== d.slice(1)) throw new Error(`Bản ngắn, đoạn ${i + 1}: "${d}" không có nguyên văn trong lá thư.`);
}));
const cau = (doan) => doan.split(/(?<=[.?!])\s+(?=\S)/); // tách đoạn thành từng câu, giữ nguyên chữ

const MO_DAU = { goi: MO_DAU_GOI, doan: vanBan(THU[0]), nhac: MO_DAU_NHAC };
// Mỗi màn kéo là một đoạn thư. Đoạn chỉ có một câu thì hiện to ở giữa trời, không nằm trên tờ thư.
const CAU_CHUYEN = THU.slice(1, -1).map((man) => (typeof man === 'string' ? { doan: man } : man));
// Đoạn cuối gắn vào tờ tranh: một dòng dẫn nhỏ, rồi lời chúc viết tay.
if (`${LOI_DAN} ${LOI_CUOI.join(' ')}` !== vanBan(THU[THU.length - 1])) throw new Error('Lời trên tờ tranh phải khớp nguyên văn đoạn cuối của lá thư.');
// hu là mảng: mỗi câu của đoạn, rồi mỗi dòng thơ, một hiệu ứng. Màn đó kéo tới câu nào thì hiện câu đó.
const buocCua = (man) => [...cau(vanBan(man)), ...(man.tho || [])];
const tungCau = (man) => typeof man === 'object' && Array.isArray(man.hu);
THU.forEach((man, i) => {
  if (!tungCau(man)) return;
  if (i === THU.length - 1) throw new Error('Đoạn cuối gắn vào tờ tranh, chỉ dùng một hiệu ứng (hu là chuỗi).');
  if (man.hu.length !== buocCua(man).length) throw new Error(`Đoạn ${i + 1}: hu có ${man.hu.length} hiệu ứng nhưng đoạn có ${buocCua(man).length} câu và dòng thơ.`);
});

/* ---------- BẢNG MÀU THEO THỜI ĐIỂM ----------
   Các mốc gốc (MOC_MAU trong file thiệp) được chia đều cho số màn thật
   (màn mở đầu, các đoạn thư), màn cuối dùng DEM. Trình duyệt pha màu giữa hai màn liền nhau. */
const hexPha = (a, b, k) => '#' + [1, 3, 5].map((o) => {
  const x = parseInt(a.slice(o, o + 2), 16), y = parseInt(b.slice(o, o + 2), 16);
  return Math.round(x + (y - x) * k).toString(16).padStart(2, '0');
}).join('');
const SO_MAN = CAU_CHUYEN.length + 2;
const SO_THU = SO_MAN - 1; // màn mở đầu và các màn thư, chia đều bảy mốc gốc; câu hỏi cuối rơi đúng hoàng hôn
const MAU = Array.from({ length: SO_THU }, (_, i) => {
  const x = i / (SO_THU - 1) * (MOC_MAU.length - 1), i0 = Math.min(Math.floor(x), MOC_MAU.length - 2), k = x - i0;
  const A = MOC_MAU[i0], B = MOC_MAU[i0 + 1];
  return {
    t: A.t.map((c, j) => hexPha(c, B.t[j], k)), d: A.d.map((c, j) => hexPha(c, B.d[j], k)),
    mt: hexPha(A.mt, B.mt, k), may: hexPha(A.may, B.may, k), suong: +(A.suong + (B.suong - A.suong) * k).toFixed(3),
    sao: +((A.sao || 0) + ((B.sao || 0) - (A.sao || 0)) * k).toFixed(3),
  };
}).concat([DEM]);

/* ---------- vẽ dãy đồi Đà Lạt (bóng đổ, không viền) ---------- */
let seed = 20261124;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const R = (a, b) => a + (b - a) * rnd();
const f = (n) => Math.round(n * 10) / 10;
const DW = 600, DH = 420;

// đường mềm đi qua các điểm, rồi khép xuống đáy
function suonDoi(pts) {
  let d = `M${pts[0][0]},${DH} L${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + ` L${pts[pts.length - 1][0]},${DH} Z`;
}
// độ cao sườn đồi tại x (nội suy thẳng, đủ dùng để cắm cây)
function caoTai(pts, x) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    if (x >= x0 && x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
}
// một cây thông: thân mảnh, tán nhiều tầng xoè dần
function thong(x, y, h) {
  const tang = Math.max(4, Math.round(h / 13));
  let d = `M${f(x - h * 0.02)},${f(y + 3)} L${f(x - h * 0.02)},${f(y - h * 0.3)} L${f(x + h * 0.02)},${f(y - h * 0.3)} L${f(x + h * 0.02)},${f(y + 3)} Z`;
  for (let i = 0; i < tang; i++) {
    const k = i / (tang - 1);
    const yt = y - h + k * h * 0.72, w = h * (0.07 + k * 0.2) * R(0.85, 1.15), cao = h * 0.3;
    d += ` M${f(x)},${f(yt)} L${f(x + w)},${f(yt + cao + R(-2, 2))} L${f(x + w * 0.35)},${f(yt + cao * 0.8)} L${f(x - w * 0.35)},${f(yt + cao * 0.8)} L${f(x - w)},${f(yt + cao + R(-2, 2))} Z`;
  }
  return d;
}

function veSao() {
  let s = '';
  for (let i = 0; i < 46; i++) {
    const x = R(6, 594), y = R(8, 300), r = R(0.7, 1.7);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"${i % 5 === 0 ? ` class="nhay" style="--d:${f(-R(0, 3))}s"` : ''}/>`;
  }
  return `<svg class="sao" viewBox="0 0 600 500" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false"><g fill="#FFF6DE">${s}</g></svg>`;
}

function veDoi() {
  // lớp xa: dãy LangBiang hai ngọn
  const xa = [[0, 196], [60, 186], [120, 192], [185, 170], [245, 150], [300, 118], [326, 104], [350, 124], [378, 112], [410, 140], [470, 168], [540, 180], [600, 172]];
  // lớp giữa: đồi thông, có nhà thờ nhỏ
  const giua = [[0, 250], [70, 236], [150, 252], [230, 240], [310, 262], [390, 244], [470, 232], [540, 250], [600, 240]];
  // lớp gần: sườn đồi ngay trước mặt
  const gan = [[0, 322], [80, 338], [170, 350], [300, 362], [430, 348], [520, 332], [600, 318]];

  let cayGiua = '';
  for (let x = 6; x < DW; x += R(9, 17)) {
    if (x > 222 && x < 262) continue; // chừa chỗ cho nhà thờ
    cayGiua += thong(x, caoTai(giua, x) + 2, R(16, 30));
  }
  const yNT = caoTai(giua, 242);
  const nhaTho = `M226,${f(yNT + 4)} L226,${f(yNT - 12)} L236,${f(yNT - 20)} L236,${f(yNT - 34)} L240,${f(yNT - 52)} L244,${f(yNT - 34)} L244,${f(yNT - 20)} L258,${f(yNT - 12)} L258,${f(yNT + 4)} Z`;

  let cayGan = '';
  for (const [x, h] of [[38, 150], [84, 112], [128, 170], [168, 96], [436, 104], [476, 176], [522, 124], [566, 156]]) {
    cayGan += thong(x, caoTai(gan, x) + 16, h * R(0.94, 1.06));
  }

  return `<svg class="doi" viewBox="0 0 ${DW} ${DH}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="suong-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    </defs>
    <path class="d1" d="${suonDoi(xa)}"/>
    <rect class="suong" x="0" y="150" width="${DW}" height="120" fill="url(#suong-day)"/>
    <path class="d2" d="${suonDoi(giua)}"/>
    <path class="d2" d="${cayGiua} ${nhaTho}"/>
    <rect class="suong" x="0" y="226" width="${DW}" height="170" fill="url(#suong-day)"/>
    <path class="d3" d="${suonDoi(gan)}"/>
    <path class="d3" d="${cayGan}"/>
  </svg>`;
}

/* ---------- vẽ Sài Gòn đêm Giáng sinh (bóng đổ, không viền) ----------
   Lớp xa: nhà cao tầng, có Bitexco và Landmark 81. Lớp giữa: Nhà thờ Đức Bà hai tháp chuông,
   Bưu điện Thành phố, hàng cây dầu. Lớp gần: hai tán cây hai bên, dây đèn và ông sao giăng ngang.
   Đèn (lớp "den") sáng dần theo độ tối của trời, dùng chung biến --sao với sao trên trời. */
function veSaiGon() {
  const MAU_DEN = ['#FFE08A', '#FF9A8A', '#A8E6B8', '#FFF6DE', '#9FCBFF'];
  let xa = '', denXa = '';
  // dãy nhà cao tầng phía xa
  for (let x = -10; x < DW + 10;) {
    const w = R(22, 46), h = R(40, 110);
    if (!(x > 230 && x < 370)) { // chừa khoảng trời sau hai tháp nhà thờ
      xa += `M${f(x)},${DH} V${f(262 - h)} H${f(x + w)} V${DH} Z`;
      for (let i = 0; i < 4; i++) if (rnd() < 0.6) denXa += `<rect x="${f(x + R(4, w - 6))}" y="${f(R(262 - h + 6, 250))}" width="2.4" height="3"/>`;
    }
    x += w + R(2, 10);
  }
  // Bitexco: thân thon dần, có sân đỗ trực thăng nhô ra; Landmark 81: thân bậc thang rất cao
  xa += 'M106,420 L112,150 Q118,126 128,118 L134,118 Q142,128 146,150 L152,420 Z M100,182 L134,170 L136,176 L102,186 Z';
  xa += 'M512,420 V130 L518,130 V96 L524,96 V70 L530,70 V46 L534,30 L538,46 V70 L544,70 V96 L550,96 V130 L556,130 V420 Z';
  for (const [x, y] of [[124, 160], [118, 210], [130, 250], [528, 90], [534, 120], [522, 170], [540, 210]]) denXa += `<rect x="${x}" y="${y}" width="2.4" height="3"/>`;

  // Nhà thờ Đức Bà: hai tháp chuông vuông, mái nhọn có thánh giá, giữa là mặt tiền thấp có cửa sổ hoa hồng
  const nen = 312;
  let nt = `M206,${nen} V276 H252 V${nen} Z M348,${nen} V276 H394 V${nen} Z`; // hai cánh thân nhà
  nt += `M250,${nen} V206 H284 V${nen} Z M316,${nen} V206 H350 V${nen} Z`; // hai thân tháp
  nt += 'M248,208 L267,150 L286,208 Z M314,208 L333,150 L352,208 Z'; // hai mái nhọn
  nt += 'M265.6,152 V130 H268.4 V152 Z M260,137 H274 V140 H260 Z M331.6,152 V130 H334.4 V152 Z M326,137 H340 V140 H326 Z'; // thánh giá
  nt += `M282,${nen} V252 L300,236 L318,252 V${nen} Z`; // mặt tiền giữa có đầu hồi
  // Bưu điện Thành phố: dãy nhà dài, giữa có vòm cao gắn đồng hồ
  let bd = `M420,${nen} V286 H604 V${nen} Z M478,288 V270 Q512,246 546,270 V288 Z`;
  const denNT = `<circle cx="300" cy="262" r="7"/><path d="M262,${nen} v-14 a5,5 0 0 1 10,0 v14 Z M295,${nen} v-18 a5,5 0 0 1 10,0 v18 Z M328,${nen} v-14 a5,5 0 0 1 10,0 v14 Z"/>`
    + '<rect x="263" y="216" width="8" height="12" rx="4"/><rect x="329" y="216" width="8" height="12" rx="4"/>'
    + '<circle cx="512" cy="266" r="5.5"/>' + [434, 452, 470, 556, 574, 592].map((x) => `<rect x="${x}" y="294" width="5" height="9" rx="2.5"/>`).join('');
  // hàng cây dầu hai bên quảng trường
  let cay = '';
  for (const [x, r] of [[14, 34], [56, 40], [100, 30], [150, 38], [190, 28], [410, 26], [606, 32]]) {
    cay += `M${x - 3},${nen + 8} V${nen - r} H${x + 3} V${nen + 8} Z`;
    for (let i = 0; i < 5; i++) {
      const cx = x + R(-r * 0.6, r * 0.6), cy = nen - r * 1.6 + R(-r * 0.4, r * 0.4), rr = r * R(0.45, 0.7);
      cay += `M${f(cx - rr)},${f(cy)} a${f(rr)},${f(rr)} 0 1,0 ${f(rr * 2)},0 a${f(rr)},${f(rr)} 0 1,0 ${f(-rr * 2)},0 Z`;
    }
  }
  // lớp gần: nền quảng trường và hai tán cây lớn sát mép
  let gan = `M0,${DH} V336 Q300,326 600,336 V${DH} Z`;
  for (const [x, y, r] of [[-10, 250, 70], [40, 210, 56], [610, 240, 72], [560, 206, 54]]) {
    for (let i = 0; i < 6; i++) {
      const cx = x + R(-r * 0.7, r * 0.7), cy = y + R(-r * 0.5, r * 0.5), rr = r * R(0.4, 0.62);
      gan += `M${f(cx - rr)},${f(cy)} a${f(rr)},${f(rr)} 0 1,0 ${f(rr * 2)},0 a${f(rr)},${f(rr)} 0 1,0 ${f(-rr * 2)},0 Z`;
    }
  }
  gan += 'M18,340 V230 H30 V340 Z M572,340 V226 H584 V340 Z';
  // dây đèn võng giữa hai tán cây, kèm ông sao năm cánh treo lủng lẳng
  const day = [[30, 214, 300, 262, 570, 212], [24, 250, 300, 292, 576, 248]];
  let dayDen = '', bong = '', sao = '';
  day.forEach(([x0, y0, xm, ym, x1, y1], j) => {
    dayDen += `M${x0},${y0} Q${xm},${2 * ym - (y0 + y1) / 2} ${x1},${y1}`;
    for (let t = 0.02; t < 0.99; t += 0.035) {
      const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * xm + t * t * x1;
      const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * (2 * ym - (y0 + y1) / 2) + t * t * y1;
      const k = Math.round(t / 0.035) + j;
      bong += `<circle cx="${f(x)}" cy="${f(y + 2)}" r="2.3" fill="${MAU_DEN[k % MAU_DEN.length]}"${k % 3 === 0 ? ` class="nhay" style="--d:${f(-(k % 7) * 0.4)}s"` : ''}/>`;
    }
  });
  const ongSao = (x, y, r, mau) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + f(x + rr * Math.cos(a)) + ',' + f(y + rr * Math.sin(a));
    }
    return `<path d="M${x},${y - r - 9} V${y - r}" stroke="#2A2440" stroke-width="1"/><path d="${d}Z" fill="${mau}"/><path d="M${f(x - 3)},${f(y + r * 0.5)} l-2,12 M${f(x + 3)},${f(y + r * 0.5)} l2,12" stroke="${mau}" stroke-width="1.2"/>`;
  };
  for (const [x, y, r, m] of [[120, 248, 9, '#FF8A7A'], [210, 266, 8, '#FFD46A'], [390, 268, 8, '#FF8A7A'], [480, 250, 9, '#FFD46A']]) sao += ongSao(x, y + 10, r, m);

  return `<svg class="doi" viewBox="0 0 ${DW} ${DH}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="suong-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    </defs>
    <path class="d1" d="${xa}"/>
    <g class="den" fill="#FFE7A8">${denXa}</g>
    <rect class="suong" x="0" y="200" width="${DW}" height="110" fill="url(#suong-day)"/>
    <path class="d2" d="${nt} ${bd} ${cay}"/>
    <g class="den" fill="#FFD98A">${denNT}</g>
    <path class="d3" d="${gan}"/>
    <path d="${dayDen}" fill="none" stroke="#2A2440" stroke-width="1" opacity=".8"/>
    <g class="den">${bong}${sao}</g>
  </svg>`;
}

/* ---------- trang ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dongChu = (arr, lop = 'dong-chu', batDau = 0) => arr.map((s, i) => `<p class="${lop} len" style="--i:${batDau + i}">${esc(s)}</p>`).join('\n      ');
// một đoạn thư: các câu nằm liền nhau như đoạn văn, câu nào tới lượt thì hiện ra
const dongNgan = (arr) => arr.map((d, i) => `<p class="${d.length <= 6 ? 'y-so' : 'y'} len" style="--i:${i}">${esc(d)}</p>`).join('\n        ');
// khổ thơ: mỗi dòng một hàng, hiện lần lượt sau phần văn xuôi
const khoTho = (tho, tre = 0) => tho ? `<p class="tho" style="--goc:${tre.toFixed(2)}s">${tho.map((d, i) => `<span class="dong-tho len" style="--i:${i}">${esc(d)}</span>`).join('')}</p>` : '';
const doanThu = (doan) => `<p class="doan">${esc(doan)}</p>`; // cả đoạn hiện cùng tờ thư
// màn kéo từng câu: mỗi câu, mỗi dòng thơ là một bước mang hiệu ứng riêng
const buoc = (lop, hu, chu) => `<span class="${lop}" data-hu="${hu || ''}">${esc(chu)}</span>`;
const doanBuoc = (man) => `<p class="doan">${cau(man.doan).map((c, i) => buoc('buoc', man.hu[i], c)).join(' ')}</p>`;
const khoBuoc = (man) => (man.tho ? `<p class="tho">${man.tho.map((d, j) => buoc('dong-tho buoc', man.hu[cau(man.doan).length + j], d)).join('')}</p>` : '');
const moKhuc = (man, lop = 'khuc') => !man.hu ? `<section class="${lop}">`
  : tungCau(man) ? `<section class="${lop} tung-cau" data-hu="" data-k="0" style="min-height:calc(100vh + ${buocCua(man).length} * 34vh)">`
  : `<section class="${lop}" data-hu="${man.hu}">`;

const root = path.join(__dirname, '..');
const gifPath = path.join(root, GIF_CUOI);
if (!fs.existsSync(gifPath)) throw new Error(`Chưa có ${GIF_CUOI}. Chạy: node tools/lam-gif.js 540 40 ${GIF_CUOI.replace(/\.gif$/, '')}`);
const gifB64 = fs.readFileSync(gifPath).toString('base64');
// nhạc hộp nhạc (tạo bằng: python3 tools/lam-nhac.py). Thiếu file thì thiệp vẫn chạy, chỉ không có nhạc.
const NHAC_TEP = { thu: path.join(root, NHAC_DUONG.thu), cuoi: path.join(root, NHAC_DUONG.cuoi) };
const NHAC = Object.values(NHAC_TEP).every((t) => fs.existsSync(t))
  ? Object.fromEntries(Object.entries(NHAC_TEP).map(([k, t]) => [k, fs.readFileSync(t).toString('base64')])) : null;
if (!NHAC) console.warn(`Chưa có nhạc ${NHAC_DUONG.thu}, ${NHAC_DUONG.cuoi}, thiệp sẽ không có nhạc. Chạy: python tools/lam-nhac.py`);
const FONT_FILE = path.join(__dirname, 'font-theu.css');
const FONT = fs.existsSync(FONT_FILE) ? fs.readFileSync(FONT_FILE, 'utf8') : '';
if (!FONT) console.warn('Chưa có tools/font-theu.css, chữ viết tay sẽ dùng phông dự phòng. Chạy: node tools/lay-font.js');

const m0 = MAU[0];
const CSS = `
:root{
  --muc:#2E384C; --giay:#F9F6EF; --chi:#8E6527; --ban:#1B2030;
  --t1:${m0.t[0]}; --t2:${m0.t[1]}; --t3:${m0.t[2]}; --d1:${m0.d[0]}; --d2:${m0.d[1]}; --d3:${m0.d[2]};
  --mt:${m0.mt}; --may:${m0.may}; --suong:${m0.suong}; --sao:0;
  --cot:min(100vw,560px);
  --chu-de:"Iowan Old Style","Palatino Linotype","Book Antiqua",Palatino,Georgia,"Noto Serif",serif;
  --chu-tay:'Charm','Lucida Calligraphy','Apple Chancery',cursive;
  --chu:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
}
*{box-sizing:border-box}
html{background:var(--ban)}
body{margin:0;color:var(--muc);font-family:var(--chu-de);font-size:16px;line-height:1.5;overflow-x:hidden}
body.khoa{overflow:hidden}
p{margin:0}

/* sân khấu đứng yên phía sau: trời, mặt trời, mây, đồi */
.san-khau{position:fixed;top:0;left:50%;width:var(--cot);height:100vh;height:100lvh;transform:translateX(-50%);overflow:hidden;z-index:0;
  background:linear-gradient(to bottom,var(--t1) 0%,var(--t2) 46%,var(--t3) 76%,var(--t3) 100%)}
.mat-troi{position:absolute;left:0;top:0;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;background:var(--mt);
  box-shadow:0 0 0 14px rgba(255,255,255,.14),0 0 60px 26px var(--mt);opacity:.95;will-change:transform}
.may{position:absolute;border-radius:50%;background:var(--may);filter:blur(10px);opacity:.75;animation:troi var(--t,70s) ease-in-out var(--d,0s) infinite alternate}
.may.a{left:6%;top:14%;width:44%;height:5.5%}
.may.b{left:48%;top:25%;width:40%;height:4.5%;--t:90s;--d:-30s;opacity:.6}
.may.c{left:20%;top:37%;width:56%;height:4%;--t:110s;--d:-60s;opacity:.5}
@keyframes troi{from{transform:translateX(-7%)}to{transform:translateX(7%)}}
.doi{position:absolute;left:0;bottom:0;width:100%;height:52%;display:block}
.d1{fill:var(--d1)}.d2{fill:var(--d2)}.d3{fill:var(--d3)}
.suong{opacity:var(--suong)}
.sao{position:absolute;left:0;top:0;width:100%;height:60%;opacity:var(--sao);display:block}
.sao .nhay{animation:sao-nhay 3s ease-in-out var(--d,0s) infinite}
@keyframes sao-nhay{0%,100%{opacity:1}50%{opacity:.3}}
/* pháo hoa: nằm trên trời nhưng sau tờ tranh, chỉ vẽ khi màn cuối đang hiện */
.phao-hoa{position:fixed;top:0;left:50%;width:var(--cot);height:100vh;height:100lvh;transform:translateX(-50%);z-index:0;pointer-events:none}
/* hiệu ứng theo câu là một phần của bầu trời: vẽ sau dãy phố, trước mây và sao */
.san-khau .phao-hoa{position:absolute;left:0;width:100%;height:100%;transform:none}

/* câu chuyện kéo dọc */
.truyen{position:relative;z-index:1;width:var(--cot);margin:0 auto;transition:opacity .45s ease}
.truyen.mo-di{opacity:0}
/* hai bản thư: mặc định bản ngắn, thêm lớp doc-dai vào body thì hiện bản dài */
body:not(.doc-dai) .ban-dai, body.doc-dai .ban-ngan{display:none!important}
div.ban-ngan, div.ban-dai{width:100%;display:flex;flex-direction:column;align-items:center}
.y{font-style:italic;font-size:clamp(1.1rem,4.8vw,1.42rem);line-height:1.42;max-width:18em;text-wrap:balance;word-break:keep-all;
  text-shadow:0 0 16px rgba(255,247,232,.95),0 0 4px rgba(255,247,232,.8)}
.y + .y, .y-so + .y, .y + .y-so{margin-top:.55em}
.y-so{font-family:var(--chu-tay);font-weight:700;font-size:clamp(2.6rem,12vw,3.4rem);line-height:1.1;
  text-shadow:0 0 18px rgba(255,247,232,.95),0 0 4px rgba(255,247,232,.8)}
/* hai nút cuối thiệp */
.lua-chon{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:26px}
.nut{font-family:var(--chu);font-size:.95rem;font-weight:600;letter-spacing:.02em;min-height:46px;padding:0 22px;border-radius:999px;cursor:pointer;
  border:1.5px solid rgba(255,248,236,.85);background:rgba(255,248,236,.16);color:#FFF8EC;-webkit-tap-highlight-color:transparent;touch-action:manipulation;
  transition:background .15s,transform .15s}
.nut-chinh{background:#FFF8EC;color:var(--muc);border-color:#FFF8EC}
.nut:active{transform:scale(.97)}
.nut:focus-visible{outline:3px solid #FFD67A;outline-offset:3px}
.khuc{min-height:100vh;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;
  padding:30vh max(24px, env(safe-area-inset-right, 0px)) 24vh max(24px, env(safe-area-inset-left, 0px));text-align:center}
.khuc + .khuc{min-height:115vh;min-height:115svh;padding-top:16vh}
.khuc:first-child{padding-top:12vh}
.luc{font-family:var(--chu);font-size:.75rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;margin-bottom:14px;opacity:.85}
.goi{font-family:var(--chu-tay);font-weight:700;font-size:clamp(1.9rem,8.6vw,2.5rem);line-height:1.15;margin-bottom:10px}
/* tờ thư: lớp giấy mờ để chữ đọc rõ dù trời và đồi phía sau đổi màu */
.la-thu{width:100%;max-width:27em;text-align:left;padding:20px 22px 22px;border-radius:14px;
  background:rgba(255,251,243,.82); /* không dùng kính mờ: Safari trên iPhone hay vẽ thiếu chữ bên trong lớp kính mờ */
  box-shadow:0 14px 34px -20px rgba(30,24,50,.5),0 0 0 1px rgba(255,255,255,.35) inset}
.tho{font-style:italic;text-align:center;font-size:clamp(1.12rem,4.8vw,1.3rem);line-height:1.7;margin-top:.9em}
.ban-ngan .tho{font-size:clamp(1.2rem,5.2vw,1.45rem);text-shadow:0 0 16px rgba(255,247,232,.95),0 0 4px rgba(255,247,232,.8)}
.dong-tho{display:block;text-wrap:balance} /* dòng thơ dài xuống hàng thì chia đều, không rớt một chữ */
/* màn từng câu: tờ thư đứng yên và dài dần như đang viết, mỗi câu một dòng (dòng thơ cũng viết như văn thường).
   Thiệp tự cuộn nên không cần chữ "Kéo xuống nha". */
.tung-cau > .noi,.tung-cau > .noi-dau{position:sticky;top:14vh;width:100%;display:flex;flex-direction:column;align-items:center}
.tung-cau .tho{font-style:normal;text-align:left;font-size:clamp(1.04rem,4.4vw,1.18rem);line-height:1.68;margin-top:0}
.tung-cau .buoc.da{display:block;text-wrap:pretty;animation:hienCau .9s ease both}
.tung-cau .buoc.da ~ .buoc.da,.tung-cau .doan:has(.da) + .tho .buoc.da{margin-top:.45em}
.buoc:not(.da){display:none}
@keyframes hienCau{from{opacity:0}}
.tung-cau .nhac{display:none}${CHU_THU === 'tay' ? `
/* thân thư viết tay: Charm nét thường, to hơn một chút vì chữ viết tay nhỏ con hơn phông sách */
.la-thu .doan,.la-thu .tho{font-family:var(--chu-tay);font-weight:400;font-style:normal;font-size:clamp(1.16rem,5vw,1.32rem);line-height:1.6}` : ''}
.dong-tho.len{transition-delay:calc(var(--goc,0s) + var(--i,0) * .3s)} /* thơ hiện từng dòng, xong cả khổ trong khoảng 2 giây */
.doan{font-size:clamp(1.04rem,4.4vw,1.18rem);line-height:1.68;text-wrap:pretty;word-break:keep-all} /* keep-all: cụm chữ Hán như 一三一四 không bị ngắt giữa dòng */
.cau-lon{font-style:italic;font-size:clamp(1.5rem,6.6vw,1.9rem);line-height:1.4;max-width:15em;text-wrap:balance;
  text-shadow:0 0 16px rgba(255,247,232,.95),0 0 4px rgba(255,247,232,.8);margin-top:10vh}
.loi-dan{font-style:italic;font-size:clamp(.88rem,4vw,1rem);color:#5A6478;margin-bottom:6px;text-wrap:balance}
.dong-chu{font-style:italic;font-size:clamp(1.3rem,5.6vw,1.65rem);line-height:1.45;max-width:17em;text-wrap:balance}
.dong-chu + .dong-chu{margin-top:.55em}
.luc,.goi,.dong-chu,.nhac{text-shadow:0 0 14px rgba(255,247,232,.9),0 0 3px rgba(255,247,232,.7)}
.nhac{margin-top:40px;font-family:var(--chu);font-size:.85rem;letter-spacing:.08em;display:flex;flex-direction:column;align-items:center;gap:6px}
.nhac svg{width:22px;height:22px;animation:nhun 1.8s ease-in-out infinite}
@keyframes nhun{0%,100%{transform:translateY(0)}50%{transform:translateY(7px)}}

/* chữ chạy lên khi khúc của nó vào giữa màn hình */
.len{opacity:0;transform:translateY(34px);transition:opacity .9s ease,transform 1.1s cubic-bezier(.2,.7,.2,1);transition-delay:calc(var(--i,0) * .28s)}
.hien .len{opacity:1;transform:none}

/* màn cuối: tờ tranh có gió và lời chúc */
/* màn cuối vừa đúng một màn hình: khoảng trời phía trên để pháo hoa nổ, tờ tranh và hai nút bên dưới */
.khuc.khuc.cuoi{min-height:100vh;min-height:100svh;padding-top:17vh;padding-bottom:max(3vh, env(safe-area-inset-bottom, 0px));justify-content:flex-start}
.khuc.cuoi .noi{width:100%;display:flex;flex-direction:column;align-items:center}
.to-giay{margin:0;width:min(90%,340px);background:var(--giay);border-radius:3px;padding:10px 10px 22px;
  box-shadow:0 22px 44px -20px rgba(20,16,40,.7),0 2px 8px rgba(20,16,40,.25)}
.to-giay img{display:block;width:100%;height:auto;border-radius:1px}
.to-giay figcaption{padding:18px 8px 0;color:var(--chi)}
.loi-cuoi{font-family:var(--chu-tay);font-weight:700;font-size:clamp(1.12rem,6vw,1.85rem);line-height:1.25}
.ky{font-style:italic;font-size:1rem;color:#5A6478;margin-top:12px;text-align:right;padding-right:6px}
.to-giay.len{transform:translateY(60px) rotate(-2.5deg)}
.hien .to-giay.len{transform:rotate(-.6deg)}
.to-giay .len{transition-delay:calc(.5s + var(--i,0) * .35s)}

/* màn nhập mật mã */
.cong{position:fixed;inset:0;z-index:10;display:flex;align-items:center;justify-content:center;
  padding:max(20px, env(safe-area-inset-top, 0px)) 20px max(20px, env(safe-area-inset-bottom, 0px));
  background:linear-gradient(to bottom,${MAU_CONG[0]} 0%,${MAU_CONG[1]} 52%,${MAU_CONG[2]} 100%);transition:opacity .9s ease,visibility 0s linear .9s}
.cong.mo{opacity:0;visibility:hidden;pointer-events:none}
.o-khoa{width:min(100%,320px);display:flex;flex-direction:column;align-items:center;gap:18px;color:#FFF8EC;text-align:center}
.o-khoa h1{font-family:var(--chu-tay);font-weight:700;font-size:clamp(1.5rem,6.6vw,1.9rem);line-height:1.3;margin:0;text-wrap:balance}
.o-khoa .phu{order:2;opacity:.85}
.o-khoa .bao{order:3}
.o-khoa .phim{order:4}
.o-khoa .phu{font-family:var(--chu);font-size:.95rem;opacity:.9}
.cham{display:flex;gap:16px;margin:6px 0 2px}
.cham span{width:16px;height:16px;border-radius:50%;border:2px solid #FFF8EC;transition:background .15s,transform .15s}
.cham span.co{background:#FFF8EC;transform:scale(1.08)}
.cham.dung span{background:#FFD67A;border-color:#FFD67A}
.cham.sai{animation:lac-dau .42s ease}
@keyframes lac-dau{20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
.bao{min-height:1.4em;font-family:var(--chu);font-size:.9rem}
.phim{display:grid;grid-template-columns:repeat(3,68px);gap:14px;justify-content:center}
.phim button{width:68px;height:68px;border-radius:50%;border:1.5px solid rgba(255,248,236,.7);background:rgba(255,248,236,.12);color:#FFF8EC;
  font-family:var(--chu-de);font-size:1.6rem;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:background .12s,transform .12s}
.phim button:active{background:rgba(255,248,236,.38);transform:scale(.95)}
.phim button:focus-visible{outline:3px solid #FFD67A;outline-offset:3px}
.phim .xoa{font-family:var(--chu);font-size:1.15rem;border-color:transparent;background:none}
.phim .trong{visibility:hidden}
/* nút tắt bật nhạc: góc trên bên phải của cột thiệp */
.nut-nhac{position:fixed;z-index:5;top:calc(env(safe-area-inset-top, 0px) + 12px);right:max(12px, calc((100vw - var(--cot)) / 2 + 12px), env(safe-area-inset-right, 0px));
  width:42px;height:42px;border-radius:50%;display:grid;place-items:center;cursor:pointer;padding:0;
  border:1.5px solid rgba(255,248,236,.75);background:rgba(46,56,76,.32);color:#FFF8EC;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
  -webkit-tap-highlight-color:transparent;touch-action:manipulation}
.nut-nhac svg{width:20px;height:20px}
.nut-nhac .loa-tat, .nut-nhac[aria-pressed="true"] .loa-bat{display:none}
.nut-nhac[aria-pressed="true"] .loa-tat{display:block}
.nut-nhac:focus-visible{outline:3px solid #FFD67A;outline-offset:3px}
/* về trang danh sách mọi lá thư, góc trên bên trái, đối xứng nút nhạc */
.nut-ve{position:fixed;z-index:5;top:calc(env(safe-area-inset-top, 0px) + 12px);left:max(12px, calc((100vw - var(--cot)) / 2 + 12px), env(safe-area-inset-left, 0px));
  height:42px;padding:0 14px 0 10px;border-radius:21px;display:flex;align-items:center;gap:4px;font:600 .9rem/1 system-ui,sans-serif;text-decoration:none;
  border:1.5px solid rgba(255,248,236,.75);background:rgba(46,56,76,.32);color:#FFF8EC;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);-webkit-tap-highlight-color:transparent}
.nut-ve svg{width:18px;height:18px}
.nut-ve:focus-visible{outline:3px solid #FFD67A;outline-offset:3px}
/* loa chưa được phép chạy: nút nhấp nháy nhẹ mời bấm */
.nut-nhac.goi-y{animation:goi-y 1.4s ease-in-out infinite;background:rgba(255,214,122,.35);border-color:#FFD67A}
@keyframes goi-y{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}

${NEN === 'sai-gon' ? `/* đèn Sài Gòn: sáng dần theo độ tối của trời, vài bóng nhấp nháy */
.den{opacity:var(--sao)}
.den .nhay{animation:sao-nhay 1.6s ease-in-out var(--d,0s) infinite}
/* trời đêm: chữ nằm thẳng trên trời đổi sang màu sáng, quầng tối để đọc rõ */
.cau-lon,.nhac{color:#FFF8EC;text-shadow:0 0 18px rgba(20,18,50,.9),0 0 4px rgba(20,18,50,.8)}
@media (prefers-reduced-motion: reduce){.den .nhay{animation:none}}
` : ''}@media (prefers-reduced-motion: reduce){
  .len{transition:opacity .4s ease;transform:none}
  .to-giay.len,.hien .to-giay.len{transform:none}
  .may,.nhac svg,.cham.sai,.sao .nhay,.nut-nhac.goi-y{animation:none}
}
`;

const NHAC_JS = NHAC ? JSON.stringify(NHAC) : 'null';
const JS_PHAO_HOA = `  /* ----- pháo hoa ở màn cuối ----- */
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.getElementById('phao-hoa'), ctx = cv.getContext && cv.getContext('2d');
  var MAU_PHAO = ['#FFD67A', '#FF9FB4', '#9FD8EC', '#FFF4D6', '#C9B8F0', '#FFB36B'];
  var ten = [], hat = [], dangBan = false, dangVe = false, lanCuoi = 0, khoang = 0, dem = 0, cw = 0, ch = 0;
  function coGian(){
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = cv.clientWidth; ch = cv.clientHeight; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function chon(a){ return a[Math.floor(Math.random() * a.length)]; }
  function phong(){
    // tên lửa bay từ chân đồi lên, nổ ở khoảng trời phía trên
    var ben = Math.random() < 0.3, x = ben ? (Math.random() < 0.5 ? 0.06 + Math.random() * 0.08 : 0.86 + Math.random() * 0.08) : 0.14 + Math.random() * 0.72;
    ten.push({ x: cw * x, y: ch + 8, vx: (Math.random() - 0.5) * 0.5,
      vy: -(ch * 0.0122 + Math.random() * ch * 0.003), dinh: ch * (ben ? 0.16 + Math.random() * 0.2 : 0.04 + Math.random() * 0.1), mau: chon(MAU_PHAO) });
  }
  function no(t){
    var n = 48 + Math.floor(Math.random() * 26), mau2 = chon(MAU_PHAO), luc = 1.5 + Math.random() * 1.3;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2 + Math.random() * 0.12, v = luc * (0.55 + Math.random() * 0.75);
      hat.push({ x: t.x, y: t.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, song: 1, giam: 0.0105 + Math.random() * 0.009,
        mau: i % 3 ? t.mau : mau2, r: 1.2 + Math.random() * 1.2 });
    }
  }
  function khung(ts){
    if (!dangBan && !ten.length && !hat.length) { ctx.clearRect(0, 0, cw, ch); dangVe = false; return; }
    requestAnimationFrame(khung);
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.fillRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = 'lighter';
    if (dangBan && ts - lanCuoi > khoang) { phong(); lanCuoi = ts; khoang = dem++ < 6 ? 360 : 850 + Math.random() * 1000; }
    for (var i = ten.length - 1; i >= 0; i--) {
      var t = ten[i]; t.x += t.vx; t.y += t.vy; t.vy += ch * 0.00009;
      ctx.fillStyle = t.mau; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(t.x, t.y, 1.8, 0, 6.2832); ctx.fill();
      if (t.y <= t.dinh || t.vy >= -0.5) { no(t); ten.splice(i, 1); }
    }
    for (var j = hat.length - 1; j >= 0; j--) {
      var h = hat[j]; h.vx *= 0.986; h.vy = h.vy * 0.986 + 0.03; h.x += h.vx; h.y += h.vy; h.song -= h.giam;
      if (h.song <= 0) { hat.splice(j, 1); continue; }
      ctx.globalAlpha = Math.min(1, h.song * 1.3); ctx.fillStyle = h.mau;
      ctx.beginPath(); ctx.arc(h.x, h.y, h.r * (0.5 + h.song * 0.5), 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function phaoHoa(bat){
    if (giam || !ctx) return;
    if (bat && !dangBan) { dem = 0; khoang = 0; coGian(); }
    dangBan = bat;
    if (bat && !dangVe) { dangVe = true; requestAnimationFrame(khung); }
  }
  window.addEventListener('resize', function(){ if (dangVe) coGian(); });`;
/* Nền ánh sáng theo từng câu (chỉ dùng khi HIEU_UNG là 'theo-doan'). Mỗi cảnh là một bộ thông số cho shader:
   a, b, c: ba màu (c là màu vầng sáng); fx, fy: chỗ vầng sáng (0..1, fy tính từ dưới lên; bỏ trống fy thì đặt vào khoảng trời trống cạnh tờ thư);
   bo: đốm sáng nhoè (bokeh), au: cực quang, ra: mưa, sn: tuyết, gl: vầng sáng, ri: đốm bay lên, sp: lấp lánh, rp: sóng lan,
   sw: xoáy, pu: nhịp tim, fl: chao lượn, gs: cỡ vầng sáng; m: hình phát sáng của câu (tên trong HINH bên dưới). Đổi câu thì mọi thông số trôi dần sang cảnh mới. */
const CANH = {
  choang:      { m: 'ngoc', a: '#FFF1C9', b: '#FFD27A', c: '#FFFFFF', bo: 0.35, gl: 0.3 },
  nhip:        { m: 'tim-dap', a: '#FF9AB0', b: '#FFC4D2', c: '#FF6F91', bo: 0.3, ri: 0.3, gl: 0.9, pu: 1 },
  hut:         { m: 'gan', a: '#FFD9A8', b: '#FF9AB0', c: '#FFC48A', bo: 0.5, ri: 0.5, gl: 0.6 },
  hoi:         { m: 'nghi', a: '#C9D8FF', b: '#FFFFFF', c: '#9FCBFF', bo: 0.15, au: 0.3 },
  den:         { m: 'hai-ban', a: '#FFD27A', b: '#FFB36B', c: '#FFF1C9', bo: 0.75, gl: 0.25, ri: 0.05 },
  chieu:       { m: 'chieu', a: '#FF9AB0', b: '#FFC4D2', c: '#FF7FA0', bo: 0.3, ri: 0.3, gl: 0.5 },
  tim:         { m: 'tim', a: '#FF9AB0', b: '#FFC4D2', c: '#FF7FA0', bo: 0.55, ri: 0.6, gl: 0.5 },
  anh:         { m: 'anh', a: '#9FCBFF', b: '#C9D8FF', c: '#9FCBFF', gl: 0.8, bo: 0.2, fx: 0.28 },
  em:          { m: 'em', a: '#FF9AB0', b: '#FFC4D2', c: '#FFB0C4', gl: 0.8, bo: 0.2, fx: 0.72 },
  gap:         { m: 'gap', a: '#FFD27A', b: '#FF9AB0', c: '#FFE6B0', gl: 1, bo: 0.45, ri: 0.3, rp: 0.5 },
  'xuan-xanh': { m: 'hoa', a: '#A8E6B8', b: '#FFC4D2', c: '#E8FFD8', bo: 0.55, ri: 0.25, au: 0.4, fl: 0.6 },
  chuong:      { m: 'chuong', a: '#FFE6B0', b: '#FFD27A', c: '#FFF6DE', rp: 1, gl: 0.5 },
  'hoa-no':    { m: 'hoa', a: '#FFC4D2', b: '#FFFFFF', c: '#FF9AB0', bo: 0.7, ri: 0.2, gl: 0.4, fl: 0.5 },
  'sau-mua':   { m: 'la', a: '#A8E6B8', b: '#9FCBFF', c: '#E8FFF0', ra: 0.35, au: 0.6, bo: 0.2 },
  dich:        { m: 'lu-khach', a: '#FFD27A', b: '#FFF1C9', c: '#FFE08A', gl: 0.9, bo: 0.25 },
  buom:        { m: 'buom', a: '#FFB0C4', b: '#9FCBFF', c: '#FFE08A', bo: 0.7, fl: 1, ri: 0.25 },
  'huyen-bi':  { m: 'bua', a: '#C9B8F0', b: '#9FCBFF', c: '#FFB0F0', au: 0.9, bo: 0.3 },
  yen:         { m: 'trang', a: '#C9D8FF', b: '#FFE6C9', c: '#FFFFFF', bo: 0.12, gl: 0.25, au: 0.2 },
  giot:        { m: 'giot', a: '#9FCBFF', b: '#C9E6FF', c: '#E0F0FF', rp: 0.8, bo: 0.15, ri: 0.25, gl: 0.3 },
  mua:         { a: '#9FB4D8', b: '#C9D8FF', c: '#9FB4D8', ra: 1, bo: 0.15, au: 0.2 },
  che:         { m: 'o', a: '#9FB4D8', b: '#FFD9A8', c: '#FFC48A', ra: 0.8, gl: 1, bo: 0.2 },
  'den-troi':  { m: 'den-troi', a: '#FFB36B', b: '#FFD27A', c: '#FF9A6B', bo: 0.6, ri: 0.9, gl: 0.3 },
  'lap-lanh':  { a: '#FFE08A', b: '#FFFFFF', c: '#FFE08A', bo: 0.3, gl: 0.3 },
  'binh-minh': { m: 'mat-troi', a: '#FFC48A', b: '#FFE6B0', c: '#FFB36B', gl: 1, au: 0.5, bo: 0.25, ri: 0.1, fy: -0.12, gs: 0.55 },
  noel:        { m: 'gap', a: '#FFE6B0', b: '#FF9AB0', c: '#FFD27A', sn: 0.7, bo: 0.3, gl: 0.6 },
  tuyet:       { a: '#FFFFFF', b: '#E6F0FF', c: '#FFFFFF', sn: 1, bo: 0.2 },
  gio:         { m: 'la', a: '#A8E6B8', b: '#FFF1C9', c: '#FFFFFF', au: 0.8, fl: 1, bo: 0.3 },
  'sao-bang':  { a: '#FFFFFF', b: '#C9D8FF', c: '#FFE08A', au: 0.2 },
};
// mỗi cảnh thành một dãy số cho shader: 9 số màu, fx, fy (-9 là tự đặt), rồi 12 thông số theo thứ tự dưới
const THONG_SO = ['bo', 'au', 'ra', 'sn', 'gl', 'ri', 'sp', 'rp', 'sw', 'pu', 'fl', 'gs'];
const rgb = (h) => [1, 3, 5].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
const CANH_SO = Object.fromEntries(Object.entries(CANH).map(([ten, c]) =>
  [ten, [...rgb(c.a), ...rgb(c.b), ...rgb(c.c), c.fx ?? 0.5, c.fy ?? -9, ...THONG_SO.map((k) => c[k] || 0)]]));
// hình phát sáng, số thứ tự khớp với nhánh trong shader
const HINH = ['', 'tim', 'hoa', 'buom', 'lu-khach', 'giot', 'o', 'den-troi', 'chuong', 'mat-troi', 'la', 'bua', 'trang', 'anh', 'em', 'gap', 'gan',
  'ngoc', 'tim-dap', 'nghi', 'hai-ban', 'chieu'];
const CANH_M = Object.fromEntries(Object.entries(CANH).map(([ten, c]) => {
  if (c.m && !HINH.includes(c.m)) throw new Error(`Cảnh "${ten}": không có hình "${c.m}".`);
  return [ten, HINH.indexOf(c.m || '')];
}));
const SHADER = [
  'precision highp float;',
  'uniform vec2 uR; uniform vec3 uA, uB, uC; uniform vec2 uF; uniform vec4 uP1, uP2, uP3, uPh, uM; uniform float uI;',
  'float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
  'float no(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);',
  '  return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }',
  'float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * no(p); p = p * 2.03 + vec2(1.7, 9.2); a *= .5; } return v; }',
  "float dot2(vec2 v){ return dot(v, v); }",
  "float sSeg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h); }",
  "float sEl(vec2 p, vec2 r){ return (length(p / r) - 1.) * min(r.x, r.y); }",
  "float sTim(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) return sqrt(dot2(p - vec2(.25, .75))) - .35355; return sqrt(min(dot2(p - vec2(0., 1.)), dot2(p - .5 * max(p.x + p.y, 0.)))) * sign(p.x - p.y); }",
  "vec2 xq(vec2 p, float a){ float s = sin(a), c = cos(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }",
  // người: p tính từ chân, H chiều cao, ph nhịp bước, nu 1 là em (tóc dài, váy)
  "float sNguoi(vec2 p, float H, float ph, float nu){",
  "  float d = length(p - vec2(0., .87 * H)) - .1 * H;",
  "  d = min(d, sSeg(p, vec2(0., .74 * H), vec2(0., .42 * H)) - .07 * H);",
  "  float b = .1 * H * sin(ph);",
  "  d = min(d, sSeg(p, vec2(0., .42 * H), vec2(b, 0.)) - .042 * H);",
  "  d = min(d, sSeg(p, vec2(0., .42 * H), vec2(-b, 0.)) - .042 * H);",
  "  d = min(d, sSeg(p, vec2(0., .68 * H), vec2(.13 * H + b * .3, .44 * H)) - .033 * H);",
  "  d = min(d, sSeg(p, vec2(0., .68 * H), vec2(-.13 * H - b * .3, .44 * H)) - .033 * H);",
  "  if (nu > .5) {",
  "    d = min(d, sEl(p - vec2(0., .82 * H), vec2(.12 * H, .16 * H)));",
  "    float w = .05 * H + max(0., .62 * H - p.y) * .5;",
  "    d = min(d, max(abs(p.x) - w, abs(p.y - .43 * H) - .19 * H));",
  "  }",
  "  return d;",
  "}",
  // hình phát sáng: lõi đặc mềm và quầng sáng quanh viền
  "vec3 sang(float d, vec3 k){ return k * (smoothstep(.003, -.003, d) * .8 + exp(-max(d, 0.) * 40.) * .45); }",
  'void main(){',
  '  vec2 q = gl_FragCoord.xy / uR; float as = uR.x / uR.y;',
  '  vec2 uv = vec2(q.x * as, q.y), f = vec2(uF.x * as, uF.y);',
  '  float t = uPh.w, df = length(uv - f); vec3 c = vec3(0.);',
  // xoáy quanh vầng sáng: gần thì quay nhiều, xa thì ít
  '  float xg = uPh.y * .6 / (1. + df * 3.); vec2 dd = uv - f;',
  '  vec2 sv = f + vec2(cos(xg) * dd.x - sin(xg) * dd.y, sin(xg) * dd.x + cos(xg) * dd.y);',
  // cực quang: dải sáng mềm trôi chậm ở nửa trên
  '  if (uP1.y > .01) {',
  '    float n = fbm(vec2(uv.x * 1.6 + t * .04 + uPh.z * .05, uv.y * 2.4 - t * .02));',
  '    float m = fbm(vec2(uv.x * .9 - t * .03, uv.y * 1.2 + n));',
  '    c += mix(uA, uB, n) * smoothstep(.42, .78, m) * smoothstep(.05, .55, q.y) * uP1.y * .8;',
  '  }',
  // đốm sáng nhoè: ba lớp xa gần, trôi lên và chao nhẹ
  '  if (uP1.x > .01) {',
  '    for (int L = 0; L < 3; L++) {',
  '      float fl = float(L), sc = 4. + fl * 3.;',
  '      vec2 p = sv * sc; p.y -= uPh.x * (.35 + .25 * fl); p.x += sin(uPh.z * 1.3 + floor(p.y) * 1.7 + fl) * .35 * uP3.z;',
  '      vec2 id = floor(p), g = fract(p) - .5; float h = h1(id + fl * 17.);',
  '      if (h > uP1.x) continue;',
  '      vec2 o = (vec2(h1(id + 3.1), h1(id + 7.7)) - .5) * .3;',
  '      float r = .12 + .16 * h1(id + 11.), d = length(g - o);',
  '      float a = smoothstep(r, r * .72, d) * (.55 + .45 * smoothstep(0., r, d));',
  '      a *= (.45 + .55 * h1(id + 5.)) * (.65 + .35 * sin(t * (.6 + h) + h * 40.));',
  '      vec3 k = mix(uA, uB, h1(id + 9.)); k = mix(k, uC, step(.78, h1(id + 13.)));',
  '      c += k * a * (.7 - .15 * fl);',
  '    }',
  '  }',
  // lấp lánh: sao bốn tia chớp chậm
  '  if (uP2.z > .01) {',
  '    vec2 p = sv * 18., id = floor(p), g = fract(p) - .5; float h = h1(id + 31.);',
  '    if (h < uP2.z * .45) {',
  '      vec2 o = (vec2(h1(id + 1.), h1(id + 2.)) - .5) * .6, d = abs(g - o); float l = length(g - o);',
  '      float ray = (smoothstep(.05, 0., d.x) + smoothstep(.05, 0., d.y)) * smoothstep(.4, 0., l);',
  '      float tw = pow(.5 + .5 * sin(t * (1.2 + h * 2.) + h * 50.), 5.);',
  '      c += mix(vec3(1.), uC, .35) * (.012 / (l + .012) + ray * .3) * tw * smoothstep(.5, 0., l);',
  '    }',
  '  }',
  // tuyết: hai lớp bông rơi, đong đưa
  '  if (uP1.w > .01) {',
  '    for (int L = 0; L < 2; L++) {',
  '      float fl = float(L), sc = 9. + fl * 7.;',
  '      vec2 p = uv * sc; p.y += t * (.5 + .35 * fl); p.x += sin(t * .6 + p.y * .5 + fl * 3.) * .3;',
  '      vec2 id = floor(p), g = fract(p) - .5; float h = h1(id + fl * 5. + 50.);',
  '      if (h > uP1.w * .75) continue;',
  '      vec2 o = (vec2(h1(id + 4.), h1(id + 8.)) - .5) * .6; float r = .07 + .06 * h1(id + 6.);',
  '      c += vec3(1.) * smoothstep(r, r * .3, length(g - o)) * (.55 - .15 * fl);',
  '    }',
  '  }',
  // mưa: vệt mảnh xiên, vầng sáng che mưa quanh nó
  '  if (uP1.z > .01) {',
  '    vec2 p = vec2((uv.x + uv.y * .12) * 70., uv.y); float h = h1(vec2(floor(p.x), 3.));',
  '    float s = fract(p.y * 3. + t * (3.5 + 2. * h) + h * 9.);',
  '    float m = step(h, .55) * smoothstep(.12, 0., abs(fract(p.x) - .5)) * smoothstep(0., .04, s) * smoothstep(.2, .04, s);',
  '    m *= 1. - uP2.x * smoothstep(.32, .12, df);',
  '    c += vec3(.78, .85, 1.) * m * .4 * uP1.z;',
  '  }',
  // vầng sáng, đập theo nhịp tim khi có pu
  '  if (uP2.x > .01) {',
  '    float beat = pow(abs(sin(t * 2.6)), 10.), sz = (.16 + uP3.w) * (1. + .18 * uP3.y * beat);',
  '    c += uC * exp(-df * df / (sz * sz)) * uP2.x * (.9 + .4 * uP3.y * beat);',
  '  }',
  // sóng lan từ vầng sáng (chuông ngân, giọt nước)
  '  if (uP2.w > .01) {',
  '    for (int k = 0; k < 3; k++) { float ph = fract(t * .3 + float(k) / 3.);',
  '      c += uA * (1. - ph) * smoothstep(.02, 0., abs(df - ph * .55)) * .5 * uP2.w; }',
  '  }',
  // hình phát sáng của câu: id, đã hiện bao lâu, độ hiện, cỡ
  "  float mi = uM.x, mt = uM.y, s = uM.w; vec3 mc = vec3(0.); vec2 p = uv - f;",
  "  if (mi > .5 && uM.z > .01) {",
  // tim: đập theo nhịp khi cảnh có pu
  "    if (mi < 1.5) {",
  "      float k = s * 1.1 * (1. + .12 * pow(abs(sin(t * 2.6)), 10.) * uP3.y);",
  "      vec2 hp = (p - vec2(0., -.45 * k + sin(t * .8) * .01)) / k;",
  "      mc += sang(sTim(hp) * k, mix(uC, vec3(1.), .25));",
  // hoa: một bông lớn nở rồi hai bông nhỏ nở theo
  "    } else if (mi < 2.5) {",
  "      for (int i = 0; i < 3; i++) { float fi = float(i);",
  "        vec2 o = i == 0 ? vec2(0.) : vec2((fi * 2. - 3.) * .6 * s, -.35 * s);",
  "        float sz = s * (i == 0 ? .9 : .5), b = smoothstep(fi * .7, fi * .7 + 2.5, mt);",
  "        vec2 q = p - o; float th = atan(q.y, q.x) + t * .15 + fi;",
  "        mc += sang(length(q) - sz * (.18 + .3 * pow(abs(cos(th * 2.5)), .7)) * b, mix(uA, uB, .35 + .3 * sin(fi * 2.)));",
  "        mc += sang(length(q) - sz * .07 * b, vec3(1., .85, .5));",
  "      }",
  // bướm: ba con vỗ cánh bay lượn quanh khoảng trời trống
  "    } else if (mi < 3.5) {",
  "      for (int i = 0; i < 3; i++) { float fi = float(i), sz = s * (.6 - fi * .1);",
  "        vec2 c0 = vec2(as * .5 + sin(t * .45 + fi * 2.1) * as * .3, f.y + cos(t * .6 + fi * 1.7) * s * 1.1 + (fi - 1.) * s * .6);",
  "        vec2 q = xq(uv - c0, sin(t * .9 + fi) * .3); float fl = .2 + .8 * abs(sin(t * 7. + fi * 1.3));",
  "        vec2 w = vec2(abs(q.x) / fl, q.y);",
  "        float d = min(sEl(w - vec2(.3, .16) * sz, vec2(.28, .24) * sz), sEl(w - vec2(.22, -.15) * sz, vec2(.17, .15) * sz)) * fl;",
  "        d = min(d, sSeg(q, vec2(0., -.22) * sz, vec2(0., .25) * sz) - .025 * sz);",
  "        mc += sang(d, i == 0 ? uA : (i == 1 ? uB : uC));",
  "      }",
  // lữ khách: cầm đèn đi đường quanh co, tới nơi thì ngôi sao bừng sáng
  "    } else if (mi < 4.5) {",
  "      float tw = mod(mt, 11.), pr = smoothstep(0., 7., tw), H = s * .9, y0 = f.y - s * .6;",
  "      float x0 = .1 * as, x1 = .74 * as, x = mix(x0, x1, pr), y = y0 + sin(pr * 12.) * s * .08;",
  "      mc += sang(sNguoi(uv - vec2(x, y), H, tw < 7. ? tw * 7. : .5, 0.), vec3(1., .95, .85));",
  "      mc += vec3(1., .8, .45) * exp(-dot2(uv - vec2(x + .16 * H, y + .42 * H)) / .0004) * .9;",
  "      for (int k = 1; k < 9; k++) { float pk = pr - float(k) * .05;",
  "        if (pk > 0.) mc += vec3(1., .85, .6) * exp(-dot2(uv - vec2(mix(x0, x1, pk), y0 + sin(pk * 12.) * s * .08)) / .00002) * .35 * (1. - float(k) / 9.); }",
  "      vec2 st = vec2(.86 * as, y0 + s * 1.3), dv = abs(uv - st); float den = smoothstep(.9, 1., pr), ds = length(uv - st);",
  "      mc += uC * (exp(-ds * ds / (.0006 + .003 * den)) * (.5 + den) + (smoothstep(.004, 0., dv.x) + smoothstep(.004, 0., dv.y)) * exp(-ds * 16.) * (.3 + den));",
  // giọt nước mắt: rơi xuống mặt biển, sóng lan, chìm xuống thành vầng sáng có bọt sáng bầu bạn
  "    } else if (mi < 5.5) {",
  "      float tw = mod(mt, 7.), ys = max(.05, f.y - s * .8);",
  "      float wy = ys + sin(uv.x * 30. + t * 1.4) * .003 + sin(uv.x * 11. - t) * .004;",
  "      mc += uA * (exp(-abs(uv.y - wy) * 160.) * .6 + smoothstep(wy, wy - .25, uv.y) * step(uv.y, wy) * .12);",
  "      if (tw < 1.6) {",
  "        vec2 q = uv - vec2(f.x, mix(ys + s * 1.3, ys, pow(tw / 1.6, 2.))); float r = s * .09;",
  "        mc += sang(min(length(q) - r, sSeg(q, vec2(0.), vec2(0., 2.2 * r)) - r * (1. - clamp(q.y / (2.2 * r), 0., 1.))), mix(uB, vec3(1.), .4));",
  "      } else {",
  "        float a = tw - 1.6; vec2 op = vec2(f.x, ys - a * .025);",
  "        for (int k = 0; k < 3; k++) { float rr = (a - float(k) * .35) * .09;",
  "          if (rr > 0.) mc += uB * smoothstep(.006, 0., abs(length((uv - vec2(f.x, ys)) * vec2(1., 4.)) - rr)) * exp(-a * .8) * .8; }",
  "        mc += mix(uB, vec3(1.), .5) * exp(-dot2(uv - op) / (.0005 + a * .0006)) * smoothstep(5.4, 2., a);",
  "        for (int k = 0; k < 6; k++) { float fk = float(k), hk = fract(sin(fk * 12.9 + 1.) * 43758.5);",
  "          vec2 bp = op + vec2((hk - .5) * .12 * a, -.02 + fract(a * .12 + hk) * .06);",
  "          mc += vec3(.85, .95, 1.) * exp(-dot2(uv - bp) / .00003) * .5 * smoothstep(5.4, 3., a) * smoothstep(.3, 1., a); }",
  "      }",
  // chiếc ô: hai người đứng dưới ô giữa trời mưa
  "    } else if (mi < 6.5) {",
  "      float R = s * .8; vec2 q = p - vec2(0., R * .3);",
  "      float d = max(sEl(q, vec2(R, R * .72)), -q.y);",
  "      for (int k = 0; k < 4; k++) d = max(d, -(length(q - vec2(-R * .75 + float(k) * R * .5, 0.)) - R * .25));",
  "      mc += sang(d, uC);",
  "      mc += sang(sSeg(q, vec2(0., .7 * R), vec2(0., -.95 * R)) - .018 * R, vec3(1., .9, .75));",
  "      mc += sang(sNguoi(q - vec2(-.22 * R, -R * 1.15), R * 1.05, .4, 0.), vec3(.9, .86, .8));",
  "      mc += sang(sNguoi(q - vec2(.22 * R, -R * 1.15), R * .95, .4, 1.), vec3(.9, .82, .82));",
  // đèn trời: từng cặp bay lên cạnh nhau
  "    } else if (mi < 7.5) {",
  "      for (int i = 0; i < 2; i++) { float fi = float(i), tw = mod(mt + fi * 5., 10.), vis = smoothstep(10., 7., tw) * smoothstep(0., 1., tw);",
  "        float y = f.y - s * 1.2 + tw * s * .32, x = f.x + (fi - .5) * s * 1.4 + sin(tw * .8 + fi) * .01;",
  "        for (int j = 0; j < 2; j++) { vec2 q = uv - vec2(x + (float(j) - .5) * s * .32, y + float(j) * s * .04);",
  "          vec2 b = abs(q) - vec2(.075, .1) * s;",
  "          mc += sang(length(max(b, 0.)) + min(max(b.x, b.y), 0.) - .03 * s, vec3(1., .62, .35)) * vis;",
  "          mc += vec3(1., .85, .5) * exp(-dot2(q + vec2(0., .05 * s)) / (s * s * .004)) * .8 * vis; }",
  "      }",
  // chuông: đung đưa quanh móc treo, quả lắc gõ
  "    } else if (mi < 8.5) {",
  "      float a = sin(t * 2.4) * .3; vec2 pv = vec2(0., .45 * s), q = xq(p - pv, -a) + pv;",
  "      float yy = clamp((.38 * s - q.y) / (.76 * s), 0., 1.);",
  "      float d = max(abs(q.x) - s * (.1 + .22 * yy * yy), abs(q.y) - .38 * s);",
  "      d = min(d, sEl(q - vec2(0., -.38 * s), vec2(.33 * s, .05 * s)));",
  "      d = min(d, abs(length(q - vec2(0., .43 * s)) - .05 * s) - .012 * s);",
  "      mc += sang(d, mix(uB, vec3(1.), .3));",
  "      mc += sang(length(q - vec2(sin(t * 2.4 + 1.) * .05 * s, -.47 * s)) - .05 * s, vec3(1., .9, .6));",
  // mặt trời: nhô lên chậm từ dưới, tia nắng xoay nhẹ
  "    } else if (mi < 9.5) {",
  "      vec2 sc = vec2(f.x, f.y + .05 + smoothstep(0., 6., mt) * .2); float ds = length(uv - sc), th = atan(uv.y - sc.y, uv.x - sc.x);",
  "      mc += sang(ds - .075, vec3(1., .82, .55));",
  "      mc += vec3(1., .7, .4) * (exp(-ds * 5.) * .35 + pow(.5 + .5 * cos(th * 12. + t * .2), 6.) * exp(-ds * 7.) * .25);",
  // lá bay theo gió
  "    } else if (mi < 10.5) {",
  "      for (int i = 0; i < 7; i++) { float fi = float(i), h = fract(sin(fi * 78.233) * 43758.5);",
  "        vec2 c0 = vec2(fract(t * (.05 + h * .03) + h) * (as + .3) - .15, f.y + (fract(h * 7.3) - .5) * s * 3. + sin(t * 1.3 + fi) * .02);",
  "        vec2 q = xq(uv - c0, t * (.8 + h) + fi); float r = s * (.22 + h * .1);",
  "        mc += sang(max(length(q - vec2(.55 * r, 0.)), length(q + vec2(.55 * r, 0.))) - .85 * r, mix(uA, uB, h));",
  "      }",
  // bùa yêu: vòng phép xoay với ngôi sao năm cánh và chấm sáng
  "    } else if (mi < 11.5) {",
  "      float r1 = s * .75, l = length(p);",
  "      mc += sang(min(abs(l - r1) - .003, abs(l - r1 * .82) - .002), uA);",
  "      for (int k = 0; k < 5; k++) { float a1 = t * .2 + float(k) * 1.2566, a2 = a1 + 2.5133;",
  "        mc += sang(sSeg(p, vec2(cos(a1), sin(a1)) * r1 * .82, vec2(cos(a2), sin(a2)) * r1 * .82) - .0015, uC) * .8; }",
  "      for (int k = 0; k < 12; k++) { float ak = -t * .3 + float(k) * .5236;",
  "        mc += uB * exp(-dot2(p - vec2(cos(ak), sin(ak)) * r1 * .91) / .00002) * .8; }",
  // trăng lưỡi liềm lặng lẽ
  "    } else if (mi < 12.5) {",
  "      vec2 q = p - vec2(0., sin(t * .5) * .008); float r = s * .45;",
  "      mc += sang(max(length(q) - r, -(length(q - vec2(.38, .18) * r) - r * .88)), vec3(1., .96, .82)) + vec3(1., .95, .8) * exp(-length(q) * 9.) * .15;",
  // hai người: anh bên trái, em bên phải; gặp: đi lại gần, trái tim hiện ra; gần: tiến lại gần nhau
  "    } else if (mi < 16.5) {",
  "      float H = s * 1.1, fy0 = f.y - H * .5;",
  "      if (mi < 13.5) mc += sang(sNguoi(uv - vec2(.28 * as, fy0), H, .4, 0.), vec3(.8, .9, 1.));",
  "      else if (mi < 14.5) mc += sang(sNguoi(uv - vec2(.72 * as, fy0), H * .93, .4, 1.), vec3(1., .85, .9));",
  "      else {",
  "        bool hen = mi < 15.5; float e = smoothstep(0., hen ? 3. : 4.5, mt), x0 = hen ? .44 : .38, ph = e < .999 ? mt * 6. : .4;",
  "        mc += sang(sNguoi(uv - vec2(mix(.24, x0, e) * as, fy0), H, ph, 0.), vec3(.85, .92, 1.));",
  "        mc += sang(sNguoi(uv - vec2(mix(.76, 1. - x0, e) * as, fy0), H * .93, ph + 1.5, 1.), vec3(1., .86, .92));",
  "        if (hen) { float k = s * .45 * smoothstep(3., 4., mt) * (1. + .1 * pow(abs(sin(t * 2.6)), 10.));",
  "          if (k > .001) mc += sang(sTim((uv - vec2(.5 * as, fy0 + H * 1.15)) / k) * k, uC); }",
  "      }",
  "    } else {",
  "      float H = s * 1.1, fy0 = f.y - H * .5, cx = .5 * as; vec3 kA = vec3(.85, .92, 1.);",
  // ngốc nghếch: anh lắc lư như choáng váng
  "      if (mi < 17.5) mc += sang(sNguoi(xq(uv - vec2(cx, fy0), sin(t * 1.6) * .09), H, .4, 0.), kA);",
  // tim đập rộn ràng: trái tim đập trong ngực anh
  "      else if (mi < 18.5) {",
  "        mc += sang(sNguoi(uv - vec2(cx, fy0), H, .4, 0.), kA) * .4;",
  "        float k = H * .26 * (1. + .35 * pow(abs(sin(t * 3.)), 8.));",
  "        mc += sang(sTim((uv - vec2(cx, fy0 + H * .46)) / k) * k, vec3(1., .2, .4)) * 1.6;",
  // tự hỏi: anh đứng, vài đốm suy nghĩ bay lên trên đầu
  "      } else if (mi < 19.5) {",
  "        mc += sang(sNguoi(uv - vec2(cx, fy0), H, .4, 0.), kA);",
  "        for (int k = 0; k < 3; k++) { float ph = fract(t * .35 + float(k) / 3.);",
  "          mc += vec3(1., .95, .85) * exp(-dot2(uv - vec2(cx + .05 * H + ph * .14 * H, fy0 + H * (1.05 + ph * .5))) / (H * H * .0015 * (.4 + ph))) * (1. - ph) * .9; }",
  // hai phiên bản: bên trái lạnh, gồng mình run nhẹ; bên phải ấm, thả lỏng đung đưa
  "      } else if (mi < 20.5) {",
  "        mc += sang(sNguoi(uv - vec2(cx - .2 * as + sin(t * 9.) * .002, fy0), H, .4, 0.), vec3(.6, .75, 1.));",
  "        mc += sang(sNguoi(xq(uv - vec2(cx + .2 * as, fy0), sin(t * 1.2) * .04), H, .4, 0.), vec3(1., .78, .6));",
  // chiều em: anh và em đứng cạnh nhau, trái tim giữa hai bàn tay
  "      } else {",
  "        mc += sang(sNguoi(uv - vec2(cx - .1 * as, fy0), H, .4, 0.), kA);",
  "        mc += sang(sNguoi(uv - vec2(cx + .1 * as, fy0), H * .93, .4, 1.), vec3(1., .86, .92));",
  "        float k = H * .16 * (1. + .1 * pow(abs(sin(t * 2.6)), 10.));",
  "        mc += sang(sTim((uv - vec2(cx, fy0 + H * .36 + sin(t * 1.2) * .004)) / k) * k, uC);",
  "      }",
  "    }",
  "  }",
  "  c += mc * uM.z;",
  '  c *= uI; c = c / (1. + c * .45);', // sáng mềm, không cháy trắng
  '  gl_FragColor = vec4(c, clamp(max(c.r, max(c.g, c.b)), 0., 1.));',
  '}',
].join(' ');
const JS_THEO_DOAN = `  /* ----- nền ánh sáng theo từng câu: đọc tới câu nào, cả bầu trời chuyển sang cảnh của câu đó -----
     Một shader WebGL vẽ ánh sáng mềm (đốm nhoè, cực quang, mưa, tuyết, vầng sáng) trên canvas nằm sau chữ.
     Máy không có WebGL thì chỉ còn bầu trời đổi màu. */
  var giam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.getElementById('phao-hoa');
  var gl = cv.getContext && (cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }) || cv.getContext('experimental-webgl'));
  var CANH = ${JSON.stringify(CANH_SO)}, CANH_M = ${JSON.stringify(CANH_M)};
  var hu = null, the = null, dangVe = false, truoc = 0, U = {};
  var mo = { id: 0, t: 0, op: 0, s: 0.12, s2: 0.12 }; // hình đang hiện: đổi câu thì hình cũ mờ đi rồi hình mới hiện lên
  var cur = new Array(24).fill(0), ph = [0, 0, 0, 0]; // ph: pha đốm bay lên, pha xoáy, pha chao, thời gian (giây)
  if (gl) {
    var vs = gl.createShader(gl.VERTEX_SHADER), fs = gl.createShader(gl.FRAGMENT_SHADER), pr = gl.createProgram();
    gl.shaderSource(vs, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'); gl.compileShader(vs);
    gl.shaderSource(fs, ${JSON.stringify(SHADER)}); gl.compileShader(fs);
    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(fs)); gl = null; }
  }
  if (gl) {
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // một tam giác phủ cả màn hình
    var vp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(vp); gl.vertexAttribPointer(vp, 2, gl.FLOAT, false, 0, 0);
    ['uR', 'uA', 'uB', 'uC', 'uF', 'uP1', 'uP2', 'uP3', 'uPh', 'uM', 'uI'].forEach(function(n){ U[n] = gl.getUniformLocation(pr, n); });
  }
  function coGian(){ // nửa độ phân giải: ánh sáng nhoè sẵn nên không cần nét, máy yếu vẫn mượt
    var s = Math.min(window.devicePixelRatio || 1, 2) * 0.5;
    cv.width = Math.round(cv.clientWidth * s); cv.height = Math.round(cv.clientHeight * s);
    gl.viewport(0, 0, cv.width, cv.height);
  }
  function datHu(ten){
    if (giam || !gl) return;
    hu = ten && CANH[ten] ? ten : null;
    if (hu && !dangVe) { coGian(); dangVe = true; truoc = 0; requestAnimationFrame(khung); }
  }
  function mucTieu(){
    if (!hu) { var t0 = cur.slice(); t0[23] = 0; return t0; }
    var tg = CANH[hu].slice(); tg.push(1);
    if (tg[10] === -9) { // vầng sáng vào khoảng trời trống lớn hơn, dưới hoặc trên tờ thư (tính từ dưới lên)
      var ih = window.innerHeight || 1;
      var cao = 0.4;
      if (!the) tg[10] = 0.35;
      else { var r = the.getBoundingClientRect(), du = ih - r.bottom, tr = r.top; if (du >= tr * 0.8) { tg[10] = 1 - (r.bottom + du * 0.5) / ih; cao = du / ih; } else { tg[10] = 1 - tr * 0.5 / ih; cao = tr / ih; } }
      mo.s2 = Math.max(0.08, Math.min(0.17, cao * 0.42)); // cỡ hình theo khoảng trời trống
    } else mo.s2 = 0.15;
    return tg;
  }
  function khung(ts){
    var dt = truoc ? Math.min(50, ts - truoc) : 16; truoc = ts;
    var tg = mucTieu(), k = 1 - Math.exp(-dt / 900); // trôi dần sang cảnh mới trong khoảng hai giây
    for (var i = 0; i < 24; i++) cur[i] += (tg[i] - cur[i]) * k;
    if (!hu && cur[23] < 0.004) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); dangVe = false; return; }
    var s = dt / 1000; ph[0] += cur[16] * s; ph[1] += cur[19] * s; ph[2] += (0.3 + cur[21]) * s; ph[3] += s;
    gl.uniform2f(U.uR, cv.width, cv.height);
    gl.uniform3f(U.uA, cur[0], cur[1], cur[2]); gl.uniform3f(U.uB, cur[3], cur[4], cur[5]); gl.uniform3f(U.uC, cur[6], cur[7], cur[8]);
    gl.uniform2f(U.uF, cur[9], cur[10]);
    gl.uniform4f(U.uP1, cur[11], cur[12], cur[13], cur[14]); gl.uniform4f(U.uP2, cur[15], cur[16], cur[17], cur[18]);
    gl.uniform4f(U.uP3, cur[19], cur[20], cur[21], cur[22]); gl.uniform4f(U.uPh, ph[0], ph[1], ph[2], ph[3]);
    var mm = hu ? CANH_M[hu] || 0 : 0;
    if (mo.id !== mm) { mo.op -= dt / 450; if (mo.op <= 0) { mo.op = 0; mo.id = mm; mo.t = 0; } } else mo.op = Math.min(1, mo.op + dt / 700);
    mo.t += s; mo.s += (mo.s2 - mo.s) * k;
    gl.uniform4f(U.uM, mo.id, mo.t, mo.op, mo.s);
    gl.uniform1f(U.uI, cur[23]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(khung);
  }
  // màn cuối do lớp quan sát từng đoạn lo; giữ tên này cho phần "xem lại từ đầu"
  function phaoHoa(bat){ if (!bat) apHu(); }
  window.addEventListener('resize', function(){ if (dangVe) coGian(); });
  var thay = [];
  function apHu(){
    if (document.body.classList.contains('khoa')) return;
    var s = thay.length ? thay[thay.length - 1] : null;
    the = s && s.querySelector('.la-thu,.to-giay,.cau-lon');
    datHu(s ? s.getAttribute('data-hu') : null);
  }
  /* ----- màn kéo từng câu: kéo tới đâu hiện câu tới đó, trời động theo câu vừa hiện ----- */
  var mTung = [].map.call(document.querySelectorAll('.tung-cau'), function(s){ return { s: s, b: [].slice.call(s.querySelectorAll('.buoc')), k: -2 }; });
  function capBuoc(){
    var ih = window.innerHeight, y = window.scrollY;
    mTung.forEach(function(m){
      var top = m.s.getBoundingClientRect().top + y, dau = top - ih * 0.45, cuoi = top + m.s.offsetHeight - ih * 1.1;
      var p = (y - dau) / Math.max(1, cuoi - dau), k = p < 0 ? -1 : Math.min(m.b.length - 1, Math.floor(p * m.b.length));
      if (k === m.k) return;
      m.k = k; m.s.setAttribute('data-k', Math.max(0, k));
      m.b.forEach(function(b, i){ b.classList.toggle('da', i <= k); });
      m.s.setAttribute('data-hu', k >= 0 ? m.b[k].getAttribute('data-hu') : '');
      apHu();
    });
  }
  var choBuoc = false;
  window.addEventListener('scroll', function(){ if (!choBuoc) { choBuoc = true; requestAnimationFrame(function(){ choBuoc = false; capBuoc(); }); } }, { passive: true });
  window.addEventListener('resize', capBuoc);
  capBuoc();
  /* ----- tự cuộn: thiệp tự đi từng câu, người xem chỉ việc đọc.
     Mỗi câu dừng theo độ dài chữ. Chạm hay kéo tay thì dừng 6 giây rồi chạy tiếp từ chỗ đang đứng. ----- */
  var DOC_CO_BAN = 2500, DOC_MOI_CHU = 65, DOC_IT_NHAT = 4500; // mili giây
  var henChay = null, dangCuon = false;
  function diemDung(){ // vị trí cuộn của từng câu theo thứ tự, cuối cùng là màn tờ tranh
    var ih = window.innerHeight, y = window.scrollY, ds = [];
    mTung.forEach(function(m){
      var top = m.s.getBoundingClientRect().top + y, dau = top - ih * 0.45, cuoi = top + m.s.offsetHeight - ih * 1.1;
      m.b.forEach(function(b, i){ ds.push({ y: Math.max(0, Math.round(dau + (i + 0.5) / m.b.length * (cuoi - dau))), chu: b.textContent.length }); });
    });
    ds.push({ y: goc.scrollHeight - ih, chu: 0 });
    return ds;
  }
  function cuonToi(dich, xong){
    var y0 = window.scrollY, d = dich - y0, lau = Math.min(2200, 700 + Math.abs(d) * 1.1), t0 = 0;
    dangCuon = true;
    requestAnimationFrame(function buocCuon(ts){
      if (!dangCuon) return;
      t0 = t0 || ts;
      var k = Math.min(1, (ts - t0) / lau); k = k < 0.5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2;
      window.scrollTo(0, y0 + d * k);
      if (k < 1) requestAnimationFrame(buocCuon); else { dangCuon = false; xong(); }
    });
  }
  function tuChay(){
    clearTimeout(henChay);
    if (document.body.classList.contains('khoa')) return;
    var ds = diemDung(), y = window.scrollY, i = 0;
    while (i < ds.length && ds[i].y <= y + 4) i++; // ds[i] là câu kế tiếp, ds[i - 1] là câu đang đọc
    if (i >= ds.length) return; // đã tới tờ tranh
    var dang = ds[Math.max(0, i - 1)];
    henChay = setTimeout(function(){ cuonToi(ds[i].y, tuChay); }, Math.max(DOC_IT_NHAT, DOC_CO_BAN + dang.chu * DOC_MOI_CHU));
  }
  function tayCham(){ dangCuon = false; clearTimeout(henChay); henChay = setTimeout(tuChay, 6000); }
  ['wheel', 'touchstart', 'mousedown'].forEach(function(su){ window.addEventListener(su, function(){ if (!document.body.classList.contains('khoa')) tayCham(); }, { passive: true }); });
  window.addEventListener('keydown', function(e){ if (/Arrow|Page|Home|End|^ $/.test(e.key) && !document.body.classList.contains('khoa')) tayCham(); });
  document.getElementById('doc-lai').addEventListener('click', function(){ dangCuon = false; clearTimeout(henChay); henChay = setTimeout(tuChay, 1500); });
  if ('IntersectionObserver' in window) {
    var ioHu = new IntersectionObserver(function(ds){
      ds.forEach(function(d){
        var i = thay.indexOf(d.target);
        if (d.isIntersecting && i < 0) thay.push(d.target);
        if (!d.isIntersecting && i >= 0) thay.splice(i, 1);
      });
      apHu();
    }, { rootMargin: '-48% 0px -48% 0px', threshold: 0 }); // dải mỏng giữa màn hình: mỗi lúc chỉ một màn
    [].forEach.call(document.querySelectorAll('section[data-hu]'), function(el){ ioHu.observe(el); }); // chỉ khối màn, không phải từng câu
  }`;
// tên hiệu ứng gõ sai thì báo ngay lúc dựng, không để trời đứng im
THU.forEach((man, i) => [].concat(man.hu || []).forEach((t) => {
  if (t && HIEU_UNG === 'theo-doan' && !CANH[t]) throw new Error(`Đoạn ${i + 1}: không có hiệu ứng "${t}".`);
}));
const JS = `
(function(){
  var MAU = ${JSON.stringify(MAU)};
  var MAT_MA = ${JSON.stringify(MAT_MA)};
  var MT = ${JSON.stringify(MAT_TROI)};
  var goc = document.documentElement;
  document.body.classList.add('khoa');${CO_BAN_NGAN ? '' : "\n  document.body.classList.add('doc-dai'); // thiệp chỉ có một bản thư"}

  /* ----- màn nhập mật mã ----- */
  var cong = document.getElementById('cong'), cham = document.getElementById('cham'), bao = document.getElementById('bao');
  var nhap = '', xong = false;
  function veCham(){ for (var i = 0; i < cham.children.length; i++) cham.children[i].className = i < nhap.length ? 'co' : ''; }
  function moCong(){
    xong = true; cham.classList.add('dung'); bao.textContent = '';
    setTimeout(function(){
      cong.classList.add('mo'); cong.setAttribute('aria-hidden', 'true'); document.body.classList.remove('khoa');
      document.getElementById('truyen').removeAttribute('inert');
      window.scrollTo(0, 0); doMoc(); capNhat();
      setTimeout(function(){ document.querySelector('.khuc').classList.add('hien'); }, 500);${HIEU_UNG === 'theo-doan' ? '\n      setTimeout(apHu, 700); setTimeout(tuChay, 900);' : ''}
    }, 420);
    batNhac();
  }
  function bam(k){
    if (xong) return;
    if (k === 'xoa') { nhap = nhap.slice(0, -1); veCham(); return; }
    if (nhap.length >= MAT_MA.length) return;
    nhap += k; bao.textContent = ''; veCham();
    if (nhap.length === MAT_MA.length) {
      if (nhap === MAT_MA) moCong();
      else {
        cham.classList.remove('sai'); void cham.offsetWidth; cham.classList.add('sai');
        bao.textContent = 'Chưa đúng rồi, thử lại nha.';
        setTimeout(function(){ nhap = ''; veCham(); }, 440);
      }
    }
  }
  document.getElementById('phim').addEventListener('click', function(e){
    moAm(); // trình duyệt chỉ cho phát tiếng sau khi người xem bấm, nên mở loa ngay lần bấm đầu
    var b = e.target.closest('button'); if (b) bam(b.getAttribute('data-k'));
  });
  document.addEventListener('keydown', function(e){
    if (xong) return;
    moAm();
    if (/^[0-9]$/.test(e.key)) bam(e.key); else if (e.key === 'Backspace') bam('xoa');
  });

  /* ----- trời đổi màu theo độ kéo ----- */
  var khuc = [].slice.call(document.querySelectorAll('.khuc'));
  var matTroi = document.getElementById('mat-troi'), sanKhau = document.getElementById('san-khau');
  var moc = [];
  function doMoc(){
    var ih = window.innerHeight, cao = goc.scrollHeight;
    moc = khuc.map(function(k){ return Math.min(k.offsetTop + k.offsetHeight / 2, cao - ih / 2); });
    moc[0] = ih / 2;
  }
  function hex(h){ return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function pha(a, b, k){ a = hex(a); b = hex(b); return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' + Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')'; }
  function capNhat(){
    cho = false;
    var giua = window.scrollY + window.innerHeight / 2, n = moc.length - 1, vt = n;
    if (giua <= moc[0]) vt = 0;
    else for (var i = 0; i < n; i++) if (giua < moc[i + 1]) { vt = i + (giua - moc[i]) / Math.max(1, moc[i + 1] - moc[i]); break; }
    var i0 = Math.min(Math.floor(vt), n - 1), k = vt - i0, A = MAU[i0], B = MAU[i0 + 1], s = goc.style;
    for (var j = 0; j < 3; j++) { s.setProperty('--t' + (j + 1), pha(A.t[j], B.t[j], k)); s.setProperty('--d' + (j + 1), pha(A.d[j], B.d[j], k)); }
    s.setProperty('--mt', pha(A.mt, B.mt, k)); s.setProperty('--may', pha(A.may, B.may, k));
    s.setProperty('--suong', (A.suong + (B.suong - A.suong) * k).toFixed(3));
    // mặt trời đi theo vòng cung trong file thiệp (MAT_TROI), tắt dần trước màn TAT
    var q = vt / n, w = sanKhau.clientWidth, h = sanKhau.clientHeight;
    var sn = Math.sin(Math.PI * (MT.goc[0] + (MT.goc[1] - MT.goc[0]) * q));
    var x = (MT.x[0] + (MT.x[1] - MT.x[0]) * q) * w, y = (0.70 - 0.64 * sn * sn) * h;
    matTroi.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    matTroi.style.opacity = Math.max(0, Math.min(1, (MT.tat == null ? n : MT.tat) - vt)).toFixed(3);
    s.setProperty('--sao', ((A.sao || 0) + ((B.sao || 0) - (A.sao || 0)) * k).toFixed(3));
  }
  var cho = false;
  function goi(){ if (!cho) { cho = true; requestAnimationFrame(capNhat); } }
  window.addEventListener('scroll', goi, { passive: true });
  window.addEventListener('resize', function(){ doMoc(); goi(); });
  window.addEventListener('load', function(){ doMoc(); goi(); });
  doMoc(); capNhat();

  /* ----- chữ chạy lên khi khúc vào vùng giữa màn hình, kéo ngược lên thì chạy lại ----- */
  /* ----- nhạc: bản "lá thư" lặp suốt lúc đọc, tới màn cuối chuyển sang "sinh nhật" -----
     Dùng Web Audio để chuyển bài mượt và chỉnh được âm lượng trên iPhone. */
  var NHAC = ${NHAC_JS};
  var imLang = null, am = null, loaChinh = null, loa = {}, bai = {}, nguon = {}, choPhat = false, tatTieng = false, oCuoi = false;
  var nutNhac = document.getElementById('nut-nhac');
  function thanhBuffer(s){ var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  function moAm(){
    if (am || !NHAC) return;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // iPhone gạt im lặng vẫn nghe
    try { am = new AC(); } catch (e) { am = null; return; }
    if (am.resume) am.resume();
    // iPhone: phát một mẫu rỗng ngay trong lúc bấm để mở khoá loa, và chạy một tiếng im lặng bằng thẻ audio
    // để máy chuyển sang chế độ phát nhạc (gạt im lặng vẫn nghe, kể cả trong khung xem của ứng dụng)
    try { var r = am.createBufferSource(); r.buffer = am.createBuffer(1, 1, 22050); r.connect(am.destination); r.start(0); } catch (e) {}
    try { imLang = new Audio('data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAGAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'); imLang.loop = true; imLang.setAttribute('playsinline', ''); var h = imLang.play(); if (h && h.catch) h.catch(function(){}); } catch (e) {}
    loaChinh = am.createGain(); loaChinh.gain.value = 0.85; loaChinh.connect(am.destination);
    ['thu', 'cuoi'].forEach(function(k){
      loa[k] = am.createGain(); loa[k].gain.value = 0; loa[k].connect(loaChinh);
      am.decodeAudioData(thanhBuffer(NHAC[k]), function(b){ bai[k] = b; if (k === 'thu' && choPhat) phatThu(); }, function(){});
    });
  }
  function chay(k){
    if (nguon[k]) { try { nguon[k].stop(); } catch (e) {} }
    var n = am.createBufferSource(); n.buffer = bai[k]; n.loop = true; n.connect(loa[k]); n.start(0); nguon[k] = n;
  }
  function chinh(k, muc, nhanh){ if (loa[k]) { var g = loa[k].gain; g.cancelScheduledValues(am.currentTime); g.setTargetAtTime(muc, am.currentTime, nhanh || 0.5); } }
  function phatThu(){ choPhat = false; if (!nguon.thu) chay('thu'); chinh('thu', oCuoi ? 0 : 1, 0.8); }
  function datNut(tat){
    tatTieng = tat;
    nutNhac.setAttribute('aria-pressed', tat ? 'true' : 'false');
    nutNhac.setAttribute('aria-label', tat ? 'Bật nhạc' : 'Tắt nhạc');
  }
  function batNhac(){
    if (!am) return;
    if (am.resume) am.resume();
    if (bai.thu) phatThu(); else choPhat = true;
    nutNhac.hidden = false;
    setTimeout(function(){ if (am.state !== 'running' && !tatTieng) { datNut(true); nutNhac.classList.add('goi-y'); } }, 1500);
  }
  function nhacCuoi(vao){
    oCuoi = vao;
    if (!am || !bai.thu) return;
    if (vao) {
      if (bai.cuoi) { chay('cuoi'); loa.cuoi.gain.value = 0; chinh('cuoi', 1, 0.35); }
      chinh('thu', 0, 0.35);
    } else {
      chinh('cuoi', 0, 0.4); chinh('thu', 1, 0.8);
    }
  }
  nutNhac.addEventListener('click', function(){
    if (!am) return;
    nutNhac.classList.remove('goi-y');
    datNut(!tatTieng);
    if (tatTieng) { am.suspend(); if (imLang) imLang.pause(); }
    else { am.resume(); if (imLang) { var h = imLang.play(); if (h && h.catch) h.catch(function(){}); } if (bai.thu && !nguon.thu) phatThu(); }
  });
  // lỡ trình duyệt chưa cho phát ở lần bấm mật mã thì lần chạm kế tiếp bất kỳ đâu sẽ mở lại loa
  document.addEventListener('click', function(e){
    if (am && xong && !tatTieng && am.state !== 'running' && e.target !== nutNhac && !nutNhac.contains(e.target)) am.resume();
  }, true);
  document.addEventListener('visibilitychange', function(){
    if (!am) return;
    if (document.hidden) am.suspend(); else if (!tatTieng && xong) am.resume();
  });

${HIEU_UNG === 'theo-doan' ? JS_THEO_DOAN : JS_PHAO_HOA}

  /* ----- hai nút cuối thiệp: xem lại từ đầu, hoặc đổi bản thư ----- */
  var truyen = document.getElementById('truyen');
  function lamLai(doiBan){
    truyen.classList.add('mo-di');
    setTimeout(function(){
      if (doiBan) document.body.classList.toggle('doc-dai');
      [].forEach.call(truyen.querySelectorAll('.hien'), function(el){ el.classList.remove('hien'); });
      phaoHoa(false); nhacCuoi(false);
      window.scrollTo(0, 0); doMoc(); capNhat();
      truyen.classList.remove('mo-di');
      setTimeout(function(){ khuc[0].classList.add('hien'); }, 350);
    }, 460);
  }
  ${CO_BAN_NGAN ? "document.getElementById('doi-ban').addEventListener('click', function(){ lamLai(true); });" : ''}
  document.getElementById('doc-lai').addEventListener('click', function(){ lamLai(false); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(ds){
      ds.forEach(function(d){
        if (document.body.classList.contains('khoa')) return;
        d.target.classList.toggle('hien', d.isIntersecting);
        if (d.target.parentNode.classList.contains('cuoi')) {
          phaoHoa(d.isIntersecting); nhacCuoi(d.isIntersecting);
          // đọc tới tờ tranh: trang danh sách bỏ mờ ảnh thiệp này
          if (d.isIntersecting) try { localStorage.setItem('da-doc-${TEN_THIEP}', '1'); } catch (e) {}
        }
      });
    }, { rootMargin: '-12% 0px -40% 0px', threshold: 0 });
    [].forEach.call(document.querySelectorAll('.noi'), function(el){ io.observe(el); });
  } else {
    [].forEach.call(document.querySelectorAll('.noi'), function(el){ el.classList.add('hien'); });
  }
})();
`;

const khucHtml = CAU_CHUYEN.map((k, n) => `
  ${moKhuc(k)}
    <div class="noi">
      ${CO_BAN_NGAN ? `<div class="ban-ngan">
        ${!k.tho && cau(k.doan).length === 1 && THU_NGAN[n + 1].join(' ') === k.doan ? `<p class="cau-lon len">${esc(k.doan)}</p>` : dongNgan(THU_NGAN[n + 1]) + khoTho(k.tho, THU_NGAN[n + 1].length * 0.28 + 0.3)}
      </div>` : ''}
      <div class="ban-dai">
        ${tungCau(k) ? `<div class="la-thu len">${doanBuoc(k)}${khoBuoc(k)}</div>`
          : !k.tho && cau(k.doan).length === 1 ? `<p class="cau-lon len">${esc(k.doan)}</p>` : `<div class="la-thu len">${doanThu(k.doan)}${khoTho(k.tho, 0.4)}</div>`}
      </div>
    </div>
  </section>`).join('\n');

const phim = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join('')
  + '<button type="button" class="trong" tabindex="-1" aria-hidden="true" disabled></button>'
  + '<button type="button" data-k="0">0</button>'
  + '<button type="button" class="xoa" data-k="xoa" aria-label="Xoá số vừa nhập">Xoá</button>';

const CANVAS = '<canvas class="phao-hoa" id="phao-hoa" aria-hidden="true"></canvas>';
const THAN = `<!-- ============================================================
     THIỆP KÉO. File này do tools/dung-thiep.js dựng ra.
     Muốn đổi lời hay mật mã thì sửa tools/thiep/${TEN_THIEP}.js rồi chạy lại:
     node tools/dung-thiep.js ${TEN_THIEP}
     ============================================================ -->

<a class="nut-ve" href="../"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Tất cả thư</a>

<button type="button" class="nut-nhac" id="nut-nhac" aria-label="Tắt nhạc" aria-pressed="false" hidden>
  <svg class="loa-bat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>
  <svg class="loa-tat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>
</button>

<div class="cong" id="cong">
  <div class="o-khoa">
    <h1>${KHOA.tieuDe.map(esc).join('<br>')}</h1>
    <p class="phu">${esc(KHOA.phu)}</p>
    <div class="cham" id="cham" aria-hidden="true">${'<span></span>'.repeat(MAT_MA.length)}</div>
    <p class="bao" id="bao" role="status" aria-live="polite"></p>
    <div class="phim" id="phim">${phim}</div>
  </div>
</div>

<div class="san-khau" id="san-khau" aria-hidden="true">
  <div class="mat-troi" id="mat-troi"></div>
  ${veSao()}
  <div class="may a"></div><div class="may b"></div><div class="may c"></div>
  ${HIEU_UNG === 'theo-doan' ? CANVAS : ''}
  ${NEN === 'sai-gon' ? veSaiGon() : NEN === 'troi' ? '' : veDoi()}
</div>

<main class="truyen" id="truyen" inert>
  ${moKhuc(THU[0])}
    <div class="noi-dau">
      ${CO_BAN_NGAN ? `<div class="ban-ngan">
        <p class="goi len" style="--i:0">${esc(MO_DAU.goi)}</p>
        ${dongNgan(THU_NGAN[0]).replace(/--i:(\d+)/g, (m, x) => `--i:${+x + 1}`)}
      </div>` : ''}
      <div class="ban-dai">
        <div class="la-thu len">
          <p class="goi">${esc(MO_DAU.goi)}</p>
          ${tungCau(THU[0]) ? doanBuoc(THU[0]) : doanThu(MO_DAU.doan)}
        </div>
      </div>
      <p class="nhac len" style="--i:${cau(MO_DAU.doan).length + 2}">${esc(MO_DAU.nhac)}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15M5.5 12.5 12 19l6.5-6.5"/></svg>
      </p>
    </div>
  </section>
${khucHtml}

  ${moKhuc(THU[THU.length - 1], 'khuc cuoi')}
    <div class="noi">
      <figure class="to-giay len">
        <img src="data:image/gif;base64,${gifB64}" width="540" height="768" alt="${esc(MO_TA_GIF)}">
        <figcaption>
          <p class="loi-dan len" style="--i:0">${esc(LOI_DAN)}</p>
          ${dongChu(LOI_CUOI, 'loi-cuoi', 1)}
          <p class="ky len" style="--i:${LOI_CUOI.length + 1}">${esc(KY_TEN)}</p>
        </figcaption>
      </figure>
      <div class="lua-chon len" style="--i:10">
        ${CO_BAN_NGAN ? `<button type="button" class="nut nut-chinh" id="doi-ban"><span class="ban-ngan">${esc(NUT.dai)}</span><span class="ban-dai">${esc(NUT.ngan)}</span></button>` : ''}
        <button type="button" class="nut${CO_BAN_NGAN ? '' : ' nut-chinh'}" id="doc-lai">${esc(NUT.lai)}</button>
      </div>
    </div>
  </section>
</main>

${HIEU_UNG === 'theo-doan' ? '' : CANVAS}
<script>${JS}</script>
<!-- PHÔNG CHỮ NHÚNG: đừng sửa -->
<style>${FONT}</style>`;


const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="${MAU_CONG[0]}">
<title>${esc(TIEU_DE_TAB)}</title>
<style>${CSS}</style>
</head>
<body class="khoa">
${THAN}
</body>
</html>
`;
const out = path.join(root, TEN_THIEP, 'index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`Đã dựng xong: ${TEN_THIEP}/index.html (${(html.length / 1048576).toFixed(1)} MB)`);

/* ---------- bản xem thử trên Artifact (không có thẻ html, head, body) ----------
   Chạy: node tools/dung-thiep.js tên-thiệp đường-dẫn-file-ra.html */
const out2 = process.argv[3];
if (out2) {
  fs.writeFileSync(out2, `<title>${esc(TIEU_DE_TAB)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>${CSS}</style>
${THAN}
`);
  console.log('Đã dựng bản xem thử: ' + out2);
}
