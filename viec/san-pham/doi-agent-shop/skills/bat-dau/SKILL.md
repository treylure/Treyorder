---
name: bat-dau
description: Thiết lập đội agent cho một shop mới. Dùng khi chưa có shop/ho-so.md hoặc người dùng nói "bắt đầu", "cài cho shop".
---
# Thiết lập cho shop

1. Hỏi địa chỉ web hoặc trang bán hàng. Có web thì gọi agent `soi-web`, đưa kèm đường dẫn bộ này: `${CLAUDE_PLUGIN_ROOT}`.
2. Tự điền những gì đọc được, rồi chỉ hỏi phần còn thiếu, tối đa 5 câu một lần: bán gì cho ai, cách xưng hô, thời gian giao, đổi trả, câu khách hay hỏi, việc nào tuần nào cũng phải làm.
3. Ghi `shop/ho-so.md`. Điều chủ shop chưa trả lời thì ghi "chưa có quy định", không tự đặt.
4. Gọi `tao-agent` để tạo agent riêng cho shop.
5. Báo ngắn: 3 lỗi nên sửa trước, agent mới, và một việc làm được ngay.
