# Treyorder — hướng dẫn cho Claude

## Dự án
Treyorder là nền tảng để người bán hàng Việt Nam tự mở web bán hàng riêng trên tên miền phụ, cách làm việc giống Shopify. Đề bài nằm ở `MASTER-PROMPT.md`: đọc trước khi làm, chỉ làm đúng giai đoạn đang ghi. `DESIGN.md` nói về giao diện.

- Stack: React 19, Vite, TypeScript; Node 22.18+ với Hono và `node:sqlite`. Node chạy thẳng file `.ts`, nên không dùng `enum`, `namespace` hay parameter property.
- Lệnh: `npm run dev`, `npm run build` (có kiểm kiểu), `npm start` (cổng 8787), `npm test`, `npm run build:demo` (bản xem thử chạy hoàn toàn trong trình duyệt).
- `server/`: `db.ts` bảng dữ liệu; `shop.ts` phần quản trị; `sell.ts` tính tiền và đặt đơn; `theme.ts` mẫu, khối, màu (dùng chung với trình duyệt, không gọi hàm của Node); `util.ts` kiểm dữ liệu, mật khẩu, giới hạn lượt; `app.ts` API; `index.ts` tệp tĩnh và HTML theo tên miền phụ; `session.ts`, `files.ts` là phần bản xem thử thay bằng tệp trong `web/src/demo/`.
- `web/src/`: `landing.tsx` trang giới thiệu, đăng ký; `store.tsx` web của shop; `admin/` trang quản trị, `admin/design.tsx` trình sửa giao diện; `ui.tsx`, `lib.ts` dùng chung. CSS chia theo `base`, `landing`, `store`, `admin`.
- Mã trong `server/` (trừ `index.ts`) phải chạy được trong trình duyệt: cần thêm hàm của Node thì phải có bản thay ở `web/src/demo/`.
- Tiền là số nguyên đồng, tính ở `sell.ts`. Mọi truy vấn quản trị phải lọc theo `shop_id`; dùng `own()` để lấy một mục.
- Shop mới bắt đầu trống. Không thêm dữ liệu mẫu, không bịa đánh giá, không vẽ hay bịa logo cho shop. Không chép mã, hình, tên hay logo của Shopify.
- Đã bỏ tin tức và du lịch, không thêm lại.
- Khi thêm trợ lý AI: trợ lý không tự làm việc có hậu quả (đặt đơn, đổi giá, tạo mã giảm giá, trả lời đánh giá), chỉ đề xuất để người dùng xác nhận.

## Skill đã cài (`.claude/skills/`)
- **impeccable** (Apache 2.0): thiết kế và kiểm tra giao diện. Bắt đầu bằng `/impeccable init` để tạo `PRODUCT.md` trước khi thiết kế màn hình mới.
- **Bộ marketing skills** (MIT, Corey Haines): SEO, copywriting, CRO, email, pricing, social... Giấy phép nằm ở `.claude/skills/MARKETINGSKILLS-LICENSE.txt`.
- Các skill marketing có thể đọc `.agents/product-marketing.md`. Chạy skill `product-marketing` trước để tạo file này khi bắt đầu làm marketing.
- **grill-me, frontend-design, hyperframes (kèm cli, registry, media-use), agent-browser, find-skills**. agent-browser cần cài CLI: `npm i -g agent-browser && agent-browser install`.
- **prompt-master** (MIT, Nidhin Joseph Nelson, bản 1.8.2): viết prompt cho công cụ AI. Dùng khi sửa `MASTER-PROMPT.md` hoặc viết prompt cho giai đoạn sau.

## Quy ước làm việc
- Nhánh phát triển: `claude/hopeful-franklin-q590is`. Không push lên nhánh khác khi chưa được phép.
- Commit ngắn gọn, nêu rõ thay đổi. Không ghi tên model AI vào commit hoặc mô tả PR.
- PR mới luôn tạo ở trạng thái nháp.
- Không commit file bí mật (`.env`, khóa API, `credentials.json`).
