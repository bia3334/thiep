#!/usr/bin/env node
'use strict';
/* ============================================================
   DỰNG THIỆP KÉO "MỘT NGÀY Ở ĐÀ LẠT"
   Chạy:  node tools/dung-thiep.js
   Kết quả: thiep.html, một file duy nhất, mở offline được.

   Thiệp gồm: màn nhập mật mã, rồi một câu chuyện kéo dọc. Mỗi lần kéo xuống,
   một khoảnh khắc chạy lên, trời đổi dần từ rạng đông sang hoàng hôn, cuối cùng
   là tờ tranh có gió (GIF cảnh La Mozza) kèm lời chúc.

   MUỐN SỬA LỜI: chỉ cần sửa khối "NỘI DUNG" ngay bên dưới rồi chạy lại.
   Chỗ nào còn nằm trong [ngoặc vuông] là chữ giữ chỗ, chưa phải lời thật.
   ============================================================ */
const fs = require('fs');
const path = require('path');

/* ---------- NỘI DUNG ---------- */
const MAT_MA = '1314';
const TIEU_DE_TAB = 'Thiệp gửi Thư';
// Màn khoá: câu của owner, giữ nguyên từng chữ, chỉ ngắt dòng cho vừa màn hình. Bốn ô mật mã nằm ngay dưới.
const KHOA = { tieuDe: ['Hôm nay là 1 ngày đẹp trời', 'anh rất thích em', 'thấy thế nào'], phu: 'Nhập bốn số để mở thiệp' };
// LÁ THƯ: nguyên văn của owner (bản gửi ngày 03/12), mỗi phần tử là một màn. Không sửa chữ nào.
// Màn có thơ viết dạng { doan, tho }: đoạn văn trước, các dòng thơ hiện ngay bên dưới, giữ nguyên xuống dòng.
// Đoạn đầu nằm ở màn mở đầu, đoạn cuối gắn vào tờ tranh, các đoạn giữa mỗi đoạn một màn kéo.
// Trong một đoạn, từng câu hiện ra lần lượt.
const THU = [
  'Đôi lúc anh tự hỏi, kỉ niệm rốt cuộc là gì, mà mỗi lần nhắc đến, lòng người vừa thấy hạnh phúc lại vừa thấy đau. Anh nghĩ cả hai ta đều từng có những kỉ niệm đẹp, và cũng đều từng mang những vết thương từ những người đã cũ.',
  'Có một ngày anh vẫn nhớ rất rõ: 21/10. Hôm ấy em kể anh nghe câu chuyện của em, và anh nhìn thấy nỗi buồn trong mắt em. Trong lòng anh chợt dâng lên một cảm giác rất lạ. Cũng chính hôm ấy, anh trải lòng với em về câu chuyện của riêng mình. Sau cuộc trò chuyện đó, anh nhận ra mình muốn được nắm tay em, dắt em ra khỏi những kỉ niệm buồn kia.',
  'Em có tin vào duyên số không? Anh thì tin. Với anh, tình yêu là một loại duyên: vô tình gặp gỡ, rồi thích, rồi yêu. Anh chưa từng dự định trước điều gì, vậy mà vẫn rung động trước em nhanh đến thế. Những chuyện xảy ra sau ngày hôm ấy giống như những chất xúc tác, cứ từng chút một đưa anh lại gần em hơn.',
  'Anh nhớ có lần em nói, chồng tương lai của em phải là một người giỏi giang. Vậy thì hôm nay, anh xin phép được nộp đơn ứng tuyển vào vị trí ấy. Hồ sơ có thể chưa hoàn hảo, nhưng ứng viên thì vô cùng thật lòng.',
  'Anh cũng nhớ chuyện người ta không bói ra được khi nào em gặp chồng. Em biết vì sao không? Vì chúng mình đã gặp nhau từ rất lâu rồi. Thầy bói chỉ mải xem những chuyện chưa xảy ra, mà quên mất phải nhìn lại những chuyện đã xảy ra.',
  { doan: 'Em từng hỏi anh, vì sao anh yêu em. Người ta thường nói, yêu ai thì cũng phải có lý do. Còn anh, thú thật là anh cũng không biết nữa. Ngay cả Xuân Quỳnh cũng từng băn khoăn y như vậy trong bài "Sóng":',
    tho: ['Sóng bắt đầu từ gió', 'Gió bắt đầu từ đâu?', 'Em cũng không biết nữa', 'Khi nào ta yêu nhau'] },
  'Đến nhà thơ còn chẳng trả lời được, thì anh đành chịu thôi. Có những người rất thích ăn chuối, nhưng lại chẳng thích kem chuối, bánh chuối hay bất cứ món gì làm từ chuối. Họ chỉ thích đúng trái chuối, nguyên vẹn như nó vốn là. Anh nghĩ tình yêu cũng vậy. Anh yêu em vì em là em, chẳng vì điều gì khác.',
  'Anh có thể nghĩ ra hàng trăm lí do để dừng cảm xúc ấy lại, nhưng tất cả đều trở nên vô nghĩa mỗi khi anh nhìn thấy em. Người ta nói, yêu là phải nói, nhớ là phải tìm. Anh không biết mình đã rung động và yêu em từ lúc nào, nhưng có một điều anh dám chắc: anh yêu em, rất nhiều.',
  'Anh nghĩ đã đến lúc mình gác lại những kỉ niệm cũ, để cùng nhau viết tiếp những kỉ niệm của riêng hai đứa mình. Con số 1314 em nhập lúc đầu, đọc là yī sān yī sì (一三一四), nghe gần giống yī shēng yī shì (一生一世), nghĩa là "một đời một kiếp". Con số nhỏ ấy, anh nhờ nó nói thay lòng mình.',
  'Vậy em có muốn cùng anh đồng hành qua quãng đời phía trước không?',
  'Và điều quan trọng nhất của ngày hôm nay: chúc mừng sinh nhật em, tình yêu của đời anh.',
];
// BẢN NGẮN (hiện mặc định): giữ đủ mạch từng đoạn, chỉ lược câu phụ. Nhặt nguyên văn từ THU, mỗi màn một mảng, cùng thứ tự.
// Chỉ được nhặt chữ có sẵn trong đoạn tương ứng (riêng chữ đầu dòng có thể viết hoa), script kiểm khi dựng.
// Dòng ngắn như ngày tháng, con số thì hiện to bằng chữ viết tay. Đoạn cuối dùng chung với bản dài nên không có ở đây.
const THU_NGAN = [
  ['Đôi lúc anh tự hỏi, kỉ niệm rốt cuộc là gì,', 'mà mỗi lần nhắc đến, lòng người vừa thấy hạnh phúc lại vừa thấy đau.',
    'Cả hai ta đều từng có những kỉ niệm đẹp,', 'và cũng đều từng mang những vết thương từ những người đã cũ.'],
  ['Có một ngày anh vẫn nhớ rất rõ:', '21/10.', 'Hôm ấy em kể anh nghe câu chuyện của em, và anh nhìn thấy nỗi buồn trong mắt em.',
    'Cũng chính hôm ấy, anh trải lòng với em về câu chuyện của riêng mình.', 'Sau cuộc trò chuyện đó, anh nhận ra mình muốn được nắm tay em, dắt em ra khỏi những kỉ niệm buồn kia.'],
  ['Em có tin vào duyên số không?', 'Anh thì tin.', 'Với anh, tình yêu là một loại duyên:', 'vô tình gặp gỡ, rồi thích, rồi yêu.',
    'Anh chưa từng dự định trước điều gì, vậy mà vẫn rung động trước em nhanh đến thế.'],
  ['Anh nhớ có lần em nói, chồng tương lai của em phải là một người giỏi giang.', 'Vậy thì hôm nay, anh xin phép được nộp đơn ứng tuyển vào vị trí ấy.',
    'Hồ sơ có thể chưa hoàn hảo, nhưng ứng viên thì vô cùng thật lòng.'],
  ['Anh cũng nhớ chuyện người ta không bói ra được khi nào em gặp chồng.', 'Em biết vì sao không?', 'Vì chúng mình đã gặp nhau từ rất lâu rồi.',
    'Thầy bói chỉ mải xem những chuyện chưa xảy ra, mà quên mất phải nhìn lại những chuyện đã xảy ra.'],
  ['Em từng hỏi anh, vì sao anh yêu em.', 'Thú thật là anh cũng không biết nữa.', 'Ngay cả Xuân Quỳnh cũng từng băn khoăn y như vậy trong bài "Sóng":'], // khổ thơ hiện ngay bên dưới
  ['Đến nhà thơ còn chẳng trả lời được, thì anh đành chịu thôi.', 'Có những người rất thích ăn chuối, nhưng lại chẳng thích kem chuối, bánh chuối hay bất cứ món gì làm từ chuối.',
    'Họ chỉ thích đúng trái chuối, nguyên vẹn như nó vốn là.', 'Anh yêu em vì em là em, chẳng vì điều gì khác.'],
  ['Anh có thể nghĩ ra hàng trăm lí do để dừng cảm xúc ấy lại,', 'nhưng tất cả đều trở nên vô nghĩa mỗi khi anh nhìn thấy em.',
    'Yêu là phải nói, nhớ là phải tìm.', 'Anh yêu em, rất nhiều.'],
  ['Đã đến lúc mình gác lại những kỉ niệm cũ, để cùng nhau viết tiếp những kỉ niệm của riêng hai đứa mình.', '1314',
    'đọc là yī sān yī sì (一三一四), nghe gần giống yī shēng yī shì (一生一世),', 'nghĩa là "một đời một kiếp".', 'Con số nhỏ ấy, anh nhờ nó nói thay lòng mình.'],
  ['Vậy em có muốn cùng anh đồng hành qua quãng đời phía trước không?'],
];
if (THU_NGAN.length !== THU.length - 1) throw new Error('Bản ngắn phải có đúng một mục cho mỗi đoạn thư, trừ đoạn cuối.');
const vanBan = (man) => (typeof man === 'string' ? man : man.doan); // phần văn xuôi của một màn
THU_NGAN.forEach((dong, i) => dong.forEach((d) => {
  const goc = vanBan(THU[i]), vt = goc.toLowerCase().indexOf(d.toLowerCase());
  if (vt < 0 || goc.slice(vt + 1, vt + d.length) !== d.slice(1)) throw new Error(`Bản ngắn, đoạn ${i + 1}: "${d}" không có nguyên văn trong lá thư.`);
}));
// Hai nút cuối thiệp: xem lại từ đầu, hoặc đổi sang bản kia.
const NUT = { lai: 'Xem lại từ đầu', dai: 'Đọc thư đầy đủ', ngan: 'Đọc bản ngắn' };
const cau = (doan) => doan.split(/(?<=[.?!])\s+(?=\S)/); // tách đoạn thành từng câu, giữ nguyên chữ

