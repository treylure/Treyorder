#!/usr/bin/env bash
# Khôi phục từ một bản sao lưu: sudo chot khoi-phuc /srv/chot/sao-luu/chot-....tgz
set -euo pipefail
f=${1:-}; [ -f "$f" ] || { echo "Không thấy tệp sao lưu. Xem các bản đang có: ls $THU_MUC/sao-luu" >&2; exit 1; }
f=$(realpath "$f"); tam=$(mktemp -d -p "$THU_MUC"); trap 'rm -rf -- "$tam"' EXIT
tar -C "$tam" --no-same-owner -xzf "$f" shop; chown -R 1000:1000 "$tam/shop"; chmod 700 "$tam/shop"
cu="$THU_MUC/shop-truoc-$(date +%F-%H%M%S)"; mv "$THU_MUC/shop" "$cu"; mv "$tam/shop" "$THU_MUC/shop"
echo "Đã khôi phục. Dữ liệu trước đó vẫn còn ở $cu"
