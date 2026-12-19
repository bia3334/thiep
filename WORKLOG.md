# Nhật ký làm việc: thiệp gửi Thư

Cập nhật lần cuối: 16/12/2026.

Từ 16/12 repo giữ nhiều thiệp, mỗi thiệp một thư mục (`sinh-nhat/`, `giang-sinh/`). Các mục 1 tới 8 dưới đây nói về thiệp sinh nhật; đường dẫn file trong đó là đường dẫn cũ trước khi dời (ví dụ `thiep.html` nay là `sinh-nhat/index.html`, lời thư nay nằm ở `tools/thiep/sinh-nhat.js`). Thiệp giáng sinh ở mục 10. Cách chạy script mới nhất: xem `README.md`.

Phiên mới hãy đọc hết file này trước khi làm tiếp.

Repo này (`bia3334/thiep` (đổi tên từ `thiep-sinh-nhat` ngày 16/12)) là một dự án riêng, KHÔNG thuộc repo `graduation` (thiệp tốt nghiệp). Owner muốn nó nằm ở repo của riêng nó và đã phản đối việc đưa vào `graduation`, nên đừng đẩy vào đó. Các quy tắc trong `AGENTS.md` của `graduation` (mỗi khách một trang, cổng ngày sinh, thông tin buổi lễ) không áp dụng ở đây, trừ khi owner nói khác.

## 1. Dự án là gì

- Owner muốn làm một tấm thiệp sinh nhật.
- Thiệp vừa là lời chúc sinh nhật vừa là lời tỏ tình.
- Thiệp kéo (`thiep.html`) đã có lá thư thật của owner, bản sửa gửi ngày 03/12 (thêm ý duyên số, khổ thơ "Sóng" của Xuân Quỳnh và đoạn "anh yêu em, rất nhiều"). Còn thiếu tên ký dưới lời chúc.
- Nhân vật: một cô gái (vẽ theo ảnh owner gửi trong chat) đứng giữa cảnh Đà Lạt, một tay ôm đoá hoa, tay kia ôm bé thỏ bông.

## 2. Hiện có gì

| File | Là gì |
|---|---|
| `phac-thao.html`, `phac-thao.gif` | Cảnh 01: hoàng hôn bên hồ giữa đồi thông, có LangBiang, nhà thờ, cẩm tú cầu, dã quỳ |
| `phac-thao-la-mozza.html`, `phac-thao-la-mozza.gif` | Cảnh 02: sân vườn quán La Mozza (nơi owner sẽ đi ăn) lúc hoàng hôn |
| `tools/ve-phac-thao.js` | Script vẽ ra cả hai file HTML. Toàn bộ hình là SVG sinh từ code |
| `tools/lam-gif.js` | Chụp 40 khung rồi ghép GIF bằng ffmpeg |
| `tools/chup.js` | Chụp tranh và cắt cận để tự kiểm tra bằng mắt |
| `tools/lay-font.js`, `tools/font-theu.css` | Tải và nhúng phông Charm đậm cho chữ thêu |
| `thiep.html` | Thiệp kéo: màn nhập mật mã, câu chuyện kéo dọc trời đổi từ rạng đông sang hoàng hôn, kết bằng GIF cảnh 02 và lời chúc |
| `tools/dung-thiep.js` | Script dựng `thiep.html`. Lời, mật mã, bảng màu trời nằm ở đầu file |
| `README.md` | Cách chạy và cấu trúc script |

Bản xem thử phác thảo (Artifact riêng tư của owner, gom cả hai cảnh): https://claude.ai/artifact/YFyfKscCgKZAHP9AshYnhV

Bản xem thử thiệp kéo (Artifact riêng tư của owner): https://claude.ai/artifact/BkX6n5V1ikW6odcqbjc9q8. Dựng lại bằng `node tools/dung-thiep.js <file-ra.html>` rồi đăng lên đúng đường dẫn này.

## 3. Owner đã chốt, đừng tự ý đổi

