'use strict';
/* ============================================================
   TRANG TRÍ MÀN NHẬP MẬT MÃ, mỗi thiệp một kiểu
   Cùng nét vẽ với tờ tranh của thiệp: nét mực, tô phẳng, nét hơi rung, hạt giấy.
   tools/dung-thiep.js gọi cong(kieu) lúc dựng; kieu lấy từ hằng CONG trong tools/thiep/<tên thiệp>.js.

     'sinh-nhat'  dây cờ đuôi nheo, bóng bay, đồi thông Đà Lạt lúc hoàng hôn, cẩm tú cầu và dã quỳ.
                  Bốn chấm mật mã là bốn cây nến: nhập một số thì một nến bật lửa.
     'giang-sinh' dây đèn nhấp nháy, trăng non, tuyết rơi, Nhà thờ Đức Bà, cây thông Noel, chậu trạng nguyên.
                  Bốn chấm mật mã là bốn quả châu: nhập một số thì một quả sáng màu.

   Trang trí nằm trong cột giữa (rộng như thân thiệp), dải trên và dải dưới, bàn phím nằm giữa.
   ============================================================ */
const { INK, blob, f, cayThongNoel, trangNguyen, dayDen, datHatGiong } = require('./ve-phac-thao');

// nét rung + hạt giấy cho hình vẽ cỡ nhỏ (khung 400 đơn vị, gần một điểm ảnh một đơn vị)
const DEFS = `<defs>
  <filter id="cg-ve" x="-4%" y="-8%" width="108%" height="116%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="r"/>
    <feTurbulence type="fractalNoise" baseFrequency="1" numOctaves="2" seed="3" result="h"/>
    <feColorMatrix in="h" values="0 0 0 0 .24  0 0 0 0 .27  0 0 0 0 .38  0 0 0 .18 0" result="h2"/>
    <feComposite in="h2" in2="r" operator="in" result="h3"/>
    <feMerge><feMergeNode in="r"/><feMergeNode in="h3"/></feMerge>
  </filter>
  <filter id="mem" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.2"/></filter>
</defs>`;
const ve = (inner) => `<g filter="url(#cg-ve)">${inner}</g>`;
const tren = (vb, inner, lop = '') => `<svg class="cg-tren ${lop}" viewBox="${vb}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${DEFS}${ve(inner)}</svg>`;
const duoi = (vb, inner) => `<svg class="cg-duoi" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ve(inner)}</svg>`;

