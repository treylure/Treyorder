# Một máy chạy AI cho nhiều shop

Dành cho Mac mini M4 16 GB. Tất cả agent dùng chung một model, mã lo phần chắc chắn nên model làm rất ít.

## Vì sao máy yếu vẫn chạy mượt
1. Mã lo phần chắc chắn: hiểu số tiền, tìm món, ghép bộ, tính tiền, viết câu trả lời từ thông tin thật của món. Phần này nằm ở `../chot/nao.js`, trang và máy chủ dùng chung.
2. Chọn món thì model chỉ chọn **một chữ cái**, ví dụ "món C", và cho biết nó chắc bao nhiêu. Không chắc thì agent đưa vài món gần nhất và hỏi lại, không đoán bừa.
3. Danh sách món của từng shop được đọc sẵn lúc máy rảnh, khách hỏi thì chỉ đọc thêm câu của khách.
4. Mỗi lần khởi động, model phải làm một bài thi nhỏ có đáp án. Trượt phần nào thì phần đó để mã làm.
5. Câu đã hỏi rồi thì lấy lại câu trả lời cũ. Khách luôn được trả lời trước chủ shop.
6. Model tắt, bận hay hỏng thì agent vẫn trả lời bằng mã. Bật `DU_PHONG=claude` thì nhờ Claude trước.

Món mới thêm là agent dùng được ngay, không phải dạy lại. Điều quan trọng nhất là **mô tả món**: một hai câu nói món dùng vào việc gì, hợp với ai. Món không có mô tả thì agent chỉ tìm được theo tên.

## Số đo ngày 2026-12-30
Đo thật với `Qwen3.5-4B` bản Q4_K_M trên máy 4 nhân, không có card đồ hoạ. Mỗi câu có đáp án ghi trước:

| | Cách cũ, 4B | Cách mới, không model | Cách mới, 4B |
|---|---|---|---|
| 6 shop dùng lúc viết mã, 44 câu | chưa đo | 43 đúng | 44 đúng, 0,4 giây |
| 5 shop lạ, 41 câu | chưa đo | 25 đúng | 34 đúng, 0,4 giây |
| Tiệm sách 28 món, lạ hoàn toàn, 16 câu | 9 đúng, 16 giây | 7 đúng | 13 đúng, 1,2 giây |

"Đúng" là món đầu tiên agent đưa ra nằm trong đáp án. Shop trên 16 món phải chọn kệ trước rồi mới chọn món nên chậm hơn và sai nhiều hơn. Câu bóng gió vẫn có lúc sai.

Mức thấp nhất nên dùng là **bản 4B**. Bản 2B nhanh hơn nhưng sai nhiều hơn, bản 0.8B thi trượt nên máy tự bỏ qua. Bản 9B viết câu mở bài hay hơn, còn chọn món thì 4B là đủ.

Giả lập tải (`node do-tai.mjs`, lấy tốc độ đọc 229 và viết 21 token mỗi giây): 4 shop, mỗi shop 60 khách một giờ, 95% khách chờ dưới 1 giây, máy bận khoảng 4%. Giả lập này coi như danh sách món của mọi shop đều còn nhớ sẵn. **Chưa đo trên Mac thật.** Dựng video và nhìn ảnh không nằm trong số này.

### Model lớn xem lại ảnh khó

Mắt nhỏ trong trình duyệt xem ảnh trước. Khi nó chắc dưới 80%, trang gửi bản thu nhỏ (cạnh dài 448 điểm) tới máy chủ cho model 4B xem lại. Ảnh không ghi ra đĩa, không gửi cho AI bên ngoài, kể cả khi bật dự phòng.

- `chay-local.sh` tự tải thêm phần nhìn ảnh, khoảng 0,7 GB. Máy dưới 15 GB RAM thì bỏ qua. Ép bật `MAT=1`, tắt `MAT=0`. Dùng tệp có sẵn thì đặt `TEP_MODEL` và `TEP_MAT`. Ollama thì bản `qwen3.5:4b` đã kèm phần này (chưa chạy thử ở đây).
- Lúc khởi động model thi 3 ảnh. Sai một ảnh hoặc quá 10 giây mỗi ảnh thì phần này tự tắt, trang dùng mắt nhỏ như cũ.
- Khách gửi tối đa 6 ảnh khó một phút. Ảnh xếp sau câu hỏi chữ.
- Đo trên ảnh chưa dạy: ảnh mắt nhỏ chắc dưới 50%, model đúng 33/55, mắt nhỏ 19/55. Ảnh chắc 50 tới 80%, model đúng 25/32, mắt nhỏ 15/32. Máy thử 4 nhân không có card đồ hoạ mất khoảng 13 giây mỗi ảnh khi chạy hai ảnh cùng lúc. Chưa đo trên Mac thật.

