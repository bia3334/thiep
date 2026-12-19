'use strict';
/* ============================================================
   THIỆP GIÁNG SINH GỬI THƯ: lời, mật mã, màu trời, nền và hiệu ứng theo từng đoạn.
   Dựng:  node tools/dung-thiep.js giang-sinh   → giang-sinh/index.html

   Lá thư là của owner (16/12/2026). Agent chỉ thêm dấu câu, ghép dòng thành đoạn, viết số thành chữ
   và chọn hiệu ứng. BẢN NHÁP còn lại: câu màn khoá và mật mã, owner chưa duyệt.
   ============================================================ */
const MAT_MA = '2412'; // tạm: đêm 24 tháng 12
const TIEU_DE_TAB = 'Giáng sinh gửi Thư';
const KHOA = { tieuDe: ['Giáng sinh này', 'thật may mắn khi có em'], phu: 'Nhập bốn số để mở thiệp' };

/* LÁ THƯ: mỗi phần tử là một màn. Đoạn đầu ở màn mở đầu, đoạn cuối gắn vào tờ tranh, các đoạn giữa mỗi đoạn một màn kéo.
   Mỗi màn viết dạng { doan, tho, hu }. tho: [dòng, ...] (chỉ ở các màn giữa) giữ nguyên từng dòng như khổ thơ.
   hu là cảnh của câu: không khí trên cả bầu trời (shader WebGL) cộng một hình vẽ cùng nét với tờ tranh cuối
   (hình vẽ ở tools/ve-hieu-ung.js, màu và thông số từng cảnh ở CANH trong dung-thiep.js):
     - một chuỗi: cả màn một cảnh (đoạn chỉ có một câu thì hiện to giữa trời);
     - một mảng: mỗi câu của doan rồi mỗi dòng tho một cảnh, null là trời lặng. Tờ thư đứng yên,
       tới câu nào thì câu đó hiện ra và trời trôi dần sang cảnh của câu đó. Số cảnh phải bằng số câu cộng số dòng thơ.
     gio        cực quang xanh trôi, đốm sáng chao        mua        mưa xiên lạnh
     den        đốm đèn vàng nhoè như phố đêm            sau-mua    mưa lất phất dưới cực quang xanh
     sao-bang   sao lấp lánh dày                         che        mưa, giữa trời một vầng sáng ấm che mưa
     chuong     sóng sáng lan ra như tiếng chuông        den-troi   đốm cam bay lên như đèn trời
     tim        đốm hồng bay lên, vầng sáng hồng         lap-lanh   lấp lánh vàng khắp trời
     tuyet      tuyết rơi                                binh-minh  nắng ấm ửng lên từ dưới
     choang     đốm sáng xoáy quanh như choáng váng      xuan-xanh  đốm xanh hồng, cực quang mùa xuân
     nhip       vầng sáng hồng đập theo nhịp tim         hoa-no     đốm hồng trắng nở dày
     hut        đốm sáng bị kéo xoáy về một điểm         dich       vầng sáng vàng, sao lấp lánh
     hoi        sao xanh chớp chậm như ngẫm nghĩ         buom       đốm nhiều màu chao lượn
     anh        một vầng sáng xanh bên trái              huyen-bi   cực quang tím xoáy, sao lấp lánh
     em         một vầng sáng hồng bên phải              yen        lặng, vài đốm sáng thưa
     gap        vầng sáng vàng giữa trời, sóng lan       giot       sóng lan xanh, bọt sáng nổi lên
     noel       tuyết rơi, hai người bên nhau dưới trời đêm */
