'use strict';
/* ============================================================
   THIỆP GIÁNG SINH GỬI THƯ: lời, mật mã, màu trời, nền và hiệu ứng theo từng đoạn.
   Dựng:  node tools/dung-thiep.js giang-sinh   → giang-sinh/index.html

   BẢN NHÁP: lá thư, câu màn khoá, mật mã và lời chúc cuối là agent viết nháp theo ý owner
   ("đọc tới câu nào thì cảnh động theo câu đó"), owner chưa duyệt. Câu "Anh yêu em, như làn gió nhẹ
   thoảng qua mang theo hương đất sau cơn mưa" là của owner.
   ============================================================ */
const MAT_MA = '2412'; // tạm: đêm 24 tháng 12
const TIEU_DE_TAB = 'Giáng sinh gửi Thư';
const KHOA = { tieuDe: ['Sài Gòn lên đèn rồi', 'mình đi chơi Noel nha em'], phu: 'Nhập bốn số để mở thiệp' };

/* LÁ THƯ: mỗi phần tử là một màn. Đoạn đầu ở màn mở đầu, đoạn cuối gắn vào tờ tranh, các đoạn giữa mỗi đoạn một màn kéo.
   Mỗi màn viết dạng { doan, hu }: hu là hiệu ứng chạy trên trời khi đọc tới đoạn đó.
     gio      gió thổi ngang, lá và cánh hoa bay theo
     den      đèn phố lần lượt sáng lên, đốm sáng lung linh
     sao-bang sao băng vụt qua trời đêm
     chuong   tiếng chuông nhà thờ ngân, vòng sóng lan ra và nốt nhạc bay lên
     tim      trái tim nhỏ bay lên
     tuyet    tuyết giả rơi
   Đoạn chỉ có một câu thì hiện to giữa trời. */
const THU = [
  { doan: 'Sài Gòn tháng mười hai có một cơn gió rất lạ. Không lạnh như ngoài Bắc, chỉ đủ se se để người ta muốn đứng gần nhau hơn. Mỗi lần gió thổi qua, anh lại nghĩ tới em. Anh yêu em, như làn gió nhẹ thoảng qua mang theo hương đất sau cơn mưa.', hu: 'gio' },
  { doan: 'Chiều nay anh đứng nhìn từng ngọn đèn trên phố lần lượt sáng lên. Anh chợt nghĩ, em cũng giống như vậy. Em đến, và mọi thứ quanh anh bỗng sáng hơn một chút, ấm hơn một chút.', hu: 'den' },
  { doan: 'Người ta hay ước khi thấy sao băng. Còn anh thì chẳng cần chờ sao băng nữa, vì điều ước của anh đã có tên, có nụ cười, và đang đọc những dòng này.', hu: 'sao-bang' },
  { doan: 'Đêm nay, chuông nhà thờ Đức Bà sẽ ngân lên. Anh muốn mỗi tiếng chuông là một lời cảm ơn, vì năm nay anh có em.', hu: 'chuong' },
  { doan: 'Anh yêu em, nhiều hơn những gì anh nói được.', hu: 'tim' },
  { doan: 'Giữa phố đông người đêm nay, anh chỉ muốn nắm tay em và nói: Giáng sinh an lành, em yêu của anh.', hu: 'tuyet' },
];
// Thiệp này chỉ có một bản thư. Muốn có bản ngắn thì viết theo mẫu THU_NGAN của tools/thiep/sinh-nhat.js.
const THU_NGAN = null;
const NUT = { lai: 'Xem lại từ đầu', dai: 'Đọc thư đầy đủ', ngan: 'Đọc bản ngắn' };
const MO_DAU_GOI = 'Gửi Thư,', MO_DAU_NHAC = 'Kéo xuống nha';
// Đoạn cuối gắn vào tờ tranh: dòng dẫn nhỏ + lời chúc viết tay. Ghép lại phải đúng nguyên văn đoạn cuối của THU.
const LOI_DAN = 'Giữa phố đông người đêm nay, anh chỉ muốn nắm tay em và nói:';
const LOI_CUOI = ['Giáng sinh an lành,', 'em yêu của anh.'];
const KY_TEN = 'Chồng em';
const GIF_CUOI = 'giang-sinh/phac-thao-duc-ba.gif';
const MO_TA_GIF = 'Tranh vẽ có tuyết rơi: cô gái búi tóc mặc đầm vàng bơ và chàng trai đeo kính mặc áo len kem nắm tay nhau trên quảng trường trước Nhà thờ Đức Bà Sài Gòn trong đêm Giáng sinh, bên cạnh cây thông Noel, dây đèn nhiều màu giăng ngang';