- Cô gái không vẽ mắt, chỉ có má hồng và nụ cười nhỏ. Ngày 01/12 owner cho vẽ thử nét mặt theo ảnh chân dung, xem xong bảo "thôi để không mặt đi". Code vẽ mặt vẫn giữ, tắt bằng `NET_MAT = false` đầu `tools/ve-phac-thao.js`. Ảnh chân dung không đưa vào repo.
- Tóc búi cao, mái thưa.
- Trang phục: đầm vàng bơ theo ảnh owner gửi ngày 01/12 (thay váy lụa xanh viền ren). Cổ tim, thân ôm phủ ren thêu hoa nhỏ, một vai bèo nhún, vai kia dây mảnh thắt nơ xanh, chân váy xoè chữ A có lớp voan mỏng phủ ngoài, dài trên gối.
- Một tay ôm đoá hoa, tay kia ôm bé thỏ bông Jellycat Franilla Luxe Bunny màu kem.
- Trong bó hoa không có gấu bông.
- Bé thỏ phải mềm và tròn. Bản viền lông chỏm nhọn với nét lông sẫm trên mặt bị chê "đáng sợ".
- Tai bên trái tranh thêu "Tặng Vê", tai bên phải tranh thêu "Minh Thư", chữ nghiêng thư pháp màu nâu vàng, đọc xuôi. Cổ thỏ đeo yếm.
- Cảnh 01 là hoàng hôn (đổi từ buổi sáng nhiều sương theo ảnh owner gửi).
- GIF: người đứng yên. Chỉ có gió thổi làm tóc, hoa, tai thỏ, ruy băng, cây cỏ động. Bản lắc cả người đã bị loại.
- Cảnh 02 phải theo ảnh thật của quán và nghiêng về hoàng hôn. Bản ban đêm bị chê tối.
- Trả lời owner bằng tiếng Việt, nêu kết luận trước, không dùng dấu gạch ngang dài.
- Thiệp là một câu chuyện kéo dọc: mỗi lần kéo xuống một khoảnh khắc chạy lên, trời đổi từ bình minh sang hoàng hôn, lời cuối gắn với GIF. Đây là ý của owner.
- Cô ấy sẽ mở thiệp ngay tại La Mozza, nên màn cuối dùng cảnh 02.
- Mật mã mở thiệp là 1314.
- Xưng hô trên thiệp: "anh" với "em" (owner đổi ngày 01/12, thay cho "tui" với "bà").
- Màn mở đầu ghi "Gửi Thư," (owner đổi từ "Gửi Vê" sang "Gửi Hoa", rồi ngày 01/12 sang "Gửi Thư"). Tên tab: "Thiệp gửi Thư".
- Tên ký dưới lời chúc: "Chồng em".
- Kéo tới cuối thiệp có cảnh bắn pháo hoa chúc mừng sinh nhật (owner nêu ý ngày 01/12).
- Nhạc: owner muốn ghép đoạn hợp của hai bài "Thanh Tâm" và "Cứ Thế", rồi bảo agent tự kiếm nhạc phù hợp. Agent không tải bài có bản quyền, và mạng chặn mọi kho nhạc miễn phí (Pixabay, archive.org, FMA, Incompetech, Musopen, Wikimedia), nên đã tự soạn nhạc hộp nhạc.
- Thư có hai bản. Bản ngắn chỉ gồm những câu quan trọng, hiện mặc định. Bản dài là nguyên lá thư. Kéo tới cuối có hai nút: đổi sang bản kia, hoặc xem lại từ đầu. Chữ thêu trên tai thỏ vẫn giữ "Tặng Vê" và "Minh Thư".
- Màn khoá: thay "Thiệp này có khoá" bằng nguyên câu "Hôm nay là 1 ngày đẹp trời anh rất thích em thấy thế nào" (ban đầu là "tui rất thích bà", đổi theo xưng hô mới). Ba chữ "thấy thế nào" là một phần của câu, không phải owner hỏi ý agent. Giữ nguyên từng chữ, không tách, không sửa, không nhận xét câu này khi owner không hỏi. Agent đã hiểu sai hai lần: lần đầu tách câu ra hai chỗ, lần sau cắt mất "thấy thế nào".
- Cảnh 02: bàn và người phải cân đối. Bản bàn nhỏ bằng một phần tư người đã bị chê.
- Lời cuối owner đề xuất: "Chúc mừng sinh nhật tình yêu đời mình". Agent có đưa bản nhẹ hơn ("người mình thương"), owner chưa chọn.

## 4. Agent tự chọn, owner chưa xác nhận

