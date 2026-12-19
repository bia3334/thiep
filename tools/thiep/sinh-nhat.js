'use strict';
/* ============================================================
   THIỆP SINH NHẬT GỬI THƯ: lời, mật mã, màu trời và nền.
   Dựng:  node tools/dung-thiep.js sinh-nhat   → sinh-nhat/index.html
   ============================================================ */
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
// Hai nút cuối thiệp: xem lại từ đầu, hoặc đổi sang bản kia.
const NUT = { lai: 'Xem lại từ đầu', dai: 'Đọc thư đầy đủ', ngan: 'Đọc bản ngắn' };
// Màn mở đầu: lời gọi phía trên đoạn đầu, và dòng nhắc kéo xuống.
const MO_DAU_GOI = 'Gửi Thư,', MO_DAU_NHAC = 'Kéo xuống nha';
// Đoạn cuối gắn vào tờ tranh: một dòng dẫn nhỏ, rồi lời chúc viết tay ngắt làm hai dòng.
const LOI_DAN = 'Và điều quan trọng nhất của ngày hôm nay:';
const LOI_CUOI = ['chúc mừng sinh nhật em,', 'tình yêu của đời anh.'];
const KY_TEN = 'Chồng em';
const GIF_CUOI = 'sinh-nhat/phac-thao-la-mozza.gif'; // tờ tranh màn cuối, đường dẫn tính từ gốc repo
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
// Màn cuối (tờ tranh và pháo hoa): trời chạng vạng, mặt trời đã lặn, sao hiện lên.
const DEM = { t: ['#1B2152', '#463C78', '#A8607A'], d: ['#4A4170', '#2E2A52', '#1A1834'], mt: '#FFB070', may: '#5C4F86', suong: 0.15, sao: 1 };

// Nền phía sau câu chuyện: đồi thông Đà Lạt, LangBiang, nhà thờ nhỏ (vẽ trong dung-thiep.js).
const NEN = 'da-lat';
// Mặt trời: mọc bên phải (x 0,88 bề ngang), lên đỉnh lúc giữa trưa, lặn bên trái (x 0,14) như tờ tranh cuối.
// goc: góc trên đường vòng cung, tính theo nửa vòng tròn, từ màn đầu tới màn cuối. tat: số màn tới lúc tắt hẳn (null = màn cuối).
const MAT_TROI = { x: [0.88, 0.14], goc: [0.06, 0.92], tat: null };
// Màn cuối: bắn pháo hoa. Màu lấy từ bảng màu tranh.
const HIEU_UNG = 'phao-hoa';
const MAU_HIEU_UNG = ['#FFD67A', '#FF9FB4', '#9FD8EC', '#FFF4D6', '#C9B8F0', '#FFB36B'];
// Nhạc nhúng vào thiệp (tạo bằng: python tools/lam-nhac.py). thu: lúc đọc thư, cuoi: màn cuối.
const NHAC_TEP = { thu: 'sinh-nhat/nhac/thu.mp3', cuoi: 'sinh-nhat/nhac/sinh-nhat.mp3' };
// Màn khoá: nền chuyển màu và màu thanh trình duyệt.
const MAU_CONG = ['#4E5A8E', '#8F86B4', '#E9B7A6'];

// Trang trí màn nhập mật mã (tools/ve-cong.js): 'sinh-nhat'. Bỏ dòng này thì màn khoá chỉ có nền màu.
const CONG = 'sinh-nhat';

module.exports = { CONG, MAT_MA, TIEU_DE_TAB, KHOA, THU, THU_NGAN, NUT, MO_DAU_GOI, MO_DAU_NHAC, LOI_DAN, LOI_CUOI, KY_TEN, GIF_CUOI, MO_TA_GIF,
  MOC_MAU, DEM, NEN, MAT_TROI, HIEU_UNG, MAU_HIEU_UNG, NHAC_TEP, MAU_CONG };
