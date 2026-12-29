# Treyorder — hướng dẫn cho Claude

## Dự án
Treyorder là nơi hộ kinh doanh và shop nhỏ mở cửa hàng online riêng trên tên miền phụ: voucher, đánh giá sao, livestream chốt đơn, trợ lý AI cho khách và cho shop. Đọc `PRODUCT.md` (sản phẩm) và `DESIGN.md` (giao diện) trước khi sửa màn hình.

- Stack: React 19, Vite, TypeScript; Node 22.18+ với Hono, `node:sqlite`, `ws`. Node chạy thẳng file `.ts`, nên không dùng `enum`, `namespace` hay parameter property.
- Lệnh: `npm run dev`, `npm run build` (có kiểm kiểu), `npm start` (cổng 8787), `npm test`, `npm run build:demo` (bản xem trên web, không cần máy chủ).
- `server/core.ts`: nghiệp vụ giỏ, đơn, voucher, đánh giá. `agents.ts`: trợ lý. `explore.ts`: trợ lý chung tra video, quán. `site.ts`: kiểu trang và màu của cửa hàng riêng, dùng chung với trình duyệt nên không gọi hàm của Node. `studio.ts`: tên miền phụ (`ROOT_DOMAIN`), lưu giao diện, trợ lý dựng cửa hàng. `live.ts`: phòng live. `app.ts`: API. `db.ts`: bảng dữ liệu. `seed.ts`: dữ liệu mẫu. `places.ts`: chấm sao quán, nhận quán, duyệt. `videos.ts`: video ngắn, nhận đường dẫn, duyệt, tự lấy từ YouTube. `legal.ts`: phản ánh, duyệt hàng, dữ liệu cá nhân, thông tin chủ sàn; căn cứ luật ở `PHAP-LY.md`.
- `web/src/`: `buyer.tsx` khách, `store.tsx` cửa hàng riêng, `studio.tsx` trình dựng cửa hàng, `seller.tsx` quản lý shop, `pic.ts` thu nhỏ ảnh và lấy màu, `live.tsx` livestream, `map.tsx` và `map-view.tsx` bản đồ quán, `route.ts` tìm đường, `video.tsx` video ngắn, `legal.tsx` quy chế, phản ánh, tài khoản, `logo.tsx` tải logo shop, `agent.tsx` khung trợ lý và Page Agent, `ui.tsx` dùng chung, `router.tsx` chuyển trang mượt, `styles.css` toàn bộ CSS, `demo/` thay Node bằng mã chạy trong trình duyệt cho bản xem trên web. Mã trong `server/` dùng thêm hàm nào của Node thì bổ sung vào `demo/node.ts`.
- Dữ liệu bản đồ ở `web/public/map/` do `scripts/map_data.py` tạo từ Overture Maps và OpenStreetMap, không sửa tay. `*-duong.json` do `scripts/route_data.py` tạo. Không cào hay lưu dữ liệu Google Maps. Ảnh không phải của chính quán thì phải ghi "Ảnh minh hoạ". Đã bỏ tin tức và du lịch, không thêm lại. Video mở ngay trong trang, không đẩy khách sang web khác; đường dẫn nguồn để nhỏ. Không bịa đánh giá cho quán thật. Không vẽ hay bịa logo cho shop. Video nền tảng khác chỉ nhúng bằng trình phát chính thức, không tải về.
- Trợ lý không tự làm việc có hậu quả (đặt đơn, đổi giá, tạo voucher, trả lời đánh giá): công cụ `propose_*` tạo đề xuất, người dùng xác nhận. Nút đặt hàng, huỷ, tắt live phải có `data-page-agent-not-interactive`.

## Skill đã cài (`.claude/skills/`)
- **impeccable** (Apache 2.0): thiết kế và kiểm tra giao diện. Bắt đầu bằng `/impeccable init` để tạo `PRODUCT.md` trước khi thiết kế màn hình mới.
- **Bộ marketing skills** (MIT, Corey Haines): SEO, copywriting, CRO, email, pricing, social... Giấy phép nằm ở `.claude/skills/MARKETINGSKILLS-LICENSE.txt`.
- Các skill marketing có thể đọc `.agents/product-marketing.md`. Chạy skill `product-marketing` trước để tạo file này khi bắt đầu làm marketing.
- **grill-me, frontend-design, hyperframes (kèm cli, registry, media-use), agent-browser, find-skills**. agent-browser cần cài CLI: `npm i -g agent-browser && agent-browser install`.

## Quy ước làm việc
- Nhánh phát triển: `claude/hopeful-franklin-q590is`. Không push lên nhánh khác khi chưa được phép.
- Commit ngắn gọn, nêu rõ thay đổi. Không ghi tên model AI vào commit hoặc mô tả PR.
- PR mới luôn tạo ở trạng thái nháp.
- Không commit file bí mật (`.env`, khóa API, `credentials.json`).