- Thiệp kéo: câu trên màn khoá ngắt thành ba dòng (sau "đẹp trời" và sau "thích em") cho vừa màn hình.
- Thiệp kéo: giữ dòng phụ "Nhập bốn số để mở thiệp" dưới bốn ô mật mã.
- Cảnh 02: bộ bàn ghế phóng 1,7 lần (hằng `BAN`) để mặt bàn cao ngang hông cô gái, dù và bàn dời sang trái 32 đơn vị, cô gái dời sang trái 24 đơn vị (`gaiX` 306). Ghế bên phải bị mép tranh cắt một phần.
- Thiệp kéo, cách bày lá thư: thêm "Gửi Thư," trên đoạn đầu. Đoạn đầu ở màn mở đầu, bảy đoạn giữa mỗi đoạn một màn kéo, câu hỏi "Vậy em có muốn..." đứng riêng, chữ to, không có tờ thư phía sau. Đoạn cuối gắn vào tờ tranh: "Và điều quan trọng nhất của ngày hôm nay:" là dòng dẫn nhỏ, "chúc mừng sinh nhật em, / tình yêu của đời anh." viết tay hai dòng.
- Thiệp kéo: mỗi đoạn bản dài nằm trên một tờ thư nền kem (không kính mờ) để đọc rõ trên mọi màu trời. Cả đoạn hiện cùng lúc với tờ thư. Bỏ năm nhãn thời điểm (Bình minh, Buổi sáng...) vì không khớp nội dung thư.
- Thiệp kéo: giữ nguyên chữ của owner, kể cả "kỉ niệm" viết i và dấu ngoặc thẳng quanh "một đời một kiếp". Không nhận xét hay góp ý nội dung thư khi owner không hỏi.
- Thiệp kéo: cô gái chỉ hiện ở màn cuối. Đoạn kéo chỉ có đồi thông, LangBiang, nhà thờ vẽ dạng bóng đổ. Mặt trời mọc bên phải, lặn bên trái cho khớp tờ tranh.
- Thiệp kéo: màn khoá dùng bàn phím số tự vẽ, không có nút "đồng ý" ở cuối để câu trả lời dành cho lúc gặp mặt.
- Trái và phải của tai thỏ tính theo hướng người xem tranh.
- Đầm vàng: bèo nhún đặt ở vai bên phải tranh, dây mảnh có nơ ở vai bên trái tranh, giữ đúng như ảnh mẫu. Vì bó hoa nằm bên phải nên bèo nhún bị bó hoa che gần hết. Nếu owner muốn thấy bèo nhún thì lật đầm (bèo sang vai bên trái tranh, nơ bị che).
- Đầm vàng: màu nền `#F7EBB4`, nơ `#4A6FB0`, lấy theo ảnh. Ren thêu vẽ thành các bông năm cánh nhỏ màu kem, không vẽ chi tiết hoa văn thật.
- Nét mặt khi bật `NET_MAT` (vẽ ở `netMat()` và `mat()`): mắt nâu sẫm, mí trên đậm, chân mày ngang mảnh dưới mái thưa, mũi một nét cong, môi hồng san hô. Hiện đang tắt.
- Bản ngắn (`THU_NGAN`): agent tự nhặt câu từ lá thư, chỉ viết hoa chữ đầu dòng. "21/10." và "1314" hiện to bằng chữ viết tay. Câu hỏi "Vậy em có muốn..." giống bản dài. Bản ngắn hiện chữ trên trời, không có tờ thư.
- Hai nút cuối thiệp: owner nói "chọn lại hoặc đọc bản dài", agent hiểu "chọn lại" là xem lại từ đầu. Nút chính "Đọc thư đầy đủ" (ở bản dài thì thành "Đọc bản ngắn"), nút phụ "Xem lại từ đầu". Bấm nút nào thì trang mờ đi, về đầu, rồi hiện lại từ màn mở đầu.
- Pháo hoa: màn cuối đổi sang trời chạng vạng (mặt trời lặn hẳn, sao hiện lên), các màn thư vẫn đi từ rạng đông tới hoàng hôn, câu hỏi cuối rơi đúng hoàng hôn. Pháo nổ ở khoảng trời phía trên tờ tranh và hai bên, nằm sau tờ tranh nên không che hình. Sáu quả đầu bắn dồn, sau đó thưa dần. Chỉ chạy khi màn cuối đang hiện, tắt nếu máy bật giảm chuyển động. Màu pháo lấy từ bảng màu tranh (vàng, hồng, xanh nhạt, kem, tím nhạt, cam).
- Màn cuối thu tờ tranh còn tối đa 340px, hạ xuống 17% màn hình để chừa trời cho pháo hoa.
- Nhạc tự soạn (`tools/lam-nhac.py`, ra `nhac/thu.mp3` và `nhac/sinh-nhat.mp3`): bản "lá thư" là giai điệu agent tự soạn, Rê trưởng, 76 nhịp mỗi phút, dài 2 phút 10 giây, lặp lại. Bản "sinh nhật" là Happy Birthday (giai điệu đã thuộc phạm vi công cộng) bằng hộp nhạc, nhịp 3/4, hai lượt, 39 giây. Agent không nghe được nên chỉ kiểm bằng số đo (không rè, giai điệu chiếm phần lớn năng lượng ở dải loa điện thoại). Owner cần nghe và duyệt.
- Cách phát: nhạc bắt đầu khi nhập đúng 1314 (lần bấm phím đầu tiên mở loa vì trình duyệt chỉ cho phát tiếng sau khi người xem bấm). Tới màn cuối thì chuyển sang bản sinh nhật, rời màn cuối thì quay về. Nút tắt bật nhạc ở góc trên bên phải. Rời ứng dụng thì nhạc tạm dừng. Trên iPhone có đặt chế độ phát để gạt im lặng vẫn nghe.
- Owner báo không nghe thấy nhạc (01/12, chưa rõ máy và trình duyệt). Agent thêm: phát mẫu rỗng và một thẻ audio im lặng ngay lần bấm phím đầu để mở loa iPhone, bấm bất kỳ đâu sẽ mở lại loa nếu còn bị chặn, sau 1,5 giây mà loa chưa chạy thì nút nhạc nhấp nháy mời bấm. Chưa xác nhận được trên máy thật.
- Lá thư bản 03/12 bày thành mười màn: đoạn đầu ở màn mở đầu, đoạn "Em từng hỏi anh..." cùng khổ thơ là một màn, đoạn "Đến nhà thơ..." là màn kế tiếp, đoạn cuối gắn vào tờ tranh. Khổ thơ hiện ở cả hai bản, chữ nghiêng, căn giữa, giữ nguyên bốn dòng, hiện chậm từng dòng.
- Bản ngắn: owner chê bản đầu quá ít thông tin (03/12). Bản hiện tại giữ đủ mạch từng màn, chỉ lược câu phụ, khoảng 3 tới 5 câu mỗi màn, vẫn nguyên văn. Màn 1314 có thêm câu giải nghĩa yī sān yī sì. Chữ bản ngắn thu còn khoảng 19px ở điện thoại để mọi màn dừng trước đỉnh núi (đo ở 390x844: chữ kết thúc trước 54% chiều cao). Owner chưa duyệt từng câu.
- Bản dài: owner báo có màn không hiện hết chữ (03/12). Nguyên nhân: từng câu hiện lần lượt chậm, khổ thơ tính độ trễ sai (dòng cuối gần 6 giây mới hiện), và lớp kính mờ (backdrop-filter) dễ làm Safari iPhone vẽ thiếu chữ. Đã sửa: cả đoạn hiện cùng tờ thư, khổ thơ hiện từng dòng nhưng xong trong khoảng 2 giây, tờ thư bỏ kính mờ và dùng nền kem đục hơn. Đã đo ở 390x844, 375x560, 360x640: mọi màn đủ chữ sau 2,5 giây. Chưa thử trên iPhone thật.
- Yếm: nền trắng, viền chỉ nâu vàng, đường may chấm, một trái tim nhỏ. Owner chưa nói màu và hoạ tiết thật.
- Mũi thỏ hồng và lớp lót tai màu kem: đoán theo dòng Luxe Bunny, chưa xem được ảnh sản phẩm.
- Phông chữ thêu: Charm đậm, chọn sau khi so 6 phông có dấu tiếng Việt với mẫu chữ owner gửi. Màu chỉ `#B5823A`.
- Cảnh 02: ảnh mẫu chụp ban ngày, tranh đổi sang hoàng hôn. Cô gái đứng bên trái, bàn ghế bên phải và hơi nhỏ vì nằm lùi phía sau.