/* ---------- SINH NHẬT ---------- */
function coDuoiNheo() {
  // hai dây cờ võng xuống, mỗi lá cờ lay nhẹ quanh chỗ buộc
  const MAU = ['#F6B8C8', '#A9C4EE', '#FFD98A', '#C9BDEB', '#A8D8C0'];
  let s = '', k = 0;
  for (const [x0, y0, x1, y1, vong] of [[-20, 6, 210, 10, 44], [190, 10, 420, 4, 40]]) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + vong;
    s += `<path d="M${x0},${y0} Q${cx},${cy} ${x1},${y1}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".8"/>`;
    for (let i = 1; i < 10; i++) {
      const t = i / 10, x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      const m = MAU[k++ % MAU.length];
      s += `<g class="cg-lac" style="transform-origin:${f(x)}px ${f(y)}px;--d:${f(-i * 0.37)}s"><path class="n" fill="${m}" d="M${f(x - 8)},${f(y)} L${f(x + 8)},${f(y)} L${f(x)},${f(y + 20)}Z"/>`
        + `<path d="M${f(x - 4)},${f(y + 3)} L${f(x + 1)},${f(y + 3)}" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>`;
    }
  }
  return s;
}
function bongBay(mau, bong) {
  // một quả bóng bay: thân tròn hơi thuôn, nút buộc, dây xoắn nhẹ
  return `<path d="M30,82 C24,96 36,104 28,118 C22,128 32,136 28,148" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".75"/>`
    + `<path class="n" fill="${mau}" d="M30,2 C48,2 58,18 58,36 C58,58 42,76 30,78 C18,76 2,58 2,36 C2,18 12,2 30,2Z"/>`
    + `<path fill="${bong}" opacity=".6" d="M46,14 C56,26 56,46 46,62 C40,70 34,74 30,76 C42,62 50,40 46,14Z"/>`
    + `<ellipse cx="18" cy="22" rx="6" ry="10" transform="rotate(25 18 22)" fill="#FFFFFF" opacity=".7"/>`
    + `<path class="n nh" fill="${mau}" d="M26,78 L34,78 L36,85 L24,85Z"/>`;
}
function doiDaLat() {
  datHatGiong(1311);
  let s = '';
  // mặt trời lặn sau dãy núi, có quầng
  s += `<circle cx="132" cy="70" r="46" fill="#FFE6A0" opacity=".25"/><circle cx="132" cy="70" r="30" fill="#FFE6A0" opacity=".35"/><circle cx="132" cy="70" r="19" fill="#FFD27A"/>`;
  // núi LangBiang hai đỉnh phía xa
  const nui = (x) => 92 - 34 * Math.exp(-(((x - 250) / 34) ** 2)) - 28 * Math.exp(-(((x - 300) / 30) ** 2)) - 10 * Math.exp(-(((x - 90) / 90) ** 2)) + 2 * Math.sin(x / 13);
  let d = 'M-10,170';
  for (let x = -10; x <= 410; x += 6) d += `L${x},${f(nui(x))}`;
  s += `<path class="n nh" fill="#8F7FB0" d="${d}L410,170Z"/>`;
  // đồi thông giữa
  const doi = (x) => 118 + 8 * Math.sin(x / 40 + 1) + 5 * Math.sin(x / 17);
  d = 'M-10,170';
  for (let x = -10; x <= 410; x += 6) d += `L${x},${f(doi(x))}`;
  s += `<path class="n nh" fill="#5E5480" d="${d}L410,170Z"/>`;
  let thong = '';
  for (let x = -6; x < 410; x += 7 + (x * 7 % 5)) {
    const y = doi(x) + 2, h = 12 + ((x * 13) % 9), w = h * 0.3;
    thong += `M${f(x - w)},${f(y)}L${f(x - w * 0.45)},${f(y - h * 0.45)}L${f(x - w * 0.7)},${f(y - h * 0.45)}L${f(x)},${f(y - h)}L${f(x + w * 0.7)},${f(y - h * 0.45)}L${f(x + w * 0.45)},${f(y - h * 0.45)}L${f(x + w)},${f(y)}Z`;
  }
  s += `<path d="${thong}" fill="#463E6C"/>`;
  // đồng cỏ gần
  s += `<path class="n" fill="#3C4F47" d="M-10,170 L-10,146 C60,136 120,150 200,142 C280,134 340,148 410,140 L410,170Z"/>`;
  // cẩm tú cầu hai bên, dã quỳ bên phải
  const tuCau = (cx, cy, r, pal) => {
    let t = `<path class="n" fill="${pal[0]}" d="${blob(cx, cy, r, r * 0.85, 10, 0.1)}"/>`;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, dd = Math.sqrt((i + 0.5) / 9) * r * 0.75;
      t += `<circle cx="${f(cx + Math.cos(a) * dd)}" cy="${f(cy + Math.sin(a) * dd * 0.85)}" r="${f(r * 0.17)}" fill="${pal[1 + i % 2]}" stroke="${INK}" stroke-width=".5" stroke-opacity=".5"/>`;
    }
    return t;
  };
  const laXanh = (x, y, rot) => `<path class="n nh" fill="#5E7F5A" transform="translate(${x},${y}) rotate(${rot})" d="M0,0 C6,-7 16,-6 20,0 C16,6 6,7 0,0Z"/>`;
  s += laXanh(14, 156, -30) + laXanh(42, 160, 200) + tuCau(22, 150, 15, ['#A9C4EE', '#C2D5F5', '#8FB0E4']) + tuCau(46, 156, 11, ['#C9BDEB', '#DAD0F3', '#B3A3E0']);
  s += laXanh(352, 160, -20) + laXanh(388, 158, 210) + tuCau(372, 152, 14, ['#F3C6D6', '#F9DCE6', '#EBAFC5']);
  for (const [x, y, k] of [[326, 146, 1], [340, 138, 0.8], [312, 152, 0.75]]) {
    let dq = `<path d="M${x},${y} L${x - 1},170" stroke="${INK}" stroke-width="2.4"/><path d="M${x},${y} L${x - 1},170" stroke="#6E8A4A" stroke-width="1.2"/>`;
    for (let i = 0; i < 11; i++) dq += `<ellipse class="n nh" cx="${x}" cy="${f(y - 5 * k)}" rx="${f(1.8 * k)}" ry="${f(4.4 * k)}" transform="rotate(${f(i * 32.7)} ${x} ${y})" fill="#F7B531"/>`;
    s += dq + `<circle class="n nh" cx="${x}" cy="${y}" r="${f(3 * k)}" fill="#A85A1C"/>`;
  }
  return s;
}
function nenSinhNhat(i) {
  // một cây nến sinh nhật sọc chéo; lửa chỉ hiện khi chấm có lớp co
  const MAU = [['#F6B8C8', '#FFFFFF'], ['#A9C4EE', '#FFFFFF'], ['#FFD98A', '#FFFFFF'], ['#C9BDEB', '#FFFFFF']][i % 4];
  let soc = '';
  for (let y = 22; y < 62; y += 9) soc += `M5,${y + 4} L17,${y - 2}`;
  return `<svg viewBox="0 0 22 64" aria-hidden="true">${ve(
    `<g class="cg-lua"><ellipse cx="11" cy="9" rx="9" ry="11" fill="#FFE08A" opacity=".35"/>`
    + `<path class="n nh" fill="#FFC64A" d="M11,0 C15,6 17,10 16,13 C15,17 13,19 11,19 C9,19 7,17 6,13 C5,10 7,6 11,0Z"/><path d="M11,8 C13,11 13,14 11,16 C9,14 9,11 11,8Z" fill="#FFF6DE"/></g>`
    + `<path d="M11,19 L11,24" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<rect class="n" x="5" y="23" width="12" height="40" rx="2" fill="${MAU[0]}"/><path d="${soc}" stroke="${MAU[1]}" stroke-width="2.6" opacity=".8"/>`
    + `<rect x="5" y="23" width="12" height="40" rx="2" fill="none" stroke="${INK}" stroke-width="1.3" vector-effect="non-scaling-stroke"/>`)}</svg>`;
}

