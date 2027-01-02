# Đang bán gì

**Sản phẩm trưng ra cho khách: Chốt** (`viec/san-pham/chot/`). Cửa hàng online có một agent làm việc ngay trước mắt khách. Khách sai một câu, agent có con trỏ riêng tự đi tới món, bấm nút, bỏ vào giỏ, mở giỏ, chỉ chỗ cần điền. Khách chỉ thấy agent này. Agent đứng yên cho tới khi khách bảo làm.

Agent tư vấn theo hoàn cảnh của khách: phối đồ theo chỗ đi, chiều cao, cân nặng rồi mặc thử lên người mẫu 3D (hiện có 11 món mẫu); dựng phòng 3D từ ảnh hoặc số đo rồi bày đồ đúng kích thước; chọn đồ uống theo tâm trạng; mua cho con theo tuổi; nhắc đơn cũ, mua lại đúng size hoặc khuyên đừng mua trùng. Size, tuổi và ngân sách do mã tính. Đơn cũ đang nhớ trên máy khách, bản bán thật cần máy chủ.

Chủ shop có 6 agent riêng, khách không thấy: dựng gian hàng (ảnh và chữ ra cửa hàng), viết bài (Facebook, Zalo, sàn), làm video (dọc 13 giây, có chữ và nhạc), marketing (lịch 7 ngày), quảng cáo (3 mẫu ảnh và chữ), bảo trì (dò lỗi cửa hàng).

Bản trên claude.ai chạy bằng tài khoản Claude của người xem. Muốn khách dùng không cần tài khoản Claude và thu phí thì phải có máy chủ, khoá Claude API, đăng nhập và cổng thanh toán.

## Các phần đi kèm

**Sản phẩm chính: Đội agent cho shop** (`viec/san-pham/doi-agent-shop.zip`). Agent soi web, viết mô tả, soát tin bịa, soạn trả lời khách, và tự tạo agent riêng cho từng shop.

Có hai cách bán, đều chưa có khách nào xác nhận giá:
1. **Cài và chỉnh cho shop:** bạn cài, chạy `/shop:bat-dau`, giao shop bộ agent đã chỉnh riêng. Shop cần có tài khoản Claude trả phí.
2. **Làm hộ:** shop không cần biết agent là gì. Bạn chạy đội agent, giao bài viết hoặc báo cáo. Đang thử giá 300.000đ cho 10 món.

Nên bắt đầu bằng cách 2: khách mua kết quả, không phải học công cụ mới.

**Vì sao khách không tự làm:** ai có Claude Code cũng dựng được thứ tương tự. Thứ bán được là đã có sẵn, đã thử trên shop thật, có máy soát tin bịa, và có người chỉnh theo shop.

Quà kèm: bộ Excel viết mô tả (`viec/san-pham/bo-mo-ta/`).
