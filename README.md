# Treyorder

Nền tảng tự mở web bán hàng cho shop Việt Nam, cách làm việc giống Shopify. Đề bài: [MASTER-PROMPT.md](MASTER-PROMPT.md).

## Chạy thử
Cần Node 22.18 trở lên.

```
npm install
npm run dev        # mở http://localhost:5173
npm test
npm run build && npm start   # cổng 8787
npm run build:demo # bản xem thử trong dist-demo/, không cần máy chủ
```

Web của shop trên máy: `http://<tên shop>.localhost:8787` hoặc `http://localhost:8787/s/<tên shop>`.

## Đưa lên mạng
1. Đặt biến như `.env.example`.
2. Trỏ DNS `*.tenmien.vn` và `tenmien.vn` về máy chủ, xin chứng chỉ cho `*.tenmien.vn`.
3. Proxy phía trước phải giữ nguyên tiêu đề `Host` và gửi `X-Forwarded-For`, `X-Forwarded-Proto`.
4. Sao lưu thư mục `DATA_DIR`: có cơ sở dữ liệu và ảnh.

Chưa có tên miền thì để trống `ROOT_DOMAIN`, web của shop nằm ở `/s/<tên shop>`.