## Chạy một lệnh
1. Cài Node 20 trở lên từ nodejs.org, rồi `brew install llama.cpp`.
2. Tạo tệp shop như bước 3 bên dưới.
3. `bash chay-local.sh`. Lệnh tự xem máy có bao nhiêu RAM, tải model 4B khoảng 2,7 GB ở lần đầu, bật model rồi bật máy chủ. Chỉ muốn thử model: `bash chay-local.sh thu`. Có sẵn tệp model thì thêm `TEP_MODEL=đường-dẫn.gguf`. Không có llama-server thì lệnh dùng Ollama.

Đã chạy trọn lệnh này với model thật trên máy Linux 16 GB, 4 nhân, không card đồ hoạ. Chưa chạy trên Mac.

## Khách ra lệnh
Mã đọc trước. Câu lạ mà giỏ đang có món thì 4B đoán khách muốn lấy, bỏ, xem giỏ, đặt hay hỏi. Đo ngày 2026-12-31, 48 câu có đáp án ghi trước: bắt 4B chọn một chữ cái thì đúng 24, cho viết tên việc thì đúng 41. Mỗi câu khoảng 2,5 giây trên máy 4 nhân không card đồ hoạ. Đặt hàng luôn hỏi lại chỗ nhận và chờ khách xác nhận.

## Cài từng bước
1. Muốn dùng Ollama: cài từ ollama.com, thêm Node 20 trở lên từ nodejs.org.
2. Tải model: `ollama pull qwen3.5:4b`. Tên này lấy theo cách đặt tên của Ollama, nếu báo không có thì xem lại trên ollama.com/library.
3. Trong thư mục này, tạo `shop/ten-shop.json` cho từng shop:
```json
{"id":"ten-shop","khoa":"mật khẩu riêng từ 16 ký tự","trang":["https://trang-cua-shop.vn"],
 "ten":"Tên shop","phi":30000,"mien":500000,"luat":"Phí giao 30.000đ, đơn từ 500.000đ được miễn phí giao. Giao trong 2 đến 4 ngày.",
 "hang":[{"id":"ao","ten":"Áo thun trắng","gia":159000,"loai":"Quần áo","size":["S","M","L"],"mo":"Áo thun trơn.","tt":["Cotton 100%"]}],
 "ton":{"ao":12},"don":[]}
```
4. Thử chất lượng: `node thu-chat-luong.mjs`. Xem điểm bài thi và đọc 12 câu trả lời rồi hãy mở cho khách.
5. Chạy: `node may.mjs`. Mặc định cổng 8080, chỉ mở trong máy. Muốn khách bên ngoài dùng thì cần đường hầm HTTPS, ví dụ Cloudflare Tunnel, kèm `SAU_DUONG_HAM=1`.

## Đường gọi
- `POST /ten-shop/hoi` `{"cau":"Phối đồ đi biển, có 1 triệu"}`: khách hỏi. Gửi kèm `phieu`, `truoc`, `da` (món đang hiện) thì khách nói "bộ khác", "rẻ hơn", "lấy cả bộ" là hiểu. Mỗi người tối đa 20 câu mỗi phút.
- `POST /ten-shop/lenh` `{"cau":"nến thôi khỏi lấy"}`: đoán việc khách muốn làm, trả `them`, `bo`, `xem`, `dat`, `tim`, `hoi`, `khac`, hoặc để trống khi model tắt.
- `POST /ten-shop/quan-ly`: việc quản lý soạn sẵn. Cần đầu mục `x-khoa`.
- `POST /ten-shop/agent` `{"agent":"bai","mon":"ao"}`: gian, bai, video, mkt, qc, bt, và `hieu` để đọc ý tin nhắn của chủ shop. Cần `x-khoa`.
- `POST /ten-shop/so-lieu`: bao nhiêu câu do mã, trí nhớ, model trả lời. Cần `x-khoa`.

