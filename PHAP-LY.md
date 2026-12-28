# Rà soát pháp lý

Rà ngày 28/12/2026, dựa trên văn bản nêu ở cuối trang. Đây là bản tự rà để sửa mã, không thay ý kiến luật sư. Các trang quy chế trong app là bản nháp, chủ sàn phải đọc và chịu trách nhiệm.

## Kết luận
Bản xem riêng hiện tại dùng dữ liệu mẫu, không có giao dịch thật. **Chưa được mở cho công chúng mua bán thật** cho tới khi xong phần "Việc chủ sàn phải tự làm".

## Đã sửa trong mã
| Vấn đề | Căn cứ | Cách làm |
|---|---|---|
| Công khai chủ sàn, quy chế, cách khiếu nại | Luật TMĐT 122/2025, NĐ 248/2026 | `/quy-che`, biến `OPERATOR_*`; chưa khai thì trang ghi rõ là chưa khai |
| Công khai người bán, phí, thời gian giao trước khi đặt | Luật TMĐT 122/2025 | Bắt buộc khi mở shop; hiện ở quầy, món hàng, giỏ, đơn |
| Người mua xem lại và đồng ý trước khi đặt | Luật TMĐT 122/2025 | Ô đồng ý ở giỏ và ở đề xuất của trợ lý, máy chủ cũng kiểm |
| Hàng cấm, hàng giả | Luật TMĐT 122/2025 | Lọc từ cấm, hàng mới chờ duyệt, phản ánh và gỡ |
| Livestream | Luật TMĐT 122/2025, NĐ 248/2026 | Quy chế live, cảnh báo an toàn, phản ánh, gỡ phiên |
| Dữ liệu cá nhân | Luật 91/2025 | Xin đồng ý, xem, sửa, tải, xoá; che tên người đánh giá |
| Báo cho người dùng biết đang nói với AI | Luật AI 134/2025, Điều 11 | Khung trợ lý ghi rõ |
| Tổng hợp tin báo chí | NĐ 147/2024 | Tắt nếu chưa có `NEWS_LICENSE`; chỉ tiêu đề, tóm tắt trong RSS, nguồn và đường dẫn, không chép toàn văn, muộn hơn báo gốc 1 giờ |
| Mức khuyến mại | NĐ 81/2018 (theo trí nhớ, chưa mở lại văn bản) | Giảm tối đa 50% |
| Bản quyền ảnh, chữ, bản đồ, video | Giấy phép từng nguồn | Chỉ dùng nguồn mở, ghi tác giả; video nền tảng khác chỉ nhúng, không tải về |
| Logo, nhãn hiệu | Luật Sở hữu trí tuệ (chưa rà chi tiết) | Chỉ nhận logo của chính shop, có nút yêu cầu gỡ |
| Cookie của bên thứ ba ở video nhúng | Luật 91/2025 | Không nạp trình phát trước khi người xem bấm đồng ý |

## Việc chủ sàn phải tự làm
1. Đăng ký nền tảng với Bộ Công Thương trước khi hoạt động, rồi điền `OPERATOR_REGISTER`.
2. Điền đủ `OPERATOR_*`: tên, địa chỉ, người đại diện, giấy đăng ký, điện thoại, email.
3. Muốn mở mục tin tức: xin giấy phép trang thông tin điện tử tổng hợp, ký thoả thuận với các cơ quan báo chí, dùng tên miền .vn và máy chủ ở Việt Nam. Chưa có thì để tắt.
4. Mục video cho người dùng đăng nội dung công khai. Hỏi luật sư xem có phải làm thủ tục mạng xã hội theo NĐ 147/2024 không; muốn chắc thì chỉ để shop và quản trị đăng.
5. Xác thực điện tử danh tính người bán và người livestream, bắt buộc từ 1/1/2027. App chưa có phần này.
6. Lưu bản ghi livestream 1 năm. App chưa ghi hình.
7. Kiểm giấy tờ với hàng có điều kiện: thực phẩm, mỹ phẩm, thuốc...
8. Phân công người trả lời phản ánh và duyệt hàng hằng ngày.
9. Nhờ luật sư đọc lại các trang quy chế.

## Nguồn
- [Luật Thương mại điện tử 122/2025](https://hethongphapluat.com/luat-thuong-mai-dien-tu-2025.html), [Nghị định 248/2026](https://hethongphapluat.com/nghi-dinh-248-2026-nd-cp-huong-dan-luat-thuong-mai-dien-tu.html)
- Luật Bảo vệ dữ liệu cá nhân 91/2025, Nghị định 356/2025
- [Luật Trí tuệ nhân tạo 134/2025](https://static3.luatvietnam.vn/uploaded/vietlawfile/2026/1/law_134_2025_qh15_090126160152.pdf)
- [Nghị định 147/2024](https://hethongphapluat.com/nghi-dinh-147-2024-nd-cp-quan-ly-cung-cap-su-dung-dich-vu-internet-va-thong-tin-tren-mang.html)
- [Trình phát nhúng của TikTok](https://developers.tiktok.com/doc/embed-player/)
