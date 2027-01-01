# Học cách làm trang bán hàng tải nhanh

Chỉ học cách làm từ tài liệu công khai. Không lấy mã, hình, chữ, giao diện của ai. Không dò mạng hay mở mã nguồn trang của họ.

| Nguồn | Họ công bố gì | Chốt làm gì |
| --- | --- | --- |
| https://web.dev/case-studies/tokopedia | Chia nhỏ mã, ưu tiên phần khách thấy trước, hoãn mã chưa cần, ảnh phía dưới tải sau | Hoãn 5 tệp của agent tới khi trang đã hiện. Ảnh phía dưới vốn đã tải sau |
| https://web.dev/case-studies/nuvemshop | Nâng tỉ lệ trang đạt mốc hiện nội dung chính (LCP) từ 57% lên 96% | Đo LCP trước và sau mỗi lần sửa |

Chưa tìm được bài công khai tương tự của Shopee, Lazada.

Hai việc Chốt tự thêm: để phông chữ trong app, khỏi chờ trang khác; khung chờ hiện trong lúc tải.

## Số đo (máy giả lập, mạng 1,6 Mbps, trễ 150 ms, màn hình 390x844)

| | Trước | Sau |
| --- | --- | --- |
| Chữ đầu tiên hiện | 2,8 giây | 2,3 giây |
| Ảnh chính hiện | 3,5 giây | 2,8 giây |
| Dung lượng mở trang | 785 KB | 719 KB |
| Số lần tải | 73 | 64 |

## Giữ người dùng quay lại

| Nguồn | Họ nói gì | Chốt làm gì |
| --- | --- | --- |
| https://business.adobe.com/blog/retail-app-retention-insights và https://www.mobiloud.com/blog/ecommerce-mobile-app-features | Báo giảm giá, báo có hàng lại, đặt lại đơn cũ, xem lại món đã xem | Mục "Món bạn đã xem": món giảm giá hoặc có hàng lại thì lên đầu, ghi rõ giảm bao nhiêu |

Mới đọc phần trích trong kết quả tìm kiếm, chưa đọc trọn bài. Phần lớn là bên bán công cụ viết, chưa thấy số đo độc lập. Chốt chưa đo được vì chưa có khách thật.

Không làm: đếm ngược giả, báo "sắp hết" giả, điểm danh phạt khi bỏ ngày.

Giới hạn: món đã xem chỉ nhớ trên máy khách, mở app mới thấy, chưa báo về điện thoại.
