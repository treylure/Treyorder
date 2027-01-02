# Đội agent cho shop

Bộ cài cho Claude Code. Agent soi web của bạn, viết mô tả sản phẩm, soạn trả lời khách, và tự tạo thêm agent riêng cho shop của bạn.

## Cần có
- Claude Code và tài khoản Claude dùng được Claude Code. Phí của Claude trả riêng.
- Python 3 để soi web và soát bài nhanh hơn. Không có thì agent tự làm bằng cách khác, chậm hơn.

## Cài
Giải nén, mở Claude Code rồi gõ hai dòng:

```
/plugin marketplace add <đường dẫn tới thư mục doi-agent-shop>
/plugin install shop@treyorder
```

Mở một thư mục trống dành cho shop, rồi gõ `/shop:bat-dau`.

## Lệnh
| Gõ | Để làm gì |
|---|---|
| `/shop:bat-dau` | Lập hồ sơ shop và tạo agent riêng |
| `/shop:soi tenweb.vn` | Tìm lỗi khiến khách ngại mua |
| `/shop:viet <ảnh, bảng hoặc link>` | Viết mô tả, có soát thông tin bịa |
| `/shop:tra-loi <tin nhắn>` | Soạn trả lời khách theo chính sách |

## Agent không làm
Không tự gửi tin, đăng bài, đổi giá hay chốt đơn. Bạn đọc rồi tự quyết.
