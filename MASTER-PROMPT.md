# Master prompt: Treyorder

Viết theo skill `prompt-master` (mẫu cho Claude Code). Muốn đổi hướng thì sửa khối dưới đây trước, rồi bảo Claude Code làm theo `MASTER-PROMPT.md`.

🎯 Dùng cho: Claude Code. 💡 Đưa mục tiêu, phạm vi và cách kiểm tra lên trước, để làm đúng một giai đoạn rồi dừng.

```
## Objective
Xây Treyorder: nền tảng để người bán hàng Việt Nam tự mở web bán hàng riêng trên tên miền phụ, cách làm việc giống Shopify. Lý do: họ đang bán qua tin nhắn, dễ sót đơn, và không biết lập trình.
Lần này CHỈ làm Giai đoạn 1.

## Context
- Làm lại từ đầu. Bản cũ (chợ chung, bản đồ, video, tin tức) đã bỏ, chỉ còn trong lịch sử git ở 4a66f2a. KHÔNG lấy lại mã hay dữ liệu cũ.
- Stack đã chốt: React 19, Vite, TypeScript, Node 22.18+, Hono, node:sqlite. Node chạy thẳng tệp .ts.
- Chủ shop phần lớn dùng điện thoại. Khách mua tới từ Facebook, Zalo, TikTok và không muốn tạo tài khoản.

## Constraints
- MUST bắt đầu trống. NEVER thêm dữ liệu mẫu, đánh giá, số liệu hay logo bịa.
- MUST tính giá, phí giao, giảm giá ở máy chủ và hiện đủ tổng tiền trước khi khách đặt.
- MUST giữ dữ liệu từng shop tách biệt; mọi truy vấn quản trị lọc theo shop của người đăng nhập.
- NEVER chép mã, hình, chữ, tên hay logo của Shopify. Chỉ học cách tổ chức công việc.
- Chữ trên màn hình bằng tiếng Việt, ngắn, gọi đúng việc sẽ xảy ra.
- Tên Treyorder trên web của shop chỉ nằm nhỏ ở chân trang.

## Target State
1. Đăng ký tạo ngay shop và tên miền phụ; đăng nhập, đổi mật khẩu, xoá tài khoản.
2. Trang chủ quản trị: các bước thiết lập, việc cần làm, doanh thu hôm nay.
3. Đơn hàng: lọc, tìm, ghi đã thu tiền, gửi kèm mã vận đơn, đã giao, huỷ trả kho, nhật ký, in.
4. Sản phẩm: tới 12 ảnh, 3 thuộc tính, 100 loại; giá gạch, SKU, tồn kho, bản nháp. Bộ sưu tập.
5. Khách hàng, mã giảm giá (phần trăm, số tiền, miễn phí giao), số liệu 7/30/90 ngày.
6. Trình sửa giao diện: 4 mẫu, màu, phông, 7 loại khối; thêm, xếp, ẩn; xem trước điện thoại và máy tính.
7. Trang nội dung, menu, phí giao theo tỉnh, tiền mặt khi nhận, chuyển khoản.
8. Web của shop: trang chủ, danh mục, tìm kiếm, sản phẩm, giỏ, thanh toán, theo dõi đơn.

## Scope
- Chỉ làm trong: server/, web/, tệp cấu hình và tài liệu ở gốc dự án.
- KHÔNG đụng: .claude/, .env, tệp chứa khoá.
- KHÔNG làm lần này: trợ lý AI, đánh giá sao, cổng thanh toán, hãng vận chuyển, tên miền riêng, nhân viên, livestream, video. KHÔNG làm lại: tin tức, du lịch, bản đồ.

## Acceptance Criteria
- [ ] Trên màn hình 390px: đăng ký, đăng một sản phẩm, đổi giao diện, đặt một đơn, gửi và thu tiền đơn đó, không lỗi, không tràn ngang.
- [ ] npm test đạt hết: tiền, kho, mã giảm giá, phí giao, đặt trùng, quyền truy cập giữa hai shop.
- [ ] npm run build và npm run build:demo chạy xong không lỗi.
- [ ] Shop mới có 0 sản phẩm, 0 đơn, 0 khách.
- [ ] Chữ trên web của shop đạt tương phản 4.5:1 với mọi màu chủ shop chọn.

## Action Boundaries
- Cứ làm những việc sửa lại được và nằm trong phạm vi.
- Dừng và hỏi trước khi: xoá dữ liệu người dùng, thêm dịch vụ ngoài hoặc thư viện nặng, làm sang giai đoạn sau, gộp vào nhánh main.
- Chỉ push lên nhánh phát triển ghi trong CLAUDE.md. PR luôn ở trạng thái nháp.

## Progress Evidence
Chỉ báo xong khi đã có kết quả chạy lệnh hoặc ảnh chụp màn hình. Việc chưa thử thì nói là chưa thử.
```

## Các giai đoạn sau
Mỗi giai đoạn là một prompt riêng, làm xong giai đoạn trước mới viết.

- **Giai đoạn 2**: trợ lý AI giúp chủ shop dựng web và viết mô tả (chỉ đề xuất, chủ shop bấm đồng ý), đánh giá sao, cổng thanh toán, hãng vận chuyển, tên miền riêng, nhân viên, email và tin nhắn báo đơn.
- **Giai đoạn 3**: livestream, video, bán tại quầy, ứng dụng của bên thứ ba.

Prompt này dành cho công cụ được quyền sửa tệp và chạy lệnh. Đọc lại phần Scope và Action Boundaries trước khi dán.
