# Thiết kế Treyorder

## Ý chính
Con phố Việt: tường vàng, cửa sắt xanh, mỗi shop một biển hiệu tự làm. Phần khách xem thì có màu phố; khu bán hàng thì nền trắng, yên, dễ quét mắt.

## Màu (`web/src/styles.css`)
| Biến | Giá trị | Dùng cho |
|---|---|---|
| `--tuong` | `#ffc62b` | Tường: đầu trang chủ, khung thử biển, nút trên nền xanh |
| `--cua` / `--cua-dam` | `#0b5a4f` / `#073f38` | Đầu trang, nút chính, mục đang chọn |
| `--do` | `#c8281c` | Chỉ cho đang live và việc không hoàn lại |
| `--ink` / `--ink-2` | `#10241f` / `#48605a` | Chữ chính / chữ phụ |
| `--nen-2` | `#f0f5f3` | Vùng form, thanh bên |
| vàng nhạt | `#ffe9ac` | Voucher shop, việc cần làm, đơn vừa chốt |
| xanh nhạt | `#bfe3d6` | Voucher toàn sàn, đơn đang đi |

## Chữ
- Giao diện: Be Vietnam Pro 400, 600, 800.
- Bungee, Pacifico, Paytone One, Lobster: chỉ nằm trên biển hiệu và tên shop.

## Thành phần riêng
- **Mặt tiền** (`Front`): biển, mái hiên, kệ hàng. Màu và kiểu chữ do shop chọn.
- **Cửa cuốn** kéo lên khi mở trang chủ là chuyển động đáng chú ý duy nhất. Shop đóng cửa hoặc chưa phát live thì cửa cuốn hạ xuống.
- **Voucher** là cuống vé có răng khuyết, bấm phần cuống để chép mã.
- **Thẻ xác nhận** viền vàng: mọi việc trợ lý soạn đều dừng ở đây chờ người bấm.

## Quy tắc
- Vùng chạm từ 44px, viền focus rõ, tôn trọng giảm chuyển động.
- Bo góc: nút 6px, vùng 8px. Bóng đổ chỉ cho thứ nổi trên trang (nút và khung trợ lý).
- Nút đặt hàng, huỷ, tắt live mang `data-page-agent-not-interactive` để Page Agent không bấm được.
- Câu chữ ngắn, nói thẳng, kiểu người bán hàng nói với khách.
