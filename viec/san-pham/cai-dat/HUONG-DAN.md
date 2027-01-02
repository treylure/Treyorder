# Đưa Chốt lên mạng

Bạn cần hai thứ, và phải tự trả tiền: một tên miền và một máy chủ. Cài đặt chỉ có một lệnh.

## 1. Thuê máy chủ
- Hệ điều hành: **Ubuntu 24.04** (22.04 cũng được). RAM 2 GB, ổ 20 GB trở lên, có địa chỉ IPv4 riêng.
- Cỡ này chạy web, đặt hàng, tin nhắn và phần phối đồ bằng luật có sẵn. Muốn chạy thêm model 4B thì cần máy RAM lớn hơn, xem `../may-chu/HUONG-DAN.md`.
- Nơi thuê sẽ gửi cho bạn địa chỉ IP và mật khẩu. Đừng gửi mật khẩu cho ai, kể cả trong khung chat.

## 2. Mua tên miền và trỏ về máy
Ở trang quản lý tên miền, thêm hai bản ghi:

| Loại | Tên | Giá trị |
|---|---|---|
| A | `@` | IP của máy |
| A | `*` | IP của máy |

Bản ghi `*` để mỗi shop có web riêng, như `ten-shop.tiemcuatoi.vn`.

## 3. Cài
Mở Terminal (máy Mac) hoặc PowerShell (Windows), vào máy chủ bằng `ssh root@IP-CUA-MAY`, rồi dán:

```
curl -fsSLO https://raw.githubusercontent.com/treylure/treyorder/claude/hopeful-franklin-q590is/viec/san-pham/cai-dat/cai.sh
sudo bash cai.sh tiemcuatoi.vn
```

Đổi `tiemcuatoi.vn` thành tên miền của bạn. Nơi thuê máy có tường lửa thì mở cổng 80 và 443.

## 4. Mở shop của bạn
```
sudo chot mo-shop tiem-gom "Tiệm Gốm"
sudo chot thong-tin
sudo chot kiem-tra
```
Lệnh đầu in ra địa chỉ quản lý và khoá. Cất khoá cho kỹ. Lệnh thứ hai điền tên, địa chỉ, mã số thuế của chủ nền tảng, luật bắt công khai. Lệnh cuối cho biết tên miền và https đã ổn chưa.

## Lệnh hay dùng
| Lệnh | Việc |
|---|---|
| `sudo chot kiem-tra` | xem tình trạng |
| `sudo chot cap-nhat` | lấy bản mới, sao lưu trước, hỏng thì tự quay về bản cũ |
| `sudo chot sao-luu` | sao lưu ngay. Mỗi đêm tự làm, giữ 14 bản |
| `sudo chot khoi-phuc tệp` | lấy lại dữ liệu từ một bản sao lưu |
| `sudo chot nhat-ky` | xem máy báo gì khi có lỗi |

Bản sao lưu nằm cùng máy, máy hỏng là mất. Mỗi tuần nên chép về máy của bạn:
`scp root@IP-CUA-MAY:/srv/chot/sao-luu/chot-*.tgz .`
Trong đó có tên, số điện thoại và địa chỉ của khách, nên giữ kín.

## Địa chỉ web của từng shop
- Tên miền phụ: mở shop `tiem-gom` là có ngay `tiem-gom.tiemcuatoi.vn`, không phải mua thêm.
- Tên miền riêng: shop mua `tiemgom.vn`, điền ở Cài đặt rồi trỏ DNS theo hướng dẫn hiện ra.
- Cả hai dùng chung hàng, đơn và tin nhắn với gian trên nền tảng. Cuối trang có đường nối qua lại.

## Thủ tục theo luật
Nguồn: Luật Thương mại điện tử 122/2025/QH15 và Nghị định 248/2026/NĐ-CP, có hiệu lực từ 1/7/2026. Đây không phải tư vấn pháp lý.

- Web chỉ bán hàng của mình, có đặt hàng: thông báo với UBND cấp tỉnh trên Cổng dịch vụ công quốc gia, được xác nhận rồi mới chạy (Nghị định 248, điều 23, 24).
- Cho người khác mở shop: phải là pháp nhân, có người chuyên trách, có đề án, đăng ký và được Bộ Công Thương xác nhận rồi mới chạy (điều 25 đến 27). Phải xác thực danh tính người bán từ 1/1/2027 và duyệt món trước khi hiện. **Hai phần này Chốt chưa có.**
- Nội dung cần nộp hoặc xem lại nằm ở `/thong-tin` và `ten-shop.tiemcuatoi.vn/thong-tin`.

Chức năng tự mở shop đang khoá. Xong thủ tục và có đủ hai phần trên thì mới gõ `sudo chot cho-mo bat`.
