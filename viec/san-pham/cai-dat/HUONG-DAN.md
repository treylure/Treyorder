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
sudo chot kiem-tra
```
Lệnh đầu in ra địa chỉ quản lý và khoá. Cất khoá cho kỹ. Lệnh sau cho biết tên miền và https đã ổn chưa.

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

## Trước khi cho người lạ mở shop
Chức năng này đang khoá. Cho người khác tự mở shop để bán là nền tảng thương mại điện tử trung gian. Theo Luật Thương mại điện tử 122/2025/QH15, có hiệu lực từ 1/7/2026, chủ nền tảng loại này phải là pháp nhân, phải đăng ký trước khi vận hành và phải xác thực người bán. Web chỉ bán hàng của mình cũng có thể có thủ tục riêng. Hãy hỏi Bộ Công Thương hoặc luật sư. Xong thủ tục thì gõ `sudo chot cho-mo bat`.