## 5. Việc còn mở

1. Chờ owner xem lại cảnh 02 sau khi phóng bàn ghế cho cân với người.
2. Chờ owner duyệt các câu agent nhặt cho bản ngắn.
3. Nhạc: chờ owner nghe hai bản tự soạn. Nếu owner vẫn muốn đúng "Thanh Tâm" và "Cứ Thế" thì cần owner gửi file (mua hoặc tải từ tài khoản có quyền) và chỉ đoạn. Khi đó repo nên để private.
4. Agent chưa xem được GIF chạy liên tục, chỉ so được từng khung. Độ mượt do owner kiểm tra. Tương tự, thiệp kéo mới được chụp từng mốc ở cỡ 390x844, chưa thử trên điện thoại thật.
5. Chưa chốt cách đưa thiệp tới tay cô ấy (đường dẫn nào, mã QR hay gửi tin nhắn). Mật mã chỉ kiểm tra ngay trên trang nên không phải là bảo mật thật.
6. Trang công khai: https://bia3334.github.io/thiep/ (trước 16/12 là `.../thiep-sinh-nhat/`, link cũ đó đã chết vì Pages không tự chuyển khi đổi tên repo). Ngày 12/12 owner chọn cho Pages đăng từ nhánh `main` thay cho `thiep-keo`. Agent không đổi được vì API Pages bị proxy chặn, owner tự đổi ở Settings, Pages. Từ đó, sửa xong trên `thiep-keo` phải merge vào `main` thì trang thật mới đổi. Muốn biết Pages đang đăng từ nhánh nào: `gh api repos/bia3334/thiep/deployments` (trường `ref`). Mạng của phiên cloud không vào được github.io. Trang và repo công khai: ai có đường dẫn cũng đọc được thư và thấy mật mã trong code.

## 6. Làm việc với script

```
node tools/ve-phac-thao.js                                    # vẽ lại mọi tờ tranh
node tools/lam-gif.js 540 40 sinh-nhat/phac-thao              # GIF cảnh 01
node tools/lam-gif.js 540 40 sinh-nhat/phac-thao-la-mozza     # GIF cảnh 02
node tools/lam-gif.js 540 40 giang-sinh/phac-thao-duc-ba      # GIF cảnh 03
node tools/chup.js sinh-nhat/phac-thao-la-mozza               # chụp để soi, ảnh ra thư mục kiem-tra/
node tools/chup.js sinh-nhat/phac-thao 1300                   # chụp lúc gió mạnh
node tools/dung-thiep.js sinh-nhat                            # dựng lại sinh-nhat/index.html
node tools/dung-thiep.js giang-sinh                           # dựng lại giang-sinh/index.html
python tools/lam-nhac.py giang-sinh                           # nhạc thiệp giáng sinh
```

Máy owner (Windows) không có playwright đủ bộ. Đã chạy được bằng `playwright-core` và Edge có sẵn: cài `playwright-core` vào một thư mục tạm, đặt `NODE_PATH` trỏ tới `node_modules` của nó và `PW_KENH=msedge`.

```
```

Thiệp kéo (`tools/dung-thiep.js`):

