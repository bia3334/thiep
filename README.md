# Thiệp gửi Thư

Repo giữ mọi tấm thiệp, hiện tại và sau này. Mỗi thiệp nằm trong một thư mục riêng, trang gốc `index.html` là danh sách các thiệp.

Tiến độ, các quyết định đã chốt và việc còn mở: xem `WORKLOG.md`.

## Các thiệp

| Thư mục | Thiệp | Nội dung |
|---|---|---|
| `sinh-nhat/` | Sinh nhật ở Đà Lạt | Lời, mật mã, màu trời ở `tools/thiep/sinh-nhat.js`. Kéo từ rạng đông sang hoàng hôn, màn cuối có pháo hoa và tranh cảnh La Mozza |
| `giang-sinh/` | Giáng sinh ở Sài Gòn | Lời, mật mã, màu trời ở `tools/thiep/giang-sinh.js`. Kéo từ hoàng hôn sang đêm Noel trên nền Nhà thờ Đức Bà, mỗi đoạn thư có hiệu ứng riêng, màn cuối là tranh hai người nắm tay nhau có tuyết rơi |

Mỗi thư mục có:

- `index.html`: thiệp kéo, một file duy nhất, mở offline được (GIF, nhạc, phông đã nhúng sẵn).
- `phac-thao-*.html` + `.gif`: các tờ tranh vẽ bằng SVG, bản GIF có chuyển động, rộng 540x768, lặp mỗi 4 giây.
- `nhac/`: nhạc hộp nhạc tự soạn của thiệp đó.

`thiep.html` ở gốc là đường dẫn cũ của thiệp sinh nhật, giờ tự chuyển sang `sinh-nhat/`.

## Công cụ

- `tools/ve-phac-thao.js`: vẽ mọi tờ tranh. Danh sách ở hằng `CANH`, mỗi cảnh khai thư mục (`thu`), tên file (`tep`), hàm vẽ, vị trí cô gái.
- `tools/dung-thiep.js <tên thiệp>`: dựng `<tên thiệp>/index.html` từ `tools/thiep/<tên thiệp>.js`.
- `tools/thiep/*.js`: nội dung từng thiệp: lá thư, mật mã, câu màn khoá, bảng màu trời, nền (`da-lat` hoặc `sai-gon`), đường đi mặt trời, hiệu ứng, nhạc.
- `tools/lam-gif.js`: chụp từng khung của tranh rồi ghép GIF.
- `tools/lam-nhac.py [tên thiệp]`: soạn và thu nhạc hộp nhạc (cần numpy, ffmpeg).
- `tools/ve-cong.js`: trang trí màn nhập mật mã, mỗi thiệp một kiểu (hằng `CONG` trong file thiệp): `sinh-nhat` có cờ, bóng bay, đồi thông, nến; `giang-sinh` có dây đèn, tuyết, nhà thờ, quả châu. `dung-thiep.js` tự gọi.
- `tools/ve-hieu-ung.js`: hình vẽ của hiệu ứng theo từng câu (thiệp giáng sinh), cùng nét vẽ với tờ tranh cuối. `dung-thiep.js` tự gọi.
- `tools/chup.js`: chụp tranh và cắt cận để tự soi (ảnh ra `kiem-tra/`, không đưa vào git).
- `tools/chup-hieu-ung.js [tên thiệp] [số câu...]`: mở khoá thiệp, chụp hiệu ứng của từng câu ở cỡ điện thoại (ảnh ra `kiem-tra/`). Đặt `TL=2` để chụp nét gấp đôi.
- `tools/font-theu.css`, `tools/lay-font.js`: phông Charm đậm nhúng base64 và script tải lại.

## Dựng lại

```
node tools/ve-phac-thao.js                                  # vẽ lại mọi tờ tranh
node tools/lam-gif.js 540 40 sinh-nhat/phac-thao-la-mozza   # GIF một cảnh (đường dẫn tính từ gốc, không kèm đuôi)
node tools/lam-gif.js 540 40 giang-sinh/phac-thao-duc-ba
python tools/lam-nhac.py giang-sinh                         # nhạc của một thiệp
node tools/dung-thiep.js sinh-nhat                          # dựng lại thiệp, sau khi sửa lời, GIF hoặc nhạc
node tools/dung-thiep.js giang-sinh
```

`lam-gif.js` và `chup.js` cần playwright. Không cài được bản đủ thì dùng `playwright-core` và trình duyệt có sẵn trên máy: đặt biến `PW_KENH=msedge` (hoặc `chrome`).

## Thêm thiệp mới

1. Chép một file trong `tools/thiep/` thành `tools/thiep/<tên mới>.js`, sửa lời, mật mã, màu trời.
2. Vẽ tờ tranh màn cuối: viết hàm vẽ trong `tools/ve-phac-thao.js`, khai thêm một mục trong `CANH` với `thu: '<tên mới>'`, chạy `ve-phac-thao.js` rồi `lam-gif.js`.
3. `node tools/dung-thiep.js <tên mới>`, rồi thêm một dòng vào danh sách ở `index.html`.

## Lá thư và hiệu ứng theo đoạn

Mảng `THU`: mỗi phần tử là một màn. Đoạn đầu nằm ở màn mở đầu, đoạn cuối gắn vào tờ tranh, các đoạn giữa mỗi đoạn một màn kéo. Một phần tử có thể là chuỗi, `{ doan, tho }` (kèm khổ thơ) hoặc `{ doan, hu }`. Có `hu` thì khi màn đó nằm giữa màn hình, trời chạy hiệu ứng: `gio`, `den`, `sao-bang`, `chuong`, `tim`, `tuyet` (đặt `HIEU_UNG = 'theo-doan'` trong file thiệp).

Mỗi hiệu ứng có hai lớp: không khí trên cả bầu trời (shader WebGL: đèn nhỏ, mây màu nước, mưa, tuyết, vầng sáng) và một hình vẽ của câu (khoá `m` trong bảng `CANH` của `dung-thiep.js`). Hình vẽ nằm ở `tools/ve-hieu-ung.js`, cùng phong cách với tờ tranh cuối: nét mực, tô phẳng, nét rung, hạt giấy, anh và em dùng đúng hàm `coTrai()`, `coGai('nam-tay')` của tranh. Thêm hình mới thì viết một mục trong `veTatCa()` rồi gọi tên đó ở `m`. `LOI_DAN` + `LOI_CUOI` phải ghép lại đúng đoạn cuối, script báo lỗi nếu lệch. `THU_NGAN = null` thì thiệp chỉ có một bản thư.

## Nhân vật và chuyển động trong tranh

- Cô gái: `coGai('om')` ôm hoa và bé thỏ, `coGai('nam-tay')` hai tay buông, tay bên phải tranh nắm tay anh. Đầm ở `vayVang()` + `beoVai()`, màu ở `DAM`. Bé thỏ ở `thoSau()` + `thoTruoc()`, chữ thêu ở `THO`.
- Anh: `coTrai()`, màu ở `ANH`. Cùng hệ toạ độ và cỡ với cô gái.
- Phần nào động thì bọc bằng `lac(hình, ox, oy, biênĐộ, lệchPha)`. Chuyển động chỉ chạy khi `<svg>` có lớp `dong` (`lam-gif.js` tự bật). Chu kỳ chỉ 4 giây hoặc 2 giây để GIF lặp liền.

## Quy ước

- Không vẽ mắt cho cô gái và anh (anh có kính). Bé thỏ có mắt hạt đen.
- Chữ trên trang chỉ dùng tiếng Việt.
- Không đưa ảnh chụp thật vào repo.
