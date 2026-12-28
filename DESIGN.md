# Thiết kế Treyorder

## Ý chính
App mua sắm hiện đại, video đi trước. Nền trắng, một màu xanh dương mạnh, ảnh món và video thật là phần nhiều màu nhất trên trang. Không dùng đèn lồng, sơn mài, biển hiệu giả hay phông chữ thư pháp.

## Màu (`web/src/styles.css`)
| Biến | Giá trị | Dùng cho |
|---|---|---|
| `--chinh` / `--nhat` | `#2637f5` / `#e9ebff` | Nút chính, mục đang chọn, dải đầu trang chủ / nền nhạt, voucher shop |
| `--gia` / `--cam` | `#cf3510` / `#ffeade` | Giá tiền / voucher toàn sàn |
| `--live` | `#e11d48` | Đang live, số trong giỏ, việc không hoàn lại |
| `--dam` | `#14151c` | Dải trợ lý, chân trang |
| `--ink` / `--ink-2` | `#14151c` / `#595c6b` | Chữ chính / chữ phụ |
| `--nen-2` / `--ke` | `#f5f6f9` / `#eceef4` | Ô tìm, vùng form / nền ảnh |

Video chưa có ảnh bìa dùng nền theo chủ đề: `.t-food`, `.t-fashion`, `.t-travel`, `.t-craft`.

## Chữ
Tiêu đề và tên shop: Lexend 600, 700. Còn lại: Be Vietnam Pro 400, 600, 800.

## Thành phần riêng
- **Video ngắn** (`video.tsx`): mỗi video một màn hình, lướt dọc. Món gắn kèm nằm ngay trên video. Trình phát của TikTok, YouTube... chỉ nạp sau khi người xem bấm đồng ý.
- **Ảnh đại diện shop** (`Mark`): logo thật chủ shop tải lên; chưa có thì hai chữ cái đầu trên màu shop chọn. Không vẽ logo thay shop.
- **Thanh dưới** (`.tabs`) trên điện thoại: Trang chủ, Video, Bản đồ, Đơn, Tôi. Máy tính dùng thanh trên.
- **Voucher** là cuống vé có răng khuyết, bấm phần cuống để chép mã.
- **Thẻ xác nhận**: mọi việc trợ lý soạn đều dừng ở đây chờ người bấm.
- **Nút hai nhịp** (`Sure`): huỷ đơn, tắt live phải bấm lần hai.

## Chuyển động
- Trang chủ: ba video trượt lên một lần.
- Chuyển trang (`router.tsx`): tải dữ liệu và ảnh trang sau trước rồi mới chuyển; ảnh món phóng từ kệ sang trang chi tiết.
- Tắt hết khi máy bật giảm chuyển động.

## Ảnh và video
Ảnh mẫu ở `web/public/photos`, tác giả ghi trong `web/src/credits.json`. Video để sẵn ở `web/public/video`, tác giả và giấy phép ghi trong `web/public/video.json` và hiện ngay trên video. Thêm tệp mới thì phải thêm tác giả.

## Quy tắc
- Vùng chạm từ 44px, viền focus rõ, tôn trọng giảm chuyển động.
- Bo góc: nút và ô nhập 12px, ảnh và khung 16px. Bóng đổ chỉ cho thứ nổi trên trang.
- Nút đặt hàng, huỷ, tắt live mang `data-page-agent-not-interactive` để Page Agent không bấm được.
- Câu chữ ngắn, nói thẳng, kiểu người bán hàng nói với khách.

## Logo
Túi mua hàng có nút phát video, kèm chữ "treyorder" phông Lexend. Dấu nằm trong `Logo` ở `web/src/ui.tsx` và `web/public/icon.svg`. Trên nền tối dùng bản trắng.