## Đổi model
- `AI_MODEL=tên` đổi model Ollama. Mặc định là `qwen3.5:4b`. Máy chủ khác theo kiểu OpenAI: `AI_KIEU=openai AI_URL=http://127.0.0.1:1234/v1 AI_MODEL=tên`.
- Nhiều shop chung một máy thì nên dùng `llama-server` của llama.cpp, vì nó nhớ sẵn được danh sách món của nhiều shop cùng lúc: `llama-server -m qwen3.5-4b-q4_k_m.gguf --port 8081 -c 16384 -np 4 --cache-ram 3072`, rồi `AI_KIEU=openai AI_URL=http://127.0.0.1:8081/v1 node may.mjs`. Ollama dễ cài hơn nhưng đổi shop liên tục thì có thể phải đọc lại danh sách, khách chờ thêm vài giây. Hai cách này chưa chạy thử trên Mac.
- `DU_PHONG=claude` để Claude Haiku đỡ khi máy quá bận: `npm i @anthropic-ai/sdk`, đặt khoá API trong biến môi trường, không ghi vào tệp. `TRAN_NGAY=300` là số lần tối đa mỗi shop mỗi ngày. Bật thì câu hỏi của khách sẽ được gửi sang Anthropic, cần báo cho khách. Phần này chưa chạy thử với khoá thật.

## Chưa có
Lưu đơn vào cơ sở dữ liệu, đăng nhập, thanh toán. Đơn và số hàng còn đọc một lần từ tệp shop lúc khởi động.

Kiểm tra mã: `node --test kiem-tra.mjs`.

## Quy trình theo ngành
Quy trình nằm ở `../chot/nganh.js`, chỉ có dữ liệu và luật, không cần AI. Máy chủ đã nạp sẵn (`NGANH` trong `nao.mjs`). Muốn thêm ngành thì thêm một mục vào `MAU`. 
## Khách gọi món bằng điện thoại
1. Chạy `NGHE=0.0.0.0 node may.mjs` trên máy của quán. Không có `NGHE` thì chỉ máy đó mở được.
2. Trên máy của quán mở `http://<địa chỉ máy trong wifi>:8080/ten-shop/`, vào Chủ shop, Quầy, nhập khoá chủ shop, rồi điền tài khoản nhận tiền.
3. Mục "Mã QR đặt ở từng bàn" có mã cho mỗi bàn. Khách nối wifi của quán, quét mã rồi nhắn agent.

Gọi món và tính tiền chạy bằng mã, không cần AI. Phiếu cất ở `shop/ten-shop.phieu`, có tên và số điện thoại khách đặt giao hàng, nên đừng chia sẻ tệp này. Muốn khách ở ngoài wifi vào được thì đặt sau đường hầm có https.
Màn hình quán in bằng hộp in của trình duyệt. Muốn in thẳng không hỏi thì mở Chrome với `--kiosk-printing` và chọn sẵn máy in bill. Chưa nối phần dưới thì quán tự xem tiền về rồi bấm xác nhận.

## Tự báo khi tiền về
1. Máy chủ phải có địa chỉ https (xem phần tên miền ở dưới).
2. Mở tài khoản SePay, nối tài khoản ngân hàng của shop. Xem ngân hàng được nối và giá trên trang của họ.
3. Trong trang chủ shop, vào Quầy tại quán, mở "Tự báo khi tiền về", chép địa chỉ và khoá.
4. Ở SePay tạo webhook: dán địa chỉ, chọn chỉ tiền vào, kiểu xác thực API Key, dán khoá.
5. Chuyển thử 2.000đ cho một đơn thật rồi xem phiếu có tự đổi không.

Mỗi đơn có mã `CHOT` và 8 ký tự trong nội dung chuyển khoản. Đủ tiền thì phiếu tự thành đã trả. Thiếu thì báo còn thiếu bao nhiêu. Không khớp đơn nào thì hiện riêng để chủ shop xem. Mỗi giao dịch chỉ tính một lần. Máy chủ không giữ số dư tài khoản.

## Mỗi shop một web riêng
Muốn cài nhanh trên máy chủ thuê thì dùng bộ cài một lệnh ở `../cai-dat/HUONG-DAN.md`. Phần dưới là cách làm tay.

Cần một tên miền, ví dụ `chot.vn`, và một máy có địa chỉ IP công khai.

1. Ở nơi mua tên miền, trỏ `@` và `*` (loại A) về IP của máy.
2. Chạy `MIEN=chot.vn MO_SHOP=1 SAU_CADDY=1 node may.mjs`. Bỏ `MO_SHOP=1` nếu chưa muốn ai cũng tự mở shop được.
3. Cài Caddy để có https cho cả tên miền phụ lẫn tên miền riêng của từng shop. Tệp `Caddyfile`:

