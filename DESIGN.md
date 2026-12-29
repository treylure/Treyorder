# Thiết kế Treyorder

## Ý chính
App mua sắm hiện đại, hàng đi trước: mở ra là thấy món và giá. Nền trắng, xanh dương là màu của Treyorder, mỗi ngành hàng thêm một màu riêng. Không dùng đèn lồng, sơn mài, biển hiệu giả hay phông chữ thư pháp.

## Màu (`web/src/styles.css`)
| Biến | Giá trị | Dùng cho |
|---|---|---|
| `--chinh` / `--nhat` | `#2637f5` / `#e9ebff` | Nút chính, mục đang chọn / nền nhạt, voucher shop |
| `--gia` / `--cam` | `#cf3510` / `#ffeade` | Giá tiền / voucher toàn sàn |
| `--vien-o` / `--vien-dam` | `#d3d6e0` / `#85899b` | Viền ô nhập, chip / khi rê chuột |
| `--live` | `#e11d48` | Đang live, số trong giỏ, việc không hoàn lại |
| `--ink` / `--ink-2` | `#14151c` / `#595c6b` | Chữ chính / chữ phụ |
| `--nen-2` / `--ke` | `#f5f6f9` / `#eceef4` | Ô tìm, vùng form / nền ảnh |

Màu ngành đặt bằng lớp `.k-<ngành>` (biến `--k`): đồ ăn `#d1380c`, quần áo `#2637f5`, tạp hoá `#0a7548`, thủ công `#ad1465`. Chỉ dùng cho ô ngành (pha 11% trên nền trắng) và chip ngành.

Video chưa có ảnh bìa dùng nền chuyển sắc theo chủ đề: `.t-food`, `.t-fashion`, `.t-craft`, `.t-other`.

## Chữ
Tiêu đề và tên shop: Lexend 600, 700. Còn lại: Be Vietnam Pro 400, 600, 800.

## Thành phần riêng
- **Mở cửa hàng** (`.create`): đầu trang chủ. Gõ tên thấy ngay địa chỉ còn trống không, bên cạnh là cửa hàng thật đang mở.
- **Trang cửa hàng** (`store.tsx`): ba kiểu `quay`, `tapchi`, `thucdon`; nền sáng, nhạt, tối. Màu lấy từ `palette()` trong `server/site.ts`, luôn đủ tương phản. Bố cục theo bề ngang khung (`container`), nên khung xem trước giống hệt trang thật.
- **Trình dựng** (`studio.tsx`): cột trái chọn và nhắn trợ lý, cột phải xem trước. Không lưu khi chưa bấm.
- **Quản lý shop**: nền xám nhạt, mỗi nhóm là một thẻ trắng (`.panel`, `.tiles`), mục bên trái có biểu tượng.
- **Bệ bày hàng** (`.be`): đầu trang chủ, vuốt ngang, mỗi ngành góp món bán chạy. Ảnh phủ kín thẻ, tên và giá nằm trên lớp tối ở chân ảnh; giá là chữ to nhất. Lưới bên dưới không lặp lại các món này.
- **Nút +** (`QuickAdd`): bỏ vào giỏ ngay; món nhiều phân loại thì mở trang món.
- **Thanh mua** (`.buy-bar`): trên điện thoại luôn nằm trên thanh dưới ở trang món.
- **Ô hỏi** (`.ask`): ngay dưới phần mở cửa hàng, kèm câu gợi ý vuốt ngang. Kết quả hiện thành thẻ theo nhóm: món, video, quán; thẻ nào cũng ghi nguồn và mở ngay trong trang.
- **Nút trợ lý** trên điện thoại nằm ở thanh đầu cạnh giỏ, không nổi đè lên nội dung.
- **Video ngắn** (`video.tsx`): mỗi video một màn hình, lướt dọc. Món gắn kèm nằm ngay trên video. Trình phát của TikTok, YouTube... chỉ nạp sau khi người xem bấm đồng ý.
- **Ảnh đại diện shop** (`Mark`): logo thật chủ shop tải lên; chưa có thì hai chữ cái đầu trên màu shop chọn. Không vẽ logo thay shop.
- **Thanh dưới** (`.tabs`) trên điện thoại: Trang chủ, Video, Bản đồ, Đơn, Tôi. Máy tính dùng thanh trên.
- **Voucher** là cuống vé có răng khuyết, bấm phần cuống để chép mã.
- **Thẻ xác nhận**: mọi việc trợ lý soạn đều dừng ở đây chờ người bấm.
- **Nút hai nhịp** (`Sure`): huỷ đơn, tắt live phải bấm lần hai.

## Chuyển động
- Trang chủ: ba thẻ đầu trượt vào một lần.
- Chuyển trang (`router.tsx`): tải dữ liệu và ảnh trang sau trước rồi mới chuyển; ảnh món phóng từ kệ sang trang chi tiết.
- Tắt hết khi máy bật giảm chuyển động.

## Ảnh và video
Ảnh mẫu ở `web/public/photos`, tác giả ghi trong `web/src/credits.json`. Đường dẫn video để sẵn ở `web/public/video.json`. Thêm tệp mới thì phải thêm tác giả.

## Quy tắc
- Vùng chạm từ 44px, viền focus rõ, tôn trọng giảm chuyển động.
- Bo góc: nút và chip bo tròn hết, ô nhập 16px, ảnh 20px, thẻ 24px, khối lớn 28 đến 32px. Liên kết không gạch chân, trừ khi nằm giữa câu. Bóng đổ chỉ cho thứ nổi trên trang.
- Nút đặt hàng, huỷ, tắt live mang `data-page-agent-not-interactive` để Page Agent không bấm được.
- Câu chữ ngắn, nói thẳng, kiểu người bán hàng nói với khách.

## Logo
Túi mua hàng có nút phát video, kèm chữ "treyorder" phông Lexend. Dấu nằm trong `Logo` ở `web/src/ui.tsx` và `web/public/icon.svg`.