const MO_DAU = { goi: 'Gửi Thư,', doan: vanBan(THU[0]), nhac: 'Kéo xuống nha' };
// Mỗi màn kéo là một đoạn thư. Đoạn chỉ có một câu thì hiện to ở giữa trời, không nằm trên tờ thư.
const CAU_CHUYEN = THU.slice(1, -1).map((man) => (typeof man === 'string' ? { doan: man } : man));
// Đoạn cuối gắn vào tờ tranh: một dòng dẫn nhỏ, rồi lời chúc viết tay ngắt làm hai dòng.
const LOI_DAN = 'Và điều quan trọng nhất của ngày hôm nay:';
const LOI_CUOI = ['chúc mừng sinh nhật em,', 'tình yêu của đời anh.'];
if (`${LOI_DAN} ${LOI_CUOI.join(' ')}` !== THU[THU.length - 1]) throw new Error('Lời trên tờ tranh phải khớp nguyên văn đoạn cuối của lá thư.');
const KY_TEN = 'Chồng em';
const GIF_CUOI = 'phac-thao-la-mozza'; // tên file GIF ở gốc repo, không kèm đuôi
const MO_TA_GIF = 'Tranh vẽ có gió: cô gái búi tóc mặc đầm vàng bơ cổ tim có nơ xanh trên vai, một tay ôm đoá hoa xanh trắng, tay kia ôm bé thỏ bông, đứng trong sân vườn quán La Mozza lúc hoàng hôn';

