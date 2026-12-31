#!/usr/bin/env bash
# Cài Chốt lên máy chủ Ubuntu 22.04 trở lên. Chạy: sudo bash cai.sh ten-mien-cua-ban.vn
set -euo pipefail
MIEN=$(printf %s "${1:-}" | tr 'A-Z' 'a-z'); THU_MUC=${THU_MUC:-/srv/chot}; MA=${MA:-/opt/chot}
NGUON=${NGUON:-https://github.com/treylure/treyorder.git}; NHANH=${NHANH:-claude/hopeful-franklin-q590is}
dung(){ echo "Dừng: $*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || dung "chạy bằng quyền quản trị, thêm sudo ở đầu lệnh."
[[ $MIEN =~ ^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$ ]] || dung "thiếu tên miền. Ví dụ: sudo bash cai.sh tiemcuatoi.vn"
. /etc/os-release; [ "$ID" = ubuntu ] || dung "bộ cài này chỉ dành cho Ubuntu 22.04 trở lên."
[ ! -e "$THU_MUC/cau-hinh.env" ] || dung "máy này đã cài rồi. Muốn cập nhật thì gõ: sudo chot cap-nhat"

echo "1/4 Cài Docker và git"
if ! { command -v docker && docker compose version && command -v git && command -v curl; } >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive; apt-get update -q; apt-get install -y -q docker.io docker-compose-v2 git curl
  systemctl enable --now docker
fi

echo "2/4 Tải mã"
[ -d "$MA/.git" ] || { git clone -q --depth 1 --filter=blob:none --sparse --branch "$NHANH" "$NGUON" "$MA"; git -C "$MA" sparse-checkout set viec/san-pham/chot viec/san-pham/may-chu viec/san-pham/cai-dat; }

echo "3/4 Tạo chỗ cất dữ liệu ở $THU_MUC"
install -d -m 700 "$THU_MUC" "$THU_MUC/caddy" "$THU_MUC/sao-luu"; install -d -m 700 -o 1000 -g 1000 "$THU_MUC/shop"
printf 'MIEN=%s\nTHU_MUC=%s\nMA=%s\nNHANH=%s\nMO_SHOP=0\n' "$MIEN" "$THU_MUC" "$MA" "$NHANH" > "$THU_MUC/cau-hinh.env"
[ -z "${THEM_CAU_HINH:-}" ] || printf '%b\n' "$THEM_CAU_HINH" >> "$THU_MUC/cau-hinh.env"
printf '#!/bin/sh\nCAU_HINH=%s exec bash %s/viec/san-pham/cai-dat/chot.sh "$@"\n' "$THU_MUC/cau-hinh.env" "$MA" > /usr/local/bin/chot; chmod 755 /usr/local/bin/chot
printf 'PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\n17 3 * * * root /usr/local/bin/chot sao-luu >/dev/null\n' > /etc/cron.d/chot

echo "4/4 Bật máy chủ"
chot bat; chot kiem-tra || true
cat <<X

Đã cài xong. Việc tiếp theo:
1. Mở shop của bạn:   sudo chot mo-shop ten-shop "Tên shop"
2. Điền chủ nền tảng: sudo chot thong-tin
3. Xem tình trạng:    sudo chot kiem-tra
Chức năng cho người lạ tự mở shop đang khoá. Đọc phần thủ tục trong HUONG-DAN.md trước khi mở.
X