- Sửa lời ở khối "NỘI DUNG" đầu file. Lá thư nằm ở mảng `THU`, mỗi phần tử một màn: chuỗi là một đoạn văn, `{ doan, tho }` là đoạn văn kèm khổ thơ. `LOI_DAN` và `LOI_CUOI` phải ghép lại đúng bằng đoạn cuối của `THU`, script báo lỗi nếu lệch. Câu được tách tự động sau dấu chấm, chấm hỏi, chấm than.
- Màu trời: bảy mốc gốc ở `MOC_MAU`, script tự chia đều cho màn mở đầu và các màn thư. Màn cuối dùng riêng mốc `DEM` (chạng vạng, có `sao: 1` để hiện sao).
- Nhạc: chạy `python3 tools/lam-nhac.py` (cần numpy, ffmpeg có libmp3lame) rồi `node tools/dung-thiep.js`. Nốt nhạc viết thẳng trong script dạng (số MIDI, số phách). Thiếu thư mục `nhac/` thì thiệp vẫn dựng được, chỉ không có nhạc. Nhạc làm thiệp nặng thêm khoảng 2 MB.
- Pháo hoa vẽ bằng canvas `#phao-hoa` (z-index 0, sau tờ tranh), bật tắt theo việc màn cuối vào hay ra khỏi vùng giữa màn hình. Thêm hay bớt đoạn thư không cần sửa bảng màu.
- Mặt trời đi sau tờ thư nên không làm chữ khó đọc. Đoạn một câu không có tờ thư, đổi vị trí của nó thì chụp lại để soi.
- `.doan` dùng `word-break: keep-all` để cụm chữ Hán (一三一四, 一生一世) không bị ngắt giữa dòng.
- Làm lại GIF cảnh 02 xong phải chạy lại `dung-thiep.js` vì GIF được nhúng thẳng vào `thiep.html`.

Những điều dễ vấp:

- Mỗi cảnh khai trong hằng `CANH` (hàm vẽ, vị trí cô gái `gaiX`, lớp phủ màu, chữ đi kèm). Cô gái, bó hoa, thỏ dùng chung cho mọi cảnh: `coGai()`, `boHoa()`, `thoSau()` và `thoTruoc()`.
- Bộ bàn ghế cảnh 02 vẽ ở cỡ gốc quanh điểm (716, 1194) rồi phóng bằng hằng `BAN` (`x`, `y` là chỗ chân bàn chạm đất, `k` là độ phóng). Muốn bàn to nhỏ hay xa gần thì sửa `BAN`, đừng sửa toạ độ trong `banAn()` và `gheSat()`.
- Hạt giống ngẫu nhiên được đặt lại trước mỗi cảnh. Thêm một lời gọi `R()` vào hàm dùng chung sẽ làm xê dịch cây cỏ của cả hai cảnh. Tham số chỉ dành cho chuyển động thì dùng `R2()`.
- Đầm vẽ ở `vayVang()`, bèo nhún vai ở `beoVai()` vẽ sau cánh tay phải. Màu đầm và nơ nằm ở hằng `DAM`. Hai hàm này không gọi `R()`.
- Thứ tự vẽ quyết định cái gì che cái gì. Lỗi từng gặp: cánh tay vẽ trước váy nên bị váy che mất. Thỏ vẽ hai lớp vì cánh tay nằm xen giữa.
- Chuyển động: bọc hình bằng `lac(hình, ox, oy, biênĐộ, lệchPha)`. Vật mọc từ dưới lên dùng biên độ dương, vật rủ từ trên xuống (tai thỏ, ruy băng, tóc) dùng biên độ âm thì cùng tạt về bên phải. Chu kỳ chỉ 4 giây hoặc 2 giây để GIF lặp liền mạch.
- Chuyển động chỉ chạy khi thẻ `<svg>` có lớp `dong`. Trang HTML để tĩnh vì bộ lọc làm rung nét và hạt giấy phủ cả tranh, vẽ lại mỗi khung hình sẽ nặng máy.
- Bản xem thử trên Artifact chỉ nhúng một SVG (cảnh mới nhất), cảnh còn lại hiện bằng GIF, vì hai SVG trong một trang sẽ trùng `id`.
- Chữ trên trang chỉ dùng tiếng Việt. Không đưa ảnh chụp thật vào repo.

## 7. Bài học từ những lần bị chê

- Bó hoa bản đầu thưa và hở giấy. Phải vẽ đầy, đủ loại hoa như bó thật, hồng vẽ cánh xếp lớp.
- Muốn lông xù thì dùng múi bông tròn và quầng mờ, không dùng chỏm nhọn.
- Chữ chạy dọc theo vật nghiêng phải kiểm tra chiều đọc ở cả hai bên.
- Owner nói "đung đưa" nhưng ý là cảnh vật động theo gió, người đứng yên. Nên hỏi lại cái gì động trước khi làm.
- Dựng cảnh một địa điểm thật theo mô tả bằng chữ cho ra kết quả không giống. Xin owner ảnh thật ngay từ đầu.
- Mỗi lần đổi xong đều chụp lại và soi bằng mắt trước khi gửi.

## 8. Giới hạn môi trường đã gặp