/* ---------- GIÁNG SINH ---------- */
function dayDenTren() {
  // trăng non góc trái, vài sao, hai dây đèn nhiều màu võng ngang (vẽ ở cỡ tranh rồi thu nhỏ)
  let s = `<circle cx="42" cy="34" r="22" fill="#FFF3C4" opacity=".12"/><path d="M52,20 A15,15 0 1,0 52,48 A11.5,11.5 0 1,1 52,20Z" fill="#FFF0C0"/>`;
  for (const [x, y, r] of [[96, 18, 1.2], [150, 40, 1], [250, 22, 1.4], [330, 46, 1], [372, 16, 1.2], [20, 70, 1]]) s += `<circle class="cg-chop" style="--d:${f(-x / 90)}s" cx="${x}" cy="${y}" r="${r}" fill="#FFF6DE"/>`;
  s += `<g transform="scale(.44)">${dayDen(-30, 70, 470, 96, 44, 26, 0) + dayDen(430, 96, 940, 64, 40, 26, 2)}</g>`;
  return s;
}
function nhaThoXa() {
  // Nhà thờ Đức Bà thu nhỏ phía xa: hai tháp gạch mái nhọn, cửa sổ sáng đèn
  const thap = (x0, x1) => {
    const cx = (x0 + x1) / 2;
    return `<path class="n nh" fill="#A94B38" d="M${x0},150 V70 H${x1} V150Z"/>`
      + `<path class="n nh" fill="#F2E3C6" d="M${x0 - 1},70 V56 H${x1 + 1} V70Z"/>`
      + `<path class="n nh" fill="#5C6A86" d="M${x0 - 2},57 L${cx},18 L${x1 + 2},57Z"/>`
      + `<path d="M${cx},18 V8 M${cx - 3},12 H${cx + 3}" stroke="${INK}" stroke-width="1.4" fill="none"/>`
      + `<path class="n nh" fill="#FFD98A" d="M${cx - 3},104 V92 Q${cx},86 ${cx + 3},92 V104Z M${cx - 3},132 V120 Q${cx},114 ${cx + 3},120 V132Z"/>`;
  };
  return `<path class="n nh" fill="#A94B38" d="M178,150 V96 L200,84 L222,96 V150Z"/><circle class="n nh" cx="200" cy="108" r="7" fill="#FFCF7A"/>`
    + `<path class="n nh" fill="#FFC86A" d="M194,150 V132 Q194,124 200,122 Q206,124 206,132 V150Z"/>`
    + thap(158, 180) + thap(220, 242);
}
function canhNoel() {
  datHatGiong(2412);
  let s = `<ellipse cx="200" cy="150" rx="120" ry="40" fill="#FFB65C" opacity=".14"/>`;
  s += nhaThoXa();
  // mặt đất phủ tuyết
  s += `<path class="n" fill="#E8E4F0" d="M-10,170 L-10,150 C50,142 110,154 200,148 C290,142 350,154 410,146 L410,170Z"/>`;
  s += `<path d="M30,158 q20,-4 40,0 M240,160 q24,-4 48,0 M330,156 q16,-3 32,0" fill="none" stroke="#B9B2CC" stroke-width="1.4" stroke-linecap="round"/>`;
  // cây thông Noel bên trái và chậu trạng nguyên bên phải (hàm vẽ của tranh, thu nhỏ)
  s += `<g transform="translate(78,158) scale(.27) translate(-118,-1010)">${cayThongNoel(118, 1010, 470)}</g>`;
  s += `<g transform="translate(330,146) scale(.3) translate(-70,-1196)">${trangNguyen(70, 1196, 1.1)}</g>`;
  // hai hộp quà dưới gốc thông
  for (const [x, w, h, mau, no] of [[100, 20, 16, '#D9483A', '#F2C14E'], [122, 16, 12, '#4A78C2', '#FFFFFF']]) {
    s += `<rect class="n nh" x="${x}" y="${158 - h}" width="${w}" height="${h}" fill="${mau}"/>`
      + `<path d="M${x + w / 2},${158 - h} V158 M${x},${158 - h / 2} H${x + w}" stroke="${no}" stroke-width="2.4"/>`
      + `<path class="n nh" fill="${no}" d="M${x + w / 2},${158 - h} c-6,-6 -9,-1 0,0 c6,-6 9,-1 0,0Z"/>`;
  }
  return s;
}
function tuyet() {
  // tuyết rơi phủ cả màn: chấm trắng như tuyết giả trong tranh
  let s = '';
  for (let i = 0; i < 36; i++) {
    const x = (i * 37.3) % 100, r = 1.6 + (i * 7 % 5) * 0.5, t = 7 + (i * 3 % 6);
    s += `<i style="left:${f(x)}%;width:${f(r * 2)}px;height:${f(r * 2)}px;--t:${t}s;--d:${f(-(i * 1.7) % t)}s;--dx:${f(((i * 11) % 30) - 15)}px"></i>`;
  }
  return `<div class="cg-tuyet" aria-hidden="true">${s}</div>`;
}
function chau(i) {
  // một quả châu treo: lúc chưa nhập là vỏ thuỷ tinh trong, nhập rồi thì sáng màu
  const MAU = ['#D9483A', '#F2C14E', '#4A78C2', '#3E8A5E'][i % 4];
  return `<svg viewBox="0 0 30 52" aria-hidden="true">${ve(
    `<path d="M15,0 V14" stroke="#E8E4F0" stroke-width="1.2" opacity=".8"/>`
    + `<circle class="cg-quang" cx="15" cy="34" r="15" fill="${MAU}" opacity=".3"/>`
    + `<path class="n nh" fill="#C9B88A" d="M11,14 H19 V19 H11Z"/><path d="M15,14 q-3,-4 0,-6 q3,2 0,6" fill="none" stroke="#C9B88A" stroke-width="1.2"/>`
    + `<circle class="cg-vo" cx="15" cy="33" r="13" fill="#FFFFFF" fill-opacity=".14" stroke="#FFF8EC" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`
    + `<g class="cg-mau"><circle class="n" cx="15" cy="33" r="13" fill="${MAU}"/><path d="M3,30 Q15,36 27,30" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".55"/>`
    + `<ellipse cx="10" cy="27" rx="3.4" ry="5" transform="rotate(30 10 27)" fill="#FFFFFF" opacity=".75"/></g>`)}</svg>`;
}

