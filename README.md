# Treyorder

Cửa hàng online riêng cho hộ kinh doanh và shop nhỏ, mỗi shop một tên miền phụ: có trợ lý dựng cửa hàng, video ngắn, voucher, đánh giá sao, livestream chốt đơn và trợ lý AI.

## Chạy thử

Cần Node 22.18 trở lên.

```bash
npm install
npm run build
npm start        # http://localhost:8787
```

Khi sửa mã: `npm run dev`. Kiểm thử máy chủ: `npm test`.

`npm run build:demo` tạo bản xem thử trong `dist-demo/`, đặt lên chỗ chứa web tĩnh nào cũng chạy. Mã máy chủ chạy ngay trong trình duyệt với dữ liệu mẫu, tải lại trang là về như cũ. Bản này không phát được livestream thật và không dùng để bán hàng.

Lần chạy đầu tự tạo dữ liệu mẫu (shop, khách và đánh giá đều hư cấu). Mật khẩu chung là `treyorder`:

| Vai | Số điện thoại |
|---|---|
| Bếp Cô Sáu | 0900000001 |
| May Mặc Hạnh Dung | 0900000002 |
| Tạp Hoá Chú Bảy | 0900000003 |
| Gốm Nhà Lư | 0900000004 |
| Khách | 0911000001 đến 0911000004 |

Đừng đưa các tài khoản này lên bản chạy thật. Đặt `NODE_ENV=production` thì dữ liệu mẫu không được tạo.

## Cửa hàng riêng và tên miền phụ

- Mỗi shop có trang riêng ở `<tên>.<ROOT_DOMAIN>`. Chạy thử trên máy: `http://bep-co-sau.localhost:8787` (Chrome, Edge, Firefox tự hiểu `*.localhost`).
- Chạy thật: có tên miền của bạn, thêm bản ghi DNS `*` trỏ về máy chủ, chứng chỉ TLS cho cả `*.tenmien` và `tenmien`, proxy giữ nguyên tiêu đề `Host`, rồi đặt `ROOT_DOMAIN=tenmien`. Chưa đặt thì cửa hàng nằm ở `/s/<tên>`.
- Chủ shop dựng trang ở `/ban-hang/cua-hang`: bấm chọn hoặc nhắn trợ lý, xem trước trên điện thoại và máy tính, vừa ý mới lưu.
- Đổi tên tối đa 5 lần. Tên cũ vẫn dẫn về shop và shop khác không lấy được.
- Đăng nhập và giỏ dùng chung giữa các tên miền phụ khi `ROOT_DOMAIN` là tên miền thật. Trên `localhost` mỗi cửa hàng đăng nhập riêng.

## Trợ lý AI

Chép `.env.example` thành `.env` rồi điền `LLM_API_KEY`. Mặc định dùng Qwen qua API tương thích OpenAI, đổi `LLM_BASE_URL` và `LLM_MODEL` để dùng nơi khác.

| Cho khách | Cho shop |
|---|---|
| Đặt món, mua sắm | Dựng cửa hàng |
| | Quản lý shop |
| Tư vấn size | Viết bài bán hàng |
| Săn voucher | Chăm sóc khách (trả lời đánh giá) |
| Làm giúp trên trang (Page Agent) | Trợ lý livestream |

- Trợ lý chỉ soạn đơn, voucher, giá hay câu trả lời. Người dùng bấm xác nhận thì mới có hiệu lực.
- Chưa có khoá: trợ lý chạy bằng câu lệnh có sẵn, chỉ hiểu các câu thường gặp; trợ lý dựng cửa hàng vẫn đổi giao diện, viết giới thiệu và kiểm tra được. Page Agent tắt.
- Page Agent gửi nội dung trang đang mở (đã che số điện thoại) tới nhà cung cấp mô hình.

## Chưa có

- Cổng thanh toán và hãng vận chuyển: hiện chỉ có trả tiền khi nhận, hoặc chuyển khoản do shop tự gọi báo.
- Livestream đông người: hình đi thẳng từ điện thoại của shop tới từng người xem, tối đa 30 người. Chạy thật cần HTTPS và máy chủ TURN (`ICE_SERVERS`); đông hơn cần máy chủ phát (SFU).
- Xác minh số điện thoại, quên mật khẩu.

## Bản đồ quán

- Trang `/ban-do` hiện gần 17.000 quán thật ở 18 thành phố, từ Sa Pa, Hà Nội tới TP.HCM, Phú Quốc, lấy từ dữ liệu mở [Overture Maps](https://overturemaps.org) và OpenStreetMap. Không sao chép từ Google Maps vì điều khoản của Google cấm; mỗi quán có nút mở đánh giá và chỉ đường trên Google Maps.
- Sao trên bản đồ là do khách Treyorder chấm, cộng với đánh giá mua hàng nếu quán đã mở quầy.
- Chủ quán bấm nhận quán và có một mã 4 số. Quản trị vào `/duyet-quan`, gọi số đang ghi của quán, đúng mã thì duyệt. Đặt số điện thoại quản trị trong biến `ADMIN_PHONES` (nhiều số cách nhau bằng dấu phẩy).
- Chỉ đường chạy ngay trong trình duyệt (`web/src/route.ts`) trên mạng đường OpenStreetMap, có xe máy (theo đường một chiều) và đi bộ. Chưa tính kẹt xe và đường cấm theo giờ. Tạo lại mạng đường: `python scripts/route_data.py`.
- Ảnh quán: ảnh bìa của quầy, hoặc ảnh khách gửi kèm đánh giá. Quán chưa có ảnh thật thì dùng ảnh theo loại quán và luôn ghi "Ảnh minh hoạ".
- Cập nhật dữ liệu: `pip install pyarrow shapely && python scripts/map_data.py <bản phát hành>`. Thêm thành phố thì sửa `AREAS` trong script, `web/src/places.ts` và `server/places.ts`.

## Video ngắn
- `/video`: lướt dọc video TikTok, YouTube, Facebook, Instagram. Sàn chỉ giữ đường dẫn, video phát bằng trình phát nhúng của nền tảng và chỉ nạp khi người xem đồng ý.
- Ai có tài khoản cũng đăng được bằng cách dán đường dẫn; chủ shop gắn thêm được một món đang bán. Có `ADMIN_PHONES` thì video phải chờ duyệt ở `/duyet-quan`.
- Danh sách để sẵn nằm ở `web/public/video.json`. Muốn sàn tự lấy video mới mỗi 6 giờ thì điền `YOUTUBE_API_KEY` (YouTube Data API v3). TikTok, Facebook, Instagram không có kênh tìm kiếm mở cho trang ngoài, nên phải dán đường dẫn.
- Bản xem trên web chặn trang ngoài, nên có thể không phát được video nhúng.

## Pháp lý
Đọc `PHAP-LY.md` trước khi cho người khác dùng. Thông tin chủ sàn điền ở các biến `OPERATOR_*`.

## Nguồn ảnh

Ảnh mẫu theo giấy phép CC BY 2.0, tác giả ghi trong `web/src/credits.json` và trang `/nguon-anh`.