- Phiên cloud không tự tạo được repo GitHub. Repo này do owner tạo trống rồi gắn vào phiên.
- Mạng chặn Facebook, trang Jellycat và hầu hết trang ngoài. Google Fonts thì vào được.
- Ngày 24/11 owner duyệt một môi trường cloud tên `graduation` cho phép `www.bsa.com.vn` và `layen.vn`, nhưng lệnh tải trang vẫn bị lớp kiểm duyệt của phiên từ chối. Cách chắc ăn nhất để có hình tham khảo là nhờ owner gửi ảnh vào chat.
- Ảnh owner gửi trong chat không nằm trong repo nên phiên mới không thấy. Những gì đã dùng từ ảnh:
  - Bó hoa: lily xanh kép, hồng kem, hồng môn xanh, lily trắng, tulip trắng, hoa sao xanh nhỏ, hạt đá đính, giấy gói trắng có ren, ruy băng xanh nhạt.
  - Chữ thêu mẫu: kiểu nghiêng thư pháp, màu nâu vàng.
  - Ảnh hoàng hôn Đà Lạt: trời cam rực nhiều tầng mây, núi và thông in bóng tím sẫm.
  - Ảnh La Mozza: ngồi ngoài vườn dưới tán dù vải kem khung gỗ, nền sỏi, bàn bát giác mặt đá trắng chân sắt uốn, ghế sắt đen lưng mắt cáo nệm kem viền đen, hàng cây rậm xen hoa tím, bờ đá hộc bên trái, cây tùng bên phải, lá to ở góc dưới phải, nhìn ra khu biệt thự trắng trên đồi thông.

## 9. Lịch sử

| Ngày | Việc |
|---|---|
| 22/11 | Phác thảo số 01: cô gái ôm hoa giữa Đà Lạt buổi sáng, hai phương án váy |
| 22/11 | Sửa cẳng tay bị váy che mất |
| 22/11 | Vẽ lại bó hoa cho đầy và sát bó thật |
| 22/11 | Chốt váy lụa xanh, tay còn lại ôm bé thỏ Franilla |
| 22/11 | Thỏ lông xù hơn, hai tai thêu chữ, cổ đeo yếm |
| 22/11 | Vẽ lại thỏ cho mềm và tròn |
| 22/11 | Đổi cảnh 01 sang hoàng hôn, sửa chữ thêu tai trái bị ngược |
| 22/11 | Thêm GIF, sau đó đổi thành người đứng yên và chỉ có gió thổi |
| 24/11 | Thêm cảnh 02 La Mozza (bản đầu dựng theo mô tả, lúc lên đèn) |
| 24/11 | Cảnh 02 sáng hơn, ngả về hoàng hôn |
| 24/11 | Vẽ lại cảnh 02 theo ảnh chụp thật của quán |
| 24/11 | Viết nhật ký này, thêm script chụp kiểm tra |
| 24/11 | Owner tạo repo `bia3334/thiep` (đổi tên từ `thiep-sinh-nhat` ngày 16/12), đẩy toàn bộ lịch sử lên nhánh `main` |
| 16/12 | Repo giữ nhiều thiệp: dời thiệp sinh nhật vào `sinh-nhat/`, tách lời từng thiệp ra `tools/thiep/`, trang gốc thành danh sách, `thiep.html` chuyển hướng sang `sinh-nhat/` |
| 16/12 | Thiệp giáng sinh bản nháp: nền Sài Gòn, cảnh 03 hai người nắm tay trước Nhà thờ Đức Bà, hiệu ứng theo từng đoạn thư, nhạc Đêm thánh vô cùng và Jingle Bells |
| 19/12 | Owner muốn mọi hiệu ứng mang phong cách vẽ của tranh cuối: thay hình phát sáng trong shader bằng hình vẽ SVG (`tools/ve-hieu-ung.js`), nền không khí đổi sang đèn chấm gọn, mây màu nước, tuyết chấm, hạt giấy |
| 19/12 | Thêm đoạn thư mới của owner ("Và điều anh luôn muốn nói với em là...") trước lời cảm ơn, agent sửa câu chữ, owner duyệt. Năm câu: tim, anh, hoa nở, bình minh, hai người nắm tay |
| 19/12 | Owner thấy hai màn nhập mật mã giống nhau: mỗi thiệp một kiểu trang trí (`tools/ve-cong.js`). Sinh nhật: dây cờ đuôi nheo, bóng bay, đồi thông Đà Lạt lúc hoàng hôn, chấm mật mã là bốn cây nến bật lửa. Giáng sinh: dây đèn, trăng, tuyết rơi, Nhà thờ Đức Bà, cây thông, chậu trạng nguyên, chấm mật mã là bốn quả châu sáng màu. Màn thấp thì phím nhỏ lại để không đè trang trí |
| 19/12 | Bàn phím mật mã cũng khác nhau: sinh nhật là phím tròn màu pastel viền mực như viên kẹo, giáng sinh là phím viền vàng có tuyết phủ trên đỉnh; số viết bằng phông Charm |
| 24/11 | Owner chốt ý thiệp kéo vừa chúc sinh nhật vừa tỏ tình, mở tại La Mozza, mật mã 1314. Dựng bản khung `thiep.html` với chữ giữ chỗ |
| 24/11 | Thiệp kéo: đổi thành "Gửi Hoa", màn khoá ghi "Hôm nay là", đưa câu của owner vào lời mở đầu và lời tỏ tình. Cảnh 02: phóng bàn ghế cho cân với người, làm lại GIF |
| 24/11 | Màn khoá ghi nguyên câu của owner, bỏ cách tách câu ra hai chỗ |
| 24/11 | Màn khoá: bổ sung "thấy thế nào" cho đủ câu của owner |
| 01/12 | Đổi xưng hô sang anh với em. Thay váy lụa xanh bằng đầm vàng bơ theo ảnh owner gửi, làm lại hai GIF |
| 01/12 | Đưa nguyên văn lá thư của owner vào thiệp kéo: tám màn thư, câu hỏi đứng riêng, lời chúc cuối trên tờ tranh |
| 01/12 | Vẽ thử nét mặt cô gái theo ảnh owner gửi (mắt, chân mày, mũi, môi), có công tắc `NET_MAT` để quay về mặt cũ. Làm lại hai GIF |
| 01/12 | Tắt nét mặt theo ý owner. Thư làm hai bản, bản ngắn mặc định, hai nút cuối thiệp. Đổi thành "Gửi Thư", ký "Chồng em". Làm lại hai GIF |
| 01/12 | Màn cuối: trời chạng vạng có sao và pháo hoa sau tờ tranh |
| 01/12 | Thêm index.html và .nojekyll để owner bật GitHub Pages xem thử |
| 01/12 | Tự soạn nhạc hộp nhạc (bản lá thư và Happy Birthday), nhúng vào thiệp, chuyển bài ở màn pháo hoa, nút tắt nhạc |
| 01/12 | Owner không nghe thấy nhạc: thêm các bước mở loa cho iPhone và nút nhạc nhấp nháy khi loa bị chặn |
| 03/12 | Thay lá thư bằng bản owner sửa: thêm khổ thơ "Sóng", đoạn duyên số và đoạn "anh yêu em, rất nhiều", cập nhật bản ngắn |
| 03/12 | Bản ngắn thêm ý theo góp ý của owner (quá ít thông tin), thu cỡ chữ cho vừa màn hình |
| 03/12 | Sửa bản dài không hiện hết chữ: cả đoạn hiện cùng tờ thư, sửa độ trễ khổ thơ, bỏ kính mờ |
| 12/12 | Owner bảo merge PR #1 (nhánh `thiep-keo`) vào `main` |
| 12/12 | Owner chọn cho GitHub Pages đăng từ `main` |

