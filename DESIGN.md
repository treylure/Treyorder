# Thiết kế Treyorder

## Ý chính
Phố lên đèn ở Hội An. Ảnh chụp thật là chất liệu chính, không dùng hình vẽ minh hoạ. Đỏ sơn mài và ánh đèn vàng đi theo ảnh. Khu bán hàng nền trắng, yên, dễ quét mắt.

## Màu (`web/src/styles.css`)
| Biến | Giá trị | Dùng cho |
|---|---|---|
| `--son` / `--son-dam` | `#a31621` / `#4d0b12` | Đầu trang, nút chính, mục đang chọn / nền tối, chân trang |
| `--den` | `#ffd166` | Nút chính trên ảnh và nền tối |
| `--live` | `#d7261e` | Chỉ cho đang live và việc không hoàn lại |
| `--ink` / `--ink-2` | `#221314` / `#66504f` | Chữ chính / chữ phụ |
| `--nen-2` | `#f8f3f2` | Vùng form, thanh bên |
| `--vang` / `--hong` | `#ffe9b3` / `#f8dcd6` | Voucher shop, việc cần làm / voucher toàn sàn |

## Chữ
- Tiêu đề phần khách xem: Phudu 700, kiểu chữ biển hiệu Việt.
- Giao diện: Be Vietnam Pro 400, 600, 800.
- Bungee, Pacifico, Paytone One, Lobster: chỉ nằm trên biển hiệu của shop.

## Thành phần riêng
- **Mặt tiền** (`ShopFront`): ảnh shop, biển hiệu treo phía trên và đổ bóng xuống ảnh. Shop tự đổi ảnh, màu và chữ.
- **Voucher** là cuống vé có răng khuyết, bấm phần cuống để chép mã.
- **Thẻ xác nhận** viền vàng: mọi việc trợ lý soạn đều dừng ở đây chờ người bấm.
- **Nút hai nhịp** (`Sure`): huỷ đơn, tắt live phải bấm lần hai.

## Chuyển động
- Trang chủ: đèn lồng sáng dần lên một lần, rồi trôi nhẹ khi cuộn.
- Chuyển trang (`router.tsx`): tải dữ liệu và ảnh trang sau trước rồi mới chuyển; ảnh món phóng từ kệ sang trang chi tiết.
- Tắt hết khi máy bật giảm chuyển động.

## Ảnh
Nằm ở `web/public/photos`, giấy phép CC BY 2.0. Tác giả ghi trong `web/src/credits.json` và hiện ở trang `/nguon-anh`. Thêm ảnh mới thì phải thêm tác giả.

## Quy tắc
- Vùng chạm từ 44px, viền focus rõ, tôn trọng giảm chuyển động.
- Bo góc: nút 6px, vùng 8px. Bóng đổ chỉ cho thứ nổi trên trang (nút và khung trợ lý).
- Nút đặt hàng, huỷ, tắt live mang `data-page-agent-not-interactive` để Page Agent không bấm được.
- Câu chữ ngắn, nói thẳng, kiểu người bán hàng nói với khách.

## Logo
Đèn lồng lụa đỏ nẹp vàng và chữ Pacifico đúc đồng, dựng 3D (`web/public/logo.webp`, nền trong suốt). Đặt trên nền son hoặc nền tối; biểu tượng riêng chiếc đèn là `web/public/icon.png`. Không vẽ lại bằng chữ phẳng.