/* ---------- BẢNG MÀU THEO THỜI ĐIỂM ----------
   Bảy mốc gốc đi từ rạng đông tới hoàng hôn. Script tự chia đều chúng cho số màn thật
   (màn mở đầu, các đoạn thư, màn cuối), trình duyệt pha màu giữa hai màn liền nhau.
   t: trời từ đỉnh xuống chân trời, d: ba lớp đồi từ xa tới gần, mt: mặt trời, may: mây, suong: độ dày sương.
   Mốc cuối lấy theo trời của cảnh La Mozza để nối với tờ tranh. */
const MOC_MAU = [
  { t: ['#6E7BB0', '#C9A9C4', '#FBD0B4'], d: ['#9C97C2', '#757BA8', '#4E5886'], mt: '#FFE9C4', may: '#F6D9DC', suong: 0.9 },
  { t: ['#8FA3D6', '#F4BFB4', '#FFE3B5'], d: ['#B2A7C9', '#8389AE', '#55628A'], mt: '#FFE2A8', may: '#FFE4D6', suong: 0.7 },
  { t: ['#79B2E6', '#BFDFF6', '#F6F2DA'], d: ['#A7C4DA', '#7DA890', '#487A5C'], mt: '#FFF3C4', may: '#FFFFFF', suong: 0.25 },
  { t: ['#4F9CE0', '#9FCDF2', '#E4F2FB'], d: ['#9CC0D8', '#6BA079', '#3C6F4C'], mt: '#FFFBE6', may: '#FFFFFF', suong: 0 },
  { t: ['#6FA6DA', '#F1DDB0', '#FFE6A8'], d: ['#B9AFC0', '#8B9068', '#4C6146'], mt: '#FFE9A0', may: '#FFF1D6', suong: 0.1 },
  { t: ['#8A86C6', '#F3A58F', '#FFCB70'], d: ['#A587AE', '#735C88', '#43365C'], mt: '#FFD67A', may: '#FFC9A8', suong: 0.2 },
  { t: ['#7C86C4', '#F0A09A', '#FFD27A'], d: ['#9A7FA8', '#6A5580', '#3C3152'], mt: '#FFE08A', may: '#F7B7A6', suong: 0.25 },
];
const hexPha = (a, b, k) => '#' + [1, 3, 5].map((o) => {
  const x = parseInt(a.slice(o, o + 2), 16), y = parseInt(b.slice(o, o + 2), 16);
  return Math.round(x + (y - x) * k).toString(16).padStart(2, '0');
}).join('');
// Màn cuối (tờ tranh và pháo hoa): trời chạng vạng, mặt trời đã lặn, sao hiện lên.
const DEM = { t: ['#1B2152', '#463C78', '#A8607A'], d: ['#4A4170', '#2E2A52', '#1A1834'], mt: '#FFB070', may: '#5C4F86', suong: 0.15, sao: 1 };
const SO_MAN = CAU_CHUYEN.length + 2;
const SO_THU = SO_MAN - 1; // màn mở đầu và các màn thư, chia đều bảy mốc gốc; câu hỏi cuối rơi đúng hoàng hôn
const MAU = Array.from({ length: SO_THU }, (_, i) => {
  const x = i / (SO_THU - 1) * (MOC_MAU.length - 1), i0 = Math.min(Math.floor(x), MOC_MAU.length - 2), k = x - i0;
  const A = MOC_MAU[i0], B = MOC_MAU[i0 + 1];
  return {
    t: A.t.map((c, j) => hexPha(c, B.t[j], k)), d: A.d.map((c, j) => hexPha(c, B.d[j], k)),
    mt: hexPha(A.mt, B.mt, k), may: hexPha(A.may, B.may, k), suong: +(A.suong + (B.suong - A.suong) * k).toFixed(3), sao: 0,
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

/* ---------- trang ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dongChu = (arr, lop = 'dong-chu', batDau = 0) => arr.map((s, i) => `<p class="${lop} len" style="--i:${batDau + i}">${esc(s)}</p>`).join('\n      ');
// một đoạn thư: các câu nằm liền nhau như đoạn văn, câu nào tới lượt thì hiện ra
const dongNgan = (arr) => arr.map((d, i) => `<p class="${d.length <= 6 ? 'y-so' : 'y'} len" style="--i:${i}">${esc(d)}</p>`).join('\n        ');
// khổ thơ: mỗi dòng một hàng, hiện lần lượt sau phần văn xuôi
const khoTho = (tho, tre = 0) => tho ? `<p class="tho" style="--goc:${tre.toFixed(2)}s">${tho.map((d, i) => `<span class="dong-tho len" style="--i:${i}">${esc(d)}</span>`).join('')}</p>` : '';
const doanThu = (doan) => `<p class="doan">${esc(doan)}</p>`; // cả đoạn hiện cùng tờ thư

const root = path.join(__dirname, '..');
const gifPath = path.join(root, GIF_CUOI + '.gif');
if (!fs.existsSync(gifPath)) throw new Error(`Chưa có ${GIF_CUOI}.gif. Chạy: node tools/lam-gif.js 540 40 ${GIF_CUOI}`);
const gifB64 = fs.readFileSync(gifPath).toString('base64');
// nhạc hộp nhạc (tạo bằng: python3 tools/lam-nhac.py). Thiếu file thì thiệp vẫn chạy, chỉ không có nhạc.
const NHAC_TEP = { thu: path.join(root, 'nhac', 'thu.mp3'), sinhNhat: path.join(root, 'nhac', 'sinh-nhat.mp3') };
const NHAC = Object.values(NHAC_TEP).every((t) => fs.existsSync(t))
  ? Object.fromEntries(Object.entries(NHAC_TEP).map(([k, t]) => [k, fs.readFileSync(t).toString('base64')])) : null;
if (!NHAC) console.warn('Chưa có nhạc trong thư mục nhac/, thiệp sẽ không có nhạc. Chạy: python3 tools/lam-nhac.py');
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
.dong-tho{display:block}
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
  background:linear-gradient(to bottom,#4E5A8E 0%,#8F86B4 52%,#E9B7A6 100%);transition:opacity .9s ease,visibility 0s linear .9s}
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
/* loa chưa được phép chạy: nút nhấp nháy nhẹ mời bấm */
.nut-nhac.goi-y{animation:goi-y 1.4s ease-in-out infinite;background:rgba(255,214,122,.35);border-color:#FFD67A}
@keyframes goi-y{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}

@media (prefers-reduced-motion: reduce){
  .len{transition:opacity .4s ease;transform:none}
  .to-giay.len,.hien .to-giay.len{transform:none}
  .may,.nhac svg,.cham.sai,.sao .nhay,.nut-nhac.goi-y{animation:none}
}
`;

const NHAC_JS = NHAC ? JSON.stringify(NHAC) : 'null';
const JS = `
(function(){
  var MAU = ${JSON.stringify(MAU)};
  var MAT_MA = ${JSON.stringify(MAT_MA)};
  var goc = document.documentElement;
  document.body.classList.add('khoa');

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
      setTimeout(function(){ document.querySelector('.khuc').classList.add('hien'); }, 500);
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
    // mặt trời mọc bên phải, lên đỉnh lúc giữa trưa, lặn về bên trái như trong tờ tranh cuối
    var q = vt / n, w = sanKhau.clientWidth, h = sanKhau.clientHeight;
    var sn = Math.sin(Math.PI * (0.06 + 0.86 * q));
    var x = (0.88 - 0.74 * q) * w, y = (0.70 - 0.64 * sn * sn) * h;
    matTroi.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    matTroi.style.opacity = Math.max(0, Math.min(1, n - vt)).toFixed(3);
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
    ['thu', 'sinhNhat'].forEach(function(k){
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
      if (bai.sinhNhat) { chay('sinhNhat'); loa.sinhNhat.gain.value = 0; chinh('sinhNhat', 1, 0.35); }
      chinh('thu', 0, 0.35);
    } else {
      chinh('sinhNhat', 0, 0.4); chinh('thu', 1, 0.8);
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

  /* ----- pháo hoa ở màn cuối ----- */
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
  window.addEventListener('resize', function(){ if (dangVe) coGian(); });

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
  document.getElementById('doi-ban').addEventListener('click', function(){ lamLai(true); });
  document.getElementById('doc-lai').addEventListener('click', function(){ lamLai(false); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(ds){
      ds.forEach(function(d){
        if (document.body.classList.contains('khoa')) return;
        d.target.classList.toggle('hien', d.isIntersecting);
        if (d.target.parentNode.classList.contains('cuoi')) { phaoHoa(d.isIntersecting); nhacCuoi(d.isIntersecting); }
      });
    }, { rootMargin: '-12% 0px -40% 0px', threshold: 0 });
    [].forEach.call(document.querySelectorAll('.noi'), function(el){ io.observe(el); });
  } else {
    [].forEach.call(document.querySelectorAll('.noi'), function(el){ el.classList.add('hien'); });
  }
})();
`;

const khucHtml = CAU_CHUYEN.map((k, n) => `
  <section class="khuc">
    <div class="noi">
      <div class="ban-ngan">
        ${!k.tho && cau(k.doan).length === 1 && THU_NGAN[n + 1].join(' ') === k.doan ? `<p class="cau-lon len">${esc(k.doan)}</p>` : dongNgan(THU_NGAN[n + 1]) + khoTho(k.tho, THU_NGAN[n + 1].length * 0.28 + 0.3)}
      </div>
      <div class="ban-dai">
        ${!k.tho && cau(k.doan).length === 1 ? `<p class="cau-lon len">${esc(k.doan)}</p>` : `<div class="la-thu len">${doanThu(k.doan)}${khoTho(k.tho, 0.4)}</div>`}
      </div>
    </div>
  </section>`).join('\n');

const phim = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join('')
  + '<button type="button" class="trong" tabindex="-1" aria-hidden="true" disabled></button>'
  + '<button type="button" data-k="0">0</button>'
  + '<button type="button" class="xoa" data-k="xoa" aria-label="Xoá số vừa nhập">Xoá</button>';

const THAN = `<!-- ============================================================
     THIỆP KÉO. File này do tools/dung-thiep.js dựng ra.
     Muốn đổi lời hay mật mã thì sửa khối "NỘI DUNG" trong script rồi chạy lại:
     node tools/dung-thiep.js
     ============================================================ -->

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
  ${veDoi()}
</div>

<main class="truyen" id="truyen" inert>
  <section class="khuc">
    <div class="noi-dau">
      <div class="ban-ngan">
        <p class="goi len" style="--i:0">${esc(MO_DAU.goi)}</p>
        ${dongNgan(THU_NGAN[0]).replace(/--i:(\d+)/g, (m, x) => `--i:${+x + 1}`)}
      </div>
      <div class="ban-dai">
        <div class="la-thu len">
          <p class="goi">${esc(MO_DAU.goi)}</p>
          ${doanThu(MO_DAU.doan)}
        </div>
      </div>
      <p class="nhac len" style="--i:${cau(MO_DAU.doan).length + 2}">${esc(MO_DAU.nhac)}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15M5.5 12.5 12 19l6.5-6.5"/></svg>
      </p>
    </div>
  </section>
${khucHtml}

  <section class="khuc cuoi">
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
        <button type="button" class="nut nut-chinh" id="doi-ban"><span class="ban-ngan">${esc(NUT.dai)}</span><span class="ban-dai">${esc(NUT.ngan)}</span></button>
        <button type="button" class="nut" id="doc-lai">${esc(NUT.lai)}</button>
      </div>
    </div>
  </section>
</main>

<canvas class="phao-hoa" id="phao-hoa" aria-hidden="true"></canvas>
<script>${JS}</script>
<!-- PHÔNG CHỮ NHÚNG: đừng sửa -->
<style>${FONT}</style>`;


const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#4E5A8E">
<title>${esc(TIEU_DE_TAB)}</title>
<style>${CSS}</style>
</head>
<body class="khoa">
${THAN}
</body>
</html>
`;
const out = path.join(root, 'thiep.html');
fs.writeFileSync(out, html);
console.log(`Đã dựng xong: thiep.html (${(html.length / 1048576).toFixed(1)} MB)`);

/* ---------- bản xem thử trên Artifact (không có thẻ html, head, body) ----------
   Chạy: node tools/dung-thiep.js đường-dẫn-file-ra.html */
const out2 = process.argv[2];
if (out2) {
  fs.writeFileSync(out2, `<title>${esc(TIEU_DE_TAB)}</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>${CSS}</style>
${THAN}
`);
  console.log('Đã dựng bản xem thử: ' + out2);
}