## 10. Thiệp giáng sinh (`giang-sinh/`, bắt đầu 16/12)

Owner chốt (16/12):

- Repo giữ mọi thiệp hiện tại và sau này, mỗi thiệp một thư mục, trang gốc là danh sách thiệp.
- Thiệp mới gửi Thư, kiểu thiệp kéo có thư như thiệp sinh nhật. Khung cảnh giáng sinh ở Việt Nam: Nhà thờ Đức Bà Sài Gòn.
- Tranh vẽ theo ảnh owner gửi ngày 16/12 (ảnh không đưa vào repo): hai người nắm tay nhau, nhà thờ chỉ là nền. Thư mặc đầm vàng như ảnh. Anh: tóc nâu, kính gọng kim loại mảnh, áo len cổ tròn màu kem dài tay, quần trắng.
- Mặt anh không vẽ mắt, giữ kính, cùng kiểu với cô gái.
- Hiệu ứng chạy theo lời thư: đọc tới đoạn nào thì trời động theo hình ảnh của đoạn đó. Ví dụ của owner: câu "Anh rất yêu em, như làn gió nhẹ thoảng qua mang theo hương đất sau cơn mưa" thì có cơn gió thổi qua.
- Owner nhờ agent viết nháp lá thư.

Agent tự chọn, owner chưa duyệt:

- Toàn bộ lá thư là bản nháp của agent, trừ câu về làn gió (của owner, agent sửa "làng gió" thành "làn gió"). Sáu đoạn, mỗi đoạn một hiệu ứng: gió (lá và vệt gió bay ngang), đèn phố sáng dần (đốm sáng lung linh), sao băng, chuông nhà thờ (vòng sóng lan từ hai tháp, nốt nhạc bay lên), trái tim bay lên, tuyết giả rơi ở màn cuối. Tuyết giả vì đêm Noel người Sài Gòn hay xịt tuyết ngoài phố.
- Mật mã tạm `2412`. Câu màn khoá tạm "Sài Gòn lên đèn rồi / mình đi chơi Noel nha em". Lời chúc cuối "Giáng sinh an lành, / em yêu của anh.", ký "Chồng em". Tên tab "Giáng sinh gửi Thư". Thư chỉ có một bản, không có bản ngắn.
- Trời đi từ hoàng hôn sang đêm Noel, mặt trời lặn bên trái ở màn đầu. Đèn trên nền (cửa sổ, dây đèn, ông sao) sáng dần theo độ tối của trời. Chữ nằm thẳng trên trời (câu một dòng, "Kéo xuống nha") đổi sang màu sáng.
- Cảnh 03 (`giang-sinh/phac-thao-duc-ba`): nhà thờ gạch đỏ hai tháp mái tôn xám xanh, cửa sổ hoa hồng, ba cửa vòm sáng đèn, tượng Đức Mẹ trắng, cây thông Noel bên trái, dây đèn nhiều màu, hai chậu trạng nguyên, nhà cao tầng phía xa (có Bitexco, Landmark 81), trăng non. Cô gái không cầm hoa và bé thỏ vì hai người nắm tay.
- Nhạc: "Đêm thánh vô cùng" (Stille Nacht, Gruber 1818) lúc đọc thư, "Jingle Bells" (Pierpont 1857) ở màn cuối, cả hai đã thuộc phạm vi công cộng, hộp nhạc tự tổng hợp. Agent không nghe được, owner cần nghe thử.
- Trang danh sách ở gốc liệt kê cả hai thiệp.