```
{
	on_demand_tls {
		ask http://127.0.0.1:8080/hoi-mien
	}
}
https:// {
	tls {
		on_demand
	}
	reverse_proxy 127.0.0.1:8080
}
```

- `chot.vn`: trang chung. Có shop nào bày hàng thì khách mua được hàng của mọi shop ở đây, giỏ tự tách mỗi shop một đơn, tiền về thẳng từng shop. Chưa shop nào có hàng thì hiện chỗ mở shop.
- `chot.vn/ban-hang`: danh sách shop và chỗ mở shop. Mỗi người mở tối đa 3 shop một ngày.
- `ten-shop.chot.vn/quay`: Quầy riêng cho nhân viên, mở bằng khoá chủ shop.
- `ten-shop.chot.vn`: web của shop. Chủ shop vào bằng `ten-shop.chot.vn/?chu=1` và khoá nhận lúc mở shop. Mất khoá thì xem trong `shop/ten-shop.json`.
- Tên miền riêng: chủ shop điền ở mục Web shop rồi trỏ DNS theo hướng dẫn hiện ra.

Đơn quá 60 ngày chuyển sang `ten-shop.phieu.luutru`, giữ 3 năm. Món đã gỡ nằm ở `ten-shop.hangcu`, giữ 1 năm.
Video chủ shop quay nằm ở `shop/tep/<shop>/`, mỗi video tối đa 25 MB, mỗi shop 10 video, nên chừa khoảng 300 MB đĩa cho mỗi shop. 

### Duyệt món hàng, video và bài bị báo
- Mở `chot.vn/duyet`, dán khoá nền tảng. Khoá tự sinh ở `shop/khoa-nen-tang.txt`, hoặc tự đặt bằng `KHOA_NEN_TANG` (từ 16 ký tự). Khoá này khác khoá của từng shop, đừng đưa cho ai.
- Video quay thật luôn chờ duyệt rồi khách mới thấy. Bài viết, clip có từ đáng ngờ cũng chờ. Shop từng bị gỡ bài thì bài nào sau đó cũng chờ. Shop sửa bài thì phải duyệt lại.
- Khách bấm Báo vi phạm dưới bài. Đủ 3 người từ 3 mạng khác nhau thì bài tự ẩn chờ xem lại. Bấm Giữ lại thì bài đó không tự ẩn nữa, nhưng báo cáo mới vẫn hiện.
- Cần đặt đúng `SAU_CADDY=1` hoặc `SAU_DUONG_HAM=1`, không thì máy chủ tưởng mọi khách là một người và bài không tự ẩn.
- Video chưa duyệt hay đã gỡ không mở được bằng đường dẫn thường. Ai vừa xem trước khi gỡ thì máy họ có thể còn giữ tối đa 1 giờ.
- Shop tự mở trên web thì mọi món phải chờ duyệt, khách và agent chưa thấy. Bấm **Duyệt, lần sau khỏi chờ** khi đã tin shop đó. Shop do bạn tạo bằng lệnh và shop có từ trước thì không phải chờ.
- Shop đổi giá thì khỏi duyệt. Đổi tên, ảnh, mô tả thì khách vẫn thấy bản cũ tới khi bản mới được duyệt (chỉ với shop chưa được tin, shop từng bị gỡ, hoặc món có từ đáng ngờ).
- Khách báo vi phạm được cả món hàng, đủ 3 mạng khác nhau thì món tạm ẩn.
- **Báo về điện thoại:** mở `chot.vn/duyet` trên điện thoại, dán khoá, bấm **Bật báo trên máy này**, rồi **Gửi thử**. Đóng trang vẫn báo. Cần có https.
  - Android: mở bằng Chrome.
  - iPhone: cần iOS 16.4 trở lên. Mở bằng Safari, bấm Chia sẻ, chọn Thêm vào Màn hình chính, mở từ biểu tượng đó rồi mới bật được.
  - Mục mới gom 15 giây báo một tin, hai tin cách nhau ít nhất 5 phút. Shop sửa món đang chờ thì không báo lại.
  - Tối đa 10 máy. Mất điện thoại thì đổi khoá nền tảng (xoá `shop/khoa-nen-tang.txt` hoặc đổi `KHOA_NEN_TANG`) rồi chạy lại máy chủ, mọi máy cũ thôi nhận báo.
  - Tin đi qua máy chủ đẩy của Google hoặc Apple nhưng đã mã hoá, chỉ máy nhận đọc được. Danh sách máy và khoá ký nằm ở `shop/bao-may.so`, đừng chia sẻ tệp này.
  - Máy chủ cần ra mạng được tới `fcm.googleapis.com` (Android) và `web.push.apple.com` (iPhone).