/* ---------- css chung và riêng ---------- */
const CSS_CHUNG = `
.cong .cg{position:absolute;top:0;bottom:0;left:50%;width:var(--cot);transform:translateX(-50%);pointer-events:none;overflow:hidden}
.cg-tren,.cg-duoi{position:absolute;left:50%;width:min(100%,440px);transform:translateX(-50%);display:block}
.cg-tren{top:0;height:min(calc(min(var(--cot), 440px) * .275),18vh)}
.cong{--cg-duoi:min(calc(min(var(--cot), 440px) * .425),30vh,240px)}
.cg-duoi{bottom:0;height:var(--cg-duoi)}
.cong .n{stroke:${INK};stroke-width:1.4px;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}
.cong .nh{stroke-width:1px}
.cong .nm{fill:none;stroke:${INK};stroke-width:.8px;vector-effect:non-scaling-stroke;opacity:.7}
/* bàn phím đẩy lên cho dải trang trí dưới có chỗ; màn thấp thì phím nhỏ lại và dải dưới thấp xuống */
.cong{padding-bottom:max(20px, env(safe-area-inset-bottom, 0px), calc(var(--cg-duoi) * .75))}
@media (max-height:860px){
  .cong{--cg-duoi:min(calc(min(var(--cot), 440px) * .425), max(80px, 100vh - 585px))}
  .o-khoa{gap:12px}
  .phim{grid-template-columns:repeat(3,60px);gap:10px 14px}
  .phim button{width:60px;height:60px}
}
.o-khoa{position:relative;z-index:1}
.cham span{border:none;border-radius:0;width:auto;height:auto;background:none}
.cham span.co,.cham.dung span{background:none;border:none}
.cham svg{display:block;overflow:visible}
@keyframes cg-lac{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes cg-bong{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-10px) rotate(3deg)}}
@keyframes cg-chop{0%,100%{opacity:1}50%{opacity:.25}}
.cg-lac{animation:cg-lac 3.2s ease-in-out var(--d,0s) infinite}
.cg-chop,.cong .nhap{animation:cg-chop 2s ease-in-out var(--d,0s) infinite}
.cong .lac{animation:cg-lac 4s ease-in-out var(--d,0s) infinite;--a:2deg}
`;
const CSS = {
  'sinh-nhat': `
/* bàn phím: viên kẹo tròn màu pastel, viền mực như nét tranh, số viết tay */
.phim button:not(.xoa){position:relative;background:var(--keo,#F6B8C8);border:1.6px solid ${INK};color:${INK};font-family:var(--chu-tay);font-weight:700;font-size:1.75rem;
  box-shadow:inset -5px -6px 0 rgba(59,69,96,.13),0 3px 0 rgba(59,69,96,.35)}
.phim button:not(.xoa)::after{content:'';position:absolute;left:20%;top:16%;width:18%;height:11%;border-radius:50%;background:#FFFFFF;opacity:.75;transform:rotate(-35deg)}
.phim button:nth-child(5n+2){--keo:#A9C4EE}.phim button:nth-child(5n+3){--keo:#FFD98A}.phim button:nth-child(5n+4){--keo:#C9BDEB}.phim button:nth-child(5n+5){--keo:#A8D8C0}
.phim button:not(.xoa):active{background:var(--keo,#F6B8C8);transform:translateY(2px) scale(.95);box-shadow:inset -3px -4px 0 rgba(59,69,96,.13),0 1px 0 rgba(59,69,96,.35)}
.phim .xoa{font-family:var(--chu-tay);font-weight:700;font-size:1.25rem}
.cg-bong{position:absolute;width:clamp(36px,10vw,52px);top:44vh;animation:cg-bong 5s ease-in-out var(--d,0s) infinite}
/* bóng bay đứng hai bên bàn phím, không che lời trên màn khoá */
.cg-bong.a{left:4%}.cg-bong.b{left:13%;width:clamp(28px,8vw,40px);top:56vh;--d:-2s}.cg-bong.c{right:5%;top:48vh;--d:-1s}
.cg-bong svg{display:block;width:100%;height:auto;overflow:visible}
.cham{gap:20px;align-items:flex-end}
.cham svg{width:20px;height:58px}
.cg-lua{opacity:0;transform:scale(.3);transform-origin:11px 19px;transform-box:view-box;transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.3,1.4)}
.cham span.co .cg-lua,.cham.dung .cg-lua{opacity:1;transform:scale(1);animation:cg-lap 1.3s ease-in-out infinite}
.cham.dung .cg-lua ellipse{opacity:.7}
@keyframes cg-lap{0%,100%{transform:scale(1) rotate(-3deg)}50%{transform:scale(1.08,.94) rotate(3deg)}}
@media (prefers-reduced-motion: reduce){ .cg-lac,.cg-bong,.cg-chop,.cong .nhap,.cong .lac,.cham .cg-lua{animation:none!important} }
`,
  'giang-sinh': `
/* bàn phím: nút viền vàng như quả châu thuỷ tinh, đỉnh phủ một lớp tuyết, số viết tay màu kem */
.phim button:not(.xoa){position:relative;background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.24),rgba(255,255,255,.07) 58%,rgba(20,26,70,.2));
  border:2px solid #E9C46A;color:#FFF3D6;font-family:var(--chu-tay);font-weight:700;font-size:1.75rem;
  box-shadow:0 0 0 3px rgba(233,196,106,.16),0 0 16px rgba(255,214,122,.2)}
.phim button:not(.xoa)::before{content:'';position:absolute;top:-6px;left:var(--tl,16%);width:var(--tw,64%);height:15px;background:#FFFFFF;border:1.3px solid ${INK};
  border-radius:12px 12px 9px 9px / 10px 10px 7px 7px;box-shadow:inset 0 -3px 0 #DCE4F2}
.phim button:not(.xoa)::after{content:'';position:absolute;top:6px;left:calc(var(--tl,16%) + var(--tw,64%) * .3);width:6px;height:8px;border-radius:0 0 4px 4px;background:#FFFFFF;border:1.3px solid ${INK};border-top:none}
.phim button:nth-child(3n+2){--tl:22%;--tw:58%}.phim button:nth-child(3n){--tl:12%;--tw:70%}
.phim button:not(.xoa):active{background:rgba(255,214,122,.32);transform:scale(.95)}
.phim .xoa{font-family:var(--chu-tay);font-weight:700;font-size:1.25rem;color:#FFF3D6}
.cg-tuyet{position:absolute;inset:0;overflow:hidden}
.cg-tuyet i{position:absolute;top:-8px;border-radius:50%;background:#FFFFFF;opacity:.85;animation:cg-roi var(--t,8s) linear var(--d,0s) infinite}
@keyframes cg-roi{from{transform:translate(0,0)}to{transform:translate(var(--dx,0px),105vh)}}
.cham{gap:14px;align-items:flex-start}
.cham svg{width:28px;height:48px}
.cham span:nth-child(odd) svg{margin-top:6px}
.cg-mau,.cg-quang{opacity:0;transition:opacity .25s}
.cg-mau{transform:scale(.6);transform-origin:15px 33px;transform-box:view-box;transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.3,1.4)}
.cham span.co .cg-mau,.cham.dung .cg-mau{opacity:1;transform:scale(1)}
.cham span.co .cg-quang{opacity:.3}
.cham.dung .cg-quang{opacity:.6;animation:cg-chop 1.6s ease-in-out infinite}
.cham span svg{transform-origin:50% 0;animation:cg-lac 3s ease-in-out var(--d,0s) infinite}
@media (prefers-reduced-motion: reduce){ .cg-lac,.cg-chop,.cong .nhap,.cong .lac,.cg-tuyet i,.cham span svg,.cham.dung .cg-quang{animation:none!important} .cg-tuyet{display:none} }
`,
};