Owner chốt thêm (16/12, sau bản nháp):

- Lá thư là của owner (thay bản nháp). Agent chỉ thêm dấu câu, chia đoạn, đổi số thành chữ. Owner duyệt các sửa: "đấu tranh với chính mình để làm những việc không muốn làm"; "bất an về chuyện cũ của anh"; câu "Anh đã từng nói với em, anh đã gác lại những câu chuyện cũ, còn những câu chuyện hiện tại và tương lai, anh sẽ đứng ra giải quyết."; thêm câu "Giáng sinh này, và những giáng sinh sau nữa, anh chỉ muốn ở bên em." trước lời cảm ơn. Câu "Đúng ngày lúc em cũng thấy cô đơn" giữ nguyên vì owner chưa duyệt sửa.
- Mỗi câu, mỗi dòng thơ một hiệu ứng riêng. Thiệp tự cuộn, người xem chỉ đọc. Mỗi câu một dòng, không định dạng thơ.
- Thân thư dùng phông Charm nét thường (nhúng sẵn).
- Bỏ dãy phố Sài Gòn ở các màn thư (`NEN = 'troi'`), nhà thờ chỉ còn trong tranh cuối.
- Hiệu ứng là nền ánh sáng WebGL (đốm nhoè, cực quang, mưa, tuyết, vầng sáng, sóng lan) cộng một hình phát sáng cho hình ảnh của câu: lữ khách, bướm, hoa, lá, giọt nước mắt, chuông, trăng, ô, đèn trời, mặt trời; các câu đầu là hình người (anh, em). Bỏ sao xoáy và lấp lánh. Bảng `CANH` trong `tools/dung-thiep.js`.
- Câu giọt nước mắt đứng riêng một màn.

Owner chốt (19/12): mọi hiệu ứng mang phong cách vẽ của tờ tranh cuối.

- Hình của từng câu không còn là hình phát sáng trong shader mà là hình vẽ SVG ở `tools/ve-hieu-ung.js`: nét mực `INK`, tô phẳng, bộ lọc nét rung, vệt loang và hạt giấy như tranh. Anh và em là chính hàm vẽ của tranh (`coTrai()`, `coGai('nam-tay')`), đứng như trong tranh: em bên trái, anh bên phải, tới câu "gặp nhau" thì đi lại nắm tay.
- Shader chỉ còn vẽ không khí: đèn nhỏ chấm gọn có quầng nhạt như dây đèn trong tranh (thay đốm nhoè), mây màu nước có mép đậm (thay cực quang), tuyết chấm trắng, hạt giấy phủ nhẹ. Máy không có WebGL vẫn thấy hình vẽ.
- Chuyển động của hình chỉ dùng transform và opacity từng mảnh; nét rung tính một lần lúc hình hiện. Thử ở máy giả lập CPU chậm 4 lần vẫn 60 khung hình mỗi giây.
- Agent tự chọn, owner chưa duyệt: chuông vàng thắt nơ đỏ có lá nhựa ruồi, ô đỏ che hai người, đèn trời giấy cam, mặt trời bình minh nhô lên ở dưới khoảng trời trống (trước đây nằm sát mép dưới màn hình), lữ khách là anh xách đèn lồng.

Việc còn mở:

1. Owner duyệt mật mã (vẫn tạm `2412`). Câu màn khoá owner chốt: "Giáng sinh này / thật may mắn khi có em".
2. Owner xem tranh hai người: dáng anh còn cứng, có thể cần chỉnh theo ý owner.
3. Trang gốc trước đây chuyển thẳng tới thiệp sinh nhật, giờ là danh sách có cả thiệp giáng sinh. Ai mở đường dẫn gốc sẽ thấy cả hai thiệp. Đường dẫn cũ `.../thiep.html` vẫn vào thẳng thiệp sinh nhật.
4. Chưa thử trên điện thoại thật. Đã chụp ở 390x844: đủ sáu hiệu ứng, không lỗi console.
5. Thay đổi ở nhánh `giang-sinh`, PR #3 vào `main`. GitHub Pages đăng từ `main`, nên gộp PR là trang công khai đổi ngay.
