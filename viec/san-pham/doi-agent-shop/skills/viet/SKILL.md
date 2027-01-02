---
name: viet
description: Viết mô tả cho một hoặc nhiều món hàng, có soát thông tin bịa. Dùng khi người dùng gửi ảnh, bảng hàng, link hoặc thông tin món.
argument-hint: <ảnh, bảng, link hoặc thông tin món>
---
Nguồn: $ARGUMENTS

1. Lấy thông tin có thật từ nguồn, ghi mỗi món một tệp `shop/hang/<ma>.json`. Từ ảnh chỉ ghi điều nhìn thấy chắc chắn như màu và kiểu; chất liệu và số đo phải hỏi.
2. Gọi `viet-mo-ta`. Nhiều hơn 10 món thì chia nhóm 10 món cho các agent chạy cùng lúc.
3. Gọi `soat-loi`, kèm thư mục bộ này `${CLAUDE_PLUGIN_ROOT}`. Bài CHƯA ĐẠT thì trả lại sửa, tối đa 2 lần, sau đó đưa chủ shop xem.
4. Báo món nào xong, món nào cần chủ shop bổ sung gì.