/* ---------- BẢNG MÀU ----------
   Đi từ hoàng hôn Sài Gòn sang đêm Noel. t: trời từ đỉnh xuống chân trời, d: ba lớp nhà và cây từ xa tới gần,
   mt: mặt trời, may: mây, suong: độ mờ khói bụi phố, sao: độ sáng sao trời và đèn đường (0 tới 1). */
const MOC_MAU = [
  { t: ['#6E6FB0', '#E59A9A', '#FFC27A'], d: ['#9184AE', '#5E5480', '#2F2A48'], mt: '#FFD58A', may: '#F7B7A6', suong: 0.25, sao: 0.1 },
  { t: ['#565C9E', '#C9839C', '#F6A97C'], d: ['#7A6E98', '#4F4670', '#28233E'], mt: '#FFC27A', may: '#E59AAA', suong: 0.22, sao: 0.55 },
  { t: ['#3C3F80', '#8A6A9C', '#E49A86'], d: ['#5E5582', '#3E3760', '#211D36'], mt: '#FFB070', may: '#B58AB0', suong: 0.18, sao: 0.75 },
  { t: ['#2A2E68', '#5A4D86', '#B67A8A'], d: ['#4A4472', '#302B52', '#1B182E'], mt: '#FFA070', may: '#7E6A9E', suong: 0.14, sao: 0.88 },
  { t: ['#1E2458', '#3A3874', '#7A5E86'], d: ['#3E3A66', '#272448', '#161428'], mt: '#FFA070', may: '#5C5486', suong: 0.12, sao: 0.95 },
  { t: ['#161C4A', '#2C2E66', '#5A4E7E'], d: ['#34305C', '#211F40', '#121124'], mt: '#FFA070', may: '#4C4678', suong: 0.1, sao: 1 },
];
// Màn cuối (tờ tranh và tuyết giả): đêm Noel, khớp với trời của cảnh Nhà thờ Đức Bà.
const DEM = { t: ['#141A46', '#2A2E68', '#4A4682'], d: ['#2E2C54', '#1E1C3C', '#100F22'], mt: '#FFA070', may: '#4C4678', suong: 0.1, sao: 1 };

// Nền phía sau câu chuyện: Nhà thờ Đức Bà, Bưu điện, nhà cao tầng, dây đèn và ông sao (vẽ trong dung-thiep.js).
const NEN = 'sai-gon';
// Mặt trời đang lặn sát chân trời bên trái lúc mở thiệp, tắt hẳn trước màn thứ hai.
const MAT_TROI = { x: [0.3, 0.12], goc: [0.86, 1], tat: 1.6 };
// Màn cuối dùng hiệu ứng của đoạn cuối (hu ở trên). Màu dùng cho tuyết và pháo hoa nếu có.
const HIEU_UNG = 'theo-doan';
const MAU_HIEU_UNG = ['#FFFFFF', '#FFE08A', '#FF9AB0', '#9FCBFF', '#A8E6B8'];
// Nhạc (tạo bằng: python tools/lam-nhac.py giang-sinh). thu: lúc đọc thư, cuoi: màn cuối.
const NHAC_TEP = { thu: 'giang-sinh/nhac/thu.mp3', cuoi: 'giang-sinh/nhac/giang-sinh.mp3' };
const MAU_CONG = ['#141A46', '#2E2E6E', '#7A5E8E'];

module.exports = { MAT_MA, TIEU_DE_TAB, KHOA, THU, THU_NGAN, NUT, MO_DAU_GOI, MO_DAU_NHAC, LOI_DAN, LOI_CUOI, KY_TEN, GIF_CUOI, MO_TA_GIF,
  MOC_MAU, DEM, NEN, MAT_TROI, HIEU_UNG, MAU_HIEU_UNG, NHAC_TEP, MAU_CONG };
