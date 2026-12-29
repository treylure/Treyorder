# Giao diện

## Ba nơi, ba vẻ
- **Trang giới thiệu**: một mảng đỏ `#d4300f` lớn, web mẫu bên cạnh đổi theo tên người xem gõ.
- **Trang quản trị**: yên và rõ. Nền `#f1f2f4`, thẻ trắng, nút chính màu mực `#16181d`. Màu chỉ dùng cho trạng thái. Đỏ thương hiệu chỉ nằm ở logo.
- **Web của shop**: mang màu và phông của shop. `theme.ts` tính ra biến CSS và tự chỉnh để chữ đạt tương phản 4,5:1.

## Chữ
Archivo (bản có độ rộng thay đổi); tiêu đề giãn 108 đến 122%. Web của shop chọn Archivo, Nunito, Lora hoặc Playfair Display. Playfair chỉ dùng cho tiêu đề, thân chữ là Lora. Phông nào thêm cũng phải có dấu tiếng Việt.

## Bốn mẫu
Phố (chữ rất đậm, góc vuông), Lụa (nhiều khoảng trắng, ảnh đứng), Chợ (năm cột, thẻ có viền, giá nổi), Đêm (nền tối).

## Luật
- Làm cho 390px trước. Nút và ô nhập cao ít nhất 44px. Không tràn ngang.
- Web của shop dùng container query, không dùng media query, để bản xem trước trong trình sửa giống thật.
- Chưa có ảnh thì dùng hình vẽ trong `Art`, không lấy ảnh người khác.
- Việc không lấy lại được thì hỏi trong hộp thoại (`Ask`), nút đỏ ghi rõ việc sẽ làm.
- Biểu mẫu có sửa thì hiện thanh Lưu; rời trang khi chưa lưu thì hỏi lại.
