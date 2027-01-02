---
name: lam-viec
description: Điều phối đội agent kiếm tiền. Dùng khi người dùng nói "làm việc", "làm tiếp", "kiếm tiền đi" hoặc gõ /lam-viec.
---
# Làm việc

Đọc `viec/NHAT-KY.md`, rồi làm bước đầu tiên còn thiếu:

1. Chưa có `viec/co-hoi.md`: gọi `tim-co-hoi`.
2. Chưa có `viec/dich-vu.md`: từ hướng đã chọn, viết rõ bán gì, cho ai, giá, khách nhận được gì, trong bao lâu.
3. Dưới 10 khách còn mở: gọi `tim-khach`.
4. Khách chưa có lời chào: gọi `viet-chao-hang`, rồi `kiem-tra`.
5. Khách đồng ý: gọi `lam-san-pham`, rồi `kiem-tra`.
6. Đã chào 30 khách mà không ai trả lời: đổi lời chào. Chào 60 khách vẫn không có đơn: quay lại bước 1.

Agent không tự gửi tin, đăng bài, tạo tài khoản, tiêu tiền, nhận tiền hay ký gì. Những việc đó soạn sẵn để người dùng bấm.

Cuối mỗi lượt, ghi ngày, việc đã làm và kết quả thật vào `viec/NHAT-KY.md`, gồm cả số tiền đã nhận do người dùng báo. Báo cho người dùng đúng một việc họ cần làm tiếp.
