# Một máy chạy AI cho nhiều shop

Dành cho Mac mini M4 16 GB. Tất cả agent dùng chung một model, mã lo phần chắc chắn nên model làm rất ít.

## Vì sao một máy gánh được nhiều shop
1. Hỏi giá, phí giao, đổi trả, chất liệu: mã trả lời ngay, không gọi model.
2. Phối đồ, bày phòng, đồ cho bé: mã dựng sẵn vài bộ vừa tiền, model chỉ chọn một bộ và viết một câu.
3. Câu đã hỏi rồi thì lấy lại câu trả lời cũ. Mỗi shop nhớ riêng.
4. Khách luôn được trả lời trước. Việc của chủ shop và quản lý chạy khi rảnh. Các shop chia lượt đều nhau.
5. Máy quá bận hoặc model hỏng: chuyển sang Claude nếu bật, không thì mã tự chọn món.

## Số đo ngày 2026-12-29
Đo thật, một câu phối đồ:

| | Cách cũ | Bộ máy này |
|---|---|---|
| Token gửi vào | 3.435 | 287 |
| Token viết ra | khoảng 200 | 50 |

Giả lập (`node do-tai.mjs`), dùng số đo chậm nhất tìm được trên mạng cho Mac mini M4 16 GB (đọc 229, viết 21 token mỗi giây):

| Tải mỗi giờ | Cách cũ, 95% khách chờ dưới | Bộ máy này, 95% khách chờ dưới | Máy bận |
|---|---|---|---|
| 1 shop, 20 khách mỗi shop | 47 giây | 4 giây | 4% |
| 4 shop, 20 khách mỗi shop | 38 phút | 7 giây | 17% |
| 4 shop, 60 khách mỗi shop | chưa tính | 6 giây | 33% |
| 8 shop, 40 khách mỗi shop | chưa tính | 9 giây | 52% |

Giả định: mỗi khách hỏi 3 câu, 35% là câu hỏi thông tin. Câu giả lập hay trùng nhau hơn ngoài đời, nên máy thật sẽ bận hơn một chút. **Chưa đo trên Mac thật.** Việc dựng video và nhìn ảnh không nằm trong số này.

Chất lượng: `Qwen3.5-9B` bản Q4_K_M trả lời 12 câu thử, 12 câu đúng luật (đúng món, vừa tiền, đúng tuổi). Lời văn ổn nhưng kém Claude. Bản 4B xưng hô lẫn lộn nên không khuyên dùng.

## Cài trên Mac
1. Cài Ollama từ ollama.com và Node 20 trở lên từ nodejs.org.
2. Tải model: `ollama pull qwen3.5:9b`. Tên này lấy theo cách đặt tên của Ollama, nếu báo không có thì xem lại trên ollama.com/library.
3. Trong thư mục này, tạo `shop/ten-shop.json` cho từng shop:
```json
{"id":"ten-shop","khoa":"mật khẩu riêng từ 16 ký tự","trang":["https://trang-cua-shop.vn"],
 "ten":"Tên shop","phi":30000,"mien":500000,"luat":"Phí giao 30.000đ, đơn từ 500.000đ được miễn phí giao. Giao trong 2 đến 4 ngày.",
 "hang":[{"id":"ao","ten":"Áo thun trắng","gia":159000,"loai":"Quần áo","size":["S","M","L"],"mo":"Áo thun trơn.","tt":["Cotton 100%"]}],
 "ton":{"ao":12},"don":[]}
```
4. Thử chất lượng: `node thu-chat-luong.mjs`. Đọc 12 câu trả lời rồi hãy mở cho khách.
5. Chạy: `node may.mjs`. Mặc định cổng 8080, chỉ mở trong máy. Muốn khách bên ngoài dùng thì cần đường hầm HTTPS, ví dụ Cloudflare Tunnel, kèm `SAU_DUONG_HAM=1`.

## Đường gọi
- `POST /ten-shop/hoi` `{"cau":"Phối đồ đi biển, có 1 triệu"}`: khách hỏi. Mỗi người tối đa 20 câu mỗi phút.
- `POST /ten-shop/quan-ly`: việc quản lý soạn sẵn. Cần đầu mục `x-khoa`.
- `POST /ten-shop/agent` `{"agent":"bai","mon":"ao"}`: gian, bai, video, mkt, qc, bt. Cần `x-khoa`.
- `POST /ten-shop/so-lieu`: bao nhiêu câu do mã, trí nhớ, model trả lời. Cần `x-khoa`.

## Đổi model
- `AI_MODEL=tên` đổi model Ollama. Máy chủ khác theo kiểu OpenAI: `AI_KIEU=openai AI_URL=http://127.0.0.1:1234/v1 AI_MODEL=tên`.
- `DU_PHONG=claude` để Claude Haiku đỡ khi máy quá bận: `npm i @anthropic-ai/sdk`, đặt khoá API trong biến môi trường, không ghi vào tệp. `TRAN_NGAY=300` là số lần tối đa mỗi shop mỗi ngày. Bật thì câu hỏi của khách sẽ được gửi sang Anthropic, cần báo cho khách. Phần này chưa chạy thử với khoá thật.

## Chưa có
Lưu đơn vào cơ sở dữ liệu, đăng nhập, thanh toán, nhìn ảnh khách gửi. Đơn và số hàng còn đọc một lần từ tệp shop lúc khởi động.

Kiểm tra mã: `node --test kiem-tra.mjs`.

## Quy trình theo ngành
Quy trình nằm ở `../chot/nganh.js`, chỉ có dữ liệu và luật, không cần AI. Máy chủ đã nạp sẵn (`NGANH` trong `nao.mjs`). Muốn thêm ngành thì thêm một mục vào `MAU`. 
## Khách gọi món bằng điện thoại
1. Chạy `NGHE=0.0.0.0 node may.mjs` trên máy của quán. Không có `NGHE` thì chỉ máy đó mở được.
2. Trên máy của quán mở `http://<địa chỉ máy trong wifi>:8080/ten-shop/`, vào Chủ shop, Quầy, nhập khoá chủ shop, rồi điền tài khoản nhận tiền.
3. Mục "Mã QR đặt ở từng bàn" có mã cho mỗi bàn. Khách nối wifi của quán, quét mã rồi nhắn agent.

Gọi món và tính tiền chạy bằng mã, không cần AI. Phiếu cất ở `shop/ten-shop.phieu`, có tên và số điện thoại khách đặt giao hàng, nên đừng chia sẻ tệp này. Muốn khách ở ngoài wifi vào được thì đặt sau đường hầm có https.
Màn hình quán in bằng hộp in của trình duyệt. Muốn in thẳng không hỏi thì mở Chrome với `--kiosk-printing` và chọn sẵn máy in bill. Quán tự xem tiền về rồi bấm xác nhận, máy chưa tự nối với ngân hàng.