- Máy chỉ bắt được từ đáng ngờ trong chữ. Ảnh phải do người xem.

### Từ khoá gợi ý
- Nút gợi ý dưới ô chat lấy từ hàng đang bán. Khách tìm nhiều từ nào (từ 3 lượt trong 14 ngày, mỗi mạng một lần một ngày) thì từ đó lên đầu.
- Máy chủ chỉ đếm từ có sẵn trong danh sách, không lưu nguyên câu khách nhắn. Số đếm nằm ở `shop/tu-khoa.so`.

Nhớ sao lưu cả thư mục `shop/`: hàng, ảnh, video và đơn đều nằm trong đó. Chỉ dùng `SAU_CADDY=1` khi thật sự đứng sau Caddy.
Người bán chịu trách nhiệm về hàng mình bán. Trước khi mở cho người lạ tự mở shop, hãy hỏi cơ quan quản lý về thủ tục cho sàn thương mại điện tử.

## Tin nhắn và đánh giá
- Khách bấm **Nhắn shop**, chủ shop trả lời ở mục **Khách hàng**. Agent soạn sẵn câu trả lời từ thông tin của shop, chủ shop đọc rồi mới bấm gửi.
- Chỉ người đã nhận hàng qua web mới chấm sao và viết được. Mỗi món trong đơn một lần, gửi lại là sửa. Tên khách chỉ hiện chữ đầu. Chủ shop trả lời được nhưng không xoá được. Muốn gỡ lời xúc phạm thì người giữ máy chủ sửa tệp `shop/ten-shop.phieu` lúc máy tắt.
- "Đã bán" đếm từ đơn đã giao, trừ đơn trả lại. Máy chưa chặn được chủ shop tự đặt mua rồi tự khen.
- Số đo, phòng và tuổi bé của khách chỉ nằm trên máy khách, không gửi về máy chủ. Khách bật Claude thì số đo của khách đi kèm câu hỏi gửi cho Claude.
- Trang chung chạy tới 200 shop, mỗi shop 60 món đầu, tổng 3000 món. Hơn nữa thì cần làm tìm kiếm ở máy chủ.

## Web của quán đặt ở nơi khác (Netlify, Cloudflare Pages)
Mở shop trên máy chủ có https, vào Cài đặt, mục "Web ở nơi khác", bấm Tạo web. Web tạo từ đây gửi đơn về `/<shop>/phieu`, đơn hiện ở Quầy. Các web đó chỉ gửi đơn, xem và huỷ đơn của chính khách, không dùng được khoá chủ shop. Máy chủ tắt hoặc mất mạng thì web hiện mã QR, nhân viên bấm "Chụp phiếu của khách" ở Quầy.

## Lên Google, Bing và iPhone
Máy chủ tự làm cho từng shop: tên trang, câu mô tả, ảnh khi gửi link, thông tin quán theo schema.org, `robots.txt`, `sitemap.xml`, biểu tượng và tệp khai báo app. Việc phải làm tay, một lần cho cả nền tảng:
1. Vào Google Search Console, thêm **Miền** (`chot.vn`), xác minh bằng bản ghi TXT ở nơi mua tên miền. Cách này gồm luôn mọi tên miền phụ.
2. Mục Sơ đồ trang web, gửi `https://chot.vn/sitemap.xml`. Tệp này liệt kê web của mọi shop có hàng.
3. Làm tương tự ở Bing Webmaster Tools nếu cần.

Địa chỉ chính của shop là `ten-shop.chot.vn`. Tên miền riêng chỉ thành địa chỉ chính khi đã có người vào shop bằng tên miền đó. Shop chưa có món thì không cho lên Google.

## Khoá nhân viên
Chủ quán vào Tại quán, mục Quầy cho nhân viên, bấm Tạo khoá nhân viên. Nhân viên quét mã QR hoặc mở `ten-shop.chot.vn/quay` rồi gõ khoá. Khoá này chỉ làm được việc ở Quầy. Nhân viên nghỉ thì bấm Đổi khoá, khoá cũ hết dùng ngay.