const THU = [
  { doan: 'Chẳng kịp trở tay, từ khi gặp em anh dần trở nên ngốc nghếch. Tim đập rộn ràng, hơi thở đôi khi cũng ngừng lại. Thân thể chẳng thể kiểm soát mà tiến gần tới em.', hu: ['choang', 'nhip', 'hut'] },
  { doan: 'Đôi khi anh tự hỏi, giữa cực kì thích một người và mới yêu một người nó có gì khác biệt không? Hóa ra, đó là hai phiên bản vô cùng khác nhau của bản thân anh. Một phiên bản phải đấu tranh với chính mình để làm những việc không muốn làm, và một phiên bản luôn chiều em vô điều kiện.', hu: ['hoi', 'den', 'chieu'] },
  { doan: 'Em biết không,', hu: [null, 'anh', 'em', 'gap'],
    tho: ['Năm hồi đó, anh đang thấy cô đơn', 'Đúng ngày lúc em cũng thấy cô đơn', 'Rồi mình gặp nhau, chẳng ai còn cô đơn'] },
  { doan: 'Em biết không,', hu: [null, 'nhip', 'xuan-xanh', 'tim', 'chuong'],
    tho: ['Đôi lời nói ở trong trái tim anh', 'Đã gìn giữ qua tận mấy xuân xanh', 'Anh yêu em bằng tất cả chân thành', 'Giờ đây chỉ muốn nói cho em nghe'] },
  { doan: 'Thực sự rất yêu em.', hu: ['tim', 'hoa-no', 'sau-mua', 'dich', 'buom', 'huyen-bi', 'yen'],
    tho: ['Như đóa hoa xuân nở rộ giữa đêm hè', 'Như làn gió nhẹ thoảng qua mang theo hương đất sau cơn mưa', 'Như lữ khách lạc đường cuối cùng chạm được đích đến',
      'Như cánh bướm bay lượn bị sắc màu rực rỡ cuốn hút', 'Như lời nguyền tình yêu huyền bí được lưu truyền từ lâu', 'Như chiều hôm huyên náo bỗng chốc trở nên an tĩnh'] },
  // câu cuối của khổ "Như…" đứng riêng một màn để giọt nước mắt có chỗ rơi
  { doan: 'Như giọt nước mắt chìm xuống đáy biển thoát khỏi nỗi cô đơn', hu: 'giot' },
  { doan: 'Em có nói trong thư rằng tính em hay lo lắng và sợ một ngày nào đó sẽ không còn bên anh. Anh đoán rằng có thể em thấy bất an về chuyện cũ của anh, hoặc là sự ngăn cản từ gia đình. Anh đã từng nói với em, anh đã gác lại những câu chuyện cũ, còn những câu chuyện hiện tại và tương lai, anh sẽ đứng ra giải quyết. Vì anh nghĩ, sẽ là vợ chồng thì điều đầu tiên chúng ta cần làm là đứng về phía nhau. Và xui cho em, anh là người rất giỏi và thích giải quyết vấn đề.', hu: ['mua', 'mua', 'che', 'den-troi', 'lap-lanh'] },
  { doan: 'Em có hỏi tại sao anh không nôn tới sinh nhật của anh. Bởi vì, từ khi có em anh đã thấy yên lòng. Điều anh nôn nhất có lẽ là được sáng mai thức dậy thấy em bên cạnh. Giáng sinh này, và những giáng sinh sau nữa, anh chỉ muốn ở bên em.', hu: ['em', 'yen', 'binh-minh', 'noel'] },
  // owner thêm ngày 19/12; agent sửa câu chữ, owner duyệt
  { doan: 'Và điều anh luôn muốn nói với em là: tình yêu của anh rất dễ thấy. Em có thể thấy nó trong ánh mắt anh, trong từng việc anh làm. Bất cứ điều gì em nghĩ tới, tình yêu anh dành cho em cũng sẽ cố gắng có mặt ở đó. Bởi vì anh luôn mong em hạnh phúc. Em hạnh phúc là anh hạnh phúc.', hu: ['tim', 'anh', 'hoa-no', 'binh-minh', 'chieu'] },
  { doan: 'Cảm ơn em vì đã đến bên anh. Em là món quà to lớn nhất đời anh. Anh sẽ có một sinh nhật và giáng sinh vui vẻ khi bên em.', hu: 'tuyet' },
];
// Thiệp này chỉ có một bản thư. Muốn có bản ngắn thì viết theo mẫu THU_NGAN của tools/thiep/sinh-nhat.js.
const THU_NGAN = null;
const NUT = { lai: 'Xem lại từ đầu', dai: 'Đọc thư đầy đủ', ngan: 'Đọc bản ngắn' };
const MO_DAU_GOI = 'Gửi Thư,', MO_DAU_NHAC = 'Kéo xuống nha';
// Đoạn cuối gắn vào tờ tranh: dòng dẫn nhỏ + lời chúc viết tay. Ghép lại phải đúng nguyên văn đoạn cuối của THU.
const LOI_DAN = 'Cảm ơn em vì đã đến bên anh. Em là món quà to lớn nhất đời anh.';
const LOI_CUOI = ['Anh sẽ có một sinh nhật', 'và giáng sinh vui vẻ', 'khi bên em.'];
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

// Nền phía sau câu chuyện. 'troi': chỉ có bầu trời đổi màu, hiệu ứng của từng câu là nền; Nhà thờ Đức Bà chỉ còn trong tờ tranh cuối.
// 'sai-gon': thêm dãy phố có Nhà thờ Đức Bà, Bưu điện, nhà cao tầng, dây đèn và ông sao (vẽ trong dung-thiep.js).
const NEN = 'troi';
// Mặt trời đang lặn sát chân trời bên trái lúc mở thiệp, tắt hẳn trước màn thứ hai.
const MAT_TROI = { x: [0.3, 0.12], goc: [0.86, 1], tat: 1.6 };
// Màn cuối dùng hiệu ứng của đoạn cuối (hu ở trên). Màu dùng cho tuyết và pháo hoa nếu có.
const HIEU_UNG = 'theo-doan';
const MAU_HIEU_UNG = ['#FFFFFF', '#FFE08A', '#FF9AB0', '#9FCBFF', '#A8E6B8'];
// Nhạc (tạo bằng: python tools/lam-nhac.py giang-sinh). thu: lúc đọc thư, cuoi: màn cuối.
const NHAC_TEP = { thu: 'giang-sinh/nhac/thu.mp3', cuoi: 'giang-sinh/nhac/giang-sinh.mp3' };
// Thân thư viết bằng phông viết tay Charm (cùng phông với tiêu đề). Bỏ dòng này thì dùng phông sách.
const CHU_THU = 'tay';
const MAU_CONG =['#141A46', '#2E2E6E', '#7A5E8E'];

// Trang trí màn nhập mật mã (tools/ve-cong.js): 'giang-sinh'. Bỏ dòng này thì màn khoá chỉ có nền màu.
const CONG = 'giang-sinh';

module.exports = { CONG, MAT_MA, TIEU_DE_TAB, KHOA, THU, THU_NGAN, NUT, MO_DAU_GOI, MO_DAU_NHAC, LOI_DAN, LOI_CUOI, KY_TEN, GIF_CUOI, MO_TA_GIF,
  MOC_MAU, DEM, NEN, MAT_TROI, HIEU_UNG, MAU_HIEU_UNG, NHAC_TEP, MAU_CONG, CHU_THU };
