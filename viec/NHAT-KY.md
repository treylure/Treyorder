# Nhật ký

Tiền đã nhận: 0đ

- 2026-12-29: chọn hướng viết lại nội dung sản phẩm cho shop nhỏ. Bằng chứng mới lấy từ kết quả tìm kiếm, chưa mở được trang gốc. Đã có gói dịch vụ, bài mẫu và tin chào mẫu. Chưa chào khách nào.
- 2026-12-29: mở web 5 shop, giữ 3, loại 2. Đã soạn tin riêng và bài viết thử cho Xí Cũn Design, MaxMessi, Gốm Sứ 247. Chưa gửi tin nào.
- 2026-12-29: làm xong sản phẩm đầu tiên, bộ viết mô tả sản phẩm cho shop quần áo (Excel). Đã thử công thức bằng LibreOffice, chưa thử trên Excel và Google Sheets. Tạm hoãn gửi 3 tin chào để bạn xem sản phẩm trước.
- 2026-12-29: làm bản có agent, "Đội agent cho shop". Đã soi thật 3 web shop, 12 trang mỗi web. Đã chạy trọn quy trình với một shop giả: ra hồ sơ, 2 agent riêng, 1 bài mô tả, 1 câu trả lời khách. Chưa thử với chủ shop thật, chưa bán.
- 2026-12-29: làm Tổ bán hàng AI, agent chạy ngay trong trang. Đã chạy với agent thật 4 lần; agent tự phát hiện ảnh đồng hồ là gỗ trong khi mô tả ghi thép. Chưa thử nút chạy thật trong claude.ai, chưa có khách.
- 2026-12-29: làm lại giao diện Tổ bán hàng AI vì bản đầu bị chê phèn. Ảnh món hàng làm nền, agent ghim nhận xét lên ảnh.
- 2026-12-29: bỏ hẳn cách trưng "tổ agent" vì người dùng không ưng. Dựng lại thành Chốt: ảnh vào, gian hàng có người bán AI. Đã thử với AI thật: mở gian hàng 11 giây, trả lời 2 đến 4 giây. Chưa thử trong claude.ai, chưa có khách.
- 2026-12-29: Chốt bị chê giống web giới thiệu. Làm lại thành cửa hàng thật: 12 món, giỏ, chọn size, đặt hàng, trang chủ shop. AI tự xếp kệ và bỏ món vào giỏ. Đơn chưa lưu lâu dài, chưa có máy chủ.
- 2026-12-29: agent của Chốt giờ hiện rõ bằng con trỏ, tự thao tác trên cửa hàng. Ẩn các agent khác và phần chủ shop khỏi mắt khách.
- 2026-12-29: Chốt có thêm trạm chủ shop với 6 agent: gian hàng, viết bài, video, marketing, quảng cáo, bảo trì. Agent phía khách không còn tự chạy. Đã thử từng agent với AI thật. Chưa thử trong claude.ai.
- 2026-12-29: Chốt có agent tư vấn: phối đồ, bày phòng trống, đồ uống theo tâm trạng, mua cho con, mua lại đồ cũ. Thêm 19 món mẫu. Đã thử 5 tình huống với AI thật. Chưa thử trong claude.ai.
- 2026-12-29: Bày phòng chuyển sang 3D (three.js 0.180, MIT). Có 6 món 3D: sofa, ghế bành, ghế đẩu, đèn, sen đá, xương rồng. Máy không chạy được 3D thì về cách dán lên ảnh.
- 2026-12-29: Phối đồ có người mẫu 3D nam và nữ, dáng theo chiều cao, cân nặng khách nhập. Mặc thử được 11 món mẫu. Cơ thể và quần áo gốc từ MakeHuman (CC0), mã dựng ở `viec/san-pham/dung-nguoi/`. Đồ của shop thật phải dựng thêm. Chưa thử trong claude.ai và điện thoại thật.
- 2026-12-29: Chốt có agent Quản lý cho chủ shop: báo đơn chờ giao, hàng sắp hết, món bán chậm, soạn sẵn tin và giá, chủ duyệt mới làm. Đã thử với AI thật. Chưa thử trong claude.ai.
- 2026-12-29: làm bộ máy chạy AI cho nhiều shop ở `viec/san-pham/may-chu/`. Mỗi câu còn 287 token vào thay vì 3.435. Giả lập 4 shop trên Mac mini M4 16 GB: 95% khách chờ dưới 7 giây. Chưa đo trên Mac thật, chưa nối vào trang Chốt.
- 2026-12-30: Chốt có agent Đội trưởng: giao 3 agent tìm trên web, một agent soát app còn thiếu gì, rồi dựng quy trình. Có Quầy với quy trình riêng cho đồ uống, quần áo, đồ nhà, đồ trẻ em: gọi món, làm, đưa khách, tính tiền, in bill. Đơn online tự vào Quầy. Đã thử tìm web thật, 15 ý có nguồn. Chưa thử trong claude.ai, phiếu chưa chạy chung nhiều máy.
- 2026-12-30: Chốt làm lại phần gọi món: khách nhắn agent (món, size, ghi chú, số bàn), phiếu hiện ở màn hình quán, nhân viên xác nhận rồi làm. Khách nhắn tính tiền thì agent đưa mã QR chuyển khoản đúng số tiền hoặc báo quán in hoá đơn, nhân viên xác nhận đã nhận tiền. Dùng chung cho đồ uống, quần áo, đồ nhà, đồ trẻ em. Máy chủ quán nhận phiếu từ nhiều điện thoại. Thử trên trình duyệt đều qua, chưa thử với ngân hàng thật, máy in thật, điện thoại thật.
- 2026-12-30: Chốt thêm: máy tự nhận tin tiền về qua SePay và khớp đơn, đặt hàng online có địa chỉ và theo dõi vận chuyển, web shop riêng (logo, màu, tên miền phụ, tên miền riêng, tự mở shop), agent Sửa ảnh, tự thêm món và sửa giá. 16 bài thử máy chủ và các luồng trên trình duyệt đều qua. Chưa thử với SePay thật, tên miền thật, Caddy thật.
- 2026-12-30: Chốt tách nền tảng và shop: người dùng thường chỉ thấy trang mua hàng, bấm Mở shop hoặc nhắn "tôi muốn mở shop" thì mới có phần bán. Bỏ danh sách agent và phiếu giao việc, chủ shop nhắn một ô chat để đổi giá, thêm món, sửa ảnh, viết bài, làm video, quảng cáo, đổi tên, màu, logo. Thử trên trình duyệt đều qua, phần AI đọc câu lạ mới thử bằng AI giả lập.
- 2026-12-30: Khu chủ shop hiện hẳn cửa hàng (logo, tên, món đang bày) ở giữa, khung nhắn ở dưới, con trỏ agent chạy tới đúng món rồi thao tác. Trang Chốt hiện thẻ shop có logo và món. Thêm lệnh đổi tên món, thay ảnh, gỡ hết hàng mẫu; sửa lỗi lấy cả câu làm tên món. Phần nhìn ảnh để viết tên mới thử bằng AI giả lập.