function cong(kieu) {
  if (!kieu) return { nen: '', cham: () => '', css: '' };
  if (!CSS[kieu]) throw new Error(`Không có kiểu màn khoá "${kieu}". Các kiểu đang có: ${Object.keys(CSS).join(', ')}`);
  let nen;
  if (kieu === 'sinh-nhat') {
    const bong = (lop, mau, sang) => `<div class="cg-bong ${lop}"><svg viewBox="0 0 60 150" aria-hidden="true">${ve(bongBay(mau, sang))}</svg></div>`;
    nen = tren('0 0 400 110', coDuoiNheo()) + bong('a', '#F6B8C8', '#E89AAE') + bong('b', '#FFD98A', '#F2C14E') + bong('c', '#A9C4EE', '#8FB0E4')
      + duoi('0 0 400 170', doiDaLat());
  } else {
    nen = tuyet() + tren('0 0 400 110', dayDenTren()) + duoi('0 0 400 170', canhNoel());
  }
  return {
    nen: `<div class="cg" aria-hidden="true">${nen}</div>`,
    cham: (i) => (kieu === 'sinh-nhat' ? nenSinhNhat(i) : chau(i)).replace('<svg ', `<svg style="--d:${f(-i * 0.7)}s" `),
    css: CSS_CHUNG + CSS[kieu],
  };
}

module.exports = { cong };
