# Treyorder — hướng dẫn cho Claude

## Dự án
Treyorder hiện mới có README và chưa có mã nguồn. Khi bắt đầu xây dựng, cập nhật file này với: sản phẩm làm gì, stack công nghệ, cách chạy và kiểm thử, và cấu trúc thư mục.

## Skill đã cài (`.claude/skills/`)
- **impeccable** (Apache 2.0): thiết kế và kiểm tra giao diện. Bắt đầu bằng `/impeccable init` để tạo `PRODUCT.md` trước khi thiết kế màn hình mới.
- **Bộ marketing skills** (MIT, Corey Haines): SEO, copywriting, CRO, email, pricing, social... Giấy phép nằm ở `.claude/skills/MARKETINGSKILLS-LICENSE.txt`.
- Các skill marketing có thể đọc `.agents/product-marketing.md`. Chạy skill `product-marketing` trước để tạo file này khi bắt đầu làm marketing.

## Quy ước làm việc
- Nhánh phát triển: `claude/hopeful-franklin-q590is`. Không push lên nhánh khác khi chưa được phép.
- Commit ngắn gọn, nêu rõ thay đổi. Không ghi tên model AI vào commit hoặc mô tả PR.
- PR mới luôn tạo ở trạng thái nháp.
- Không commit file bí mật (`.env`, khóa API, `credentials.json`).
