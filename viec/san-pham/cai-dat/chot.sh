#!/usr/bin/env bash
# Lệnh "chot" trên máy chủ
set -euo pipefail
[ -r "$CAU_HINH" ] || { echo "Thêm sudo ở đầu lệnh." >&2; exit 1; }
. "$CAU_HINH"; DAY="$MA/viec/san-pham/cai-dat"
dc(){ docker compose --env-file "$CAU_HINH" -f "$DAY/compose.yml" "$@"; }
bat(){ dc up -d --wait --wait-timeout 90 --force-recreate "$@"; }
sao_luu(){ local f; f="$THU_MUC/sao-luu/chot-$(date +%F-%H%M%S).tgz"; (umask 077; tar -C "$THU_MUC" --exclude='*.moi' -czf "$f.tam" shop cau-hinh.env); mv "$f.tam" "$f"
  ls -1t "$THU_MUC"/sao-luu/chot-*.tgz | tail -n +15 | xargs -r rm --; echo "Đã sao lưu: $f"; }
case "${1:-}" in
bat) bat;;
tat) dc stop;;
nhat-ky) dc logs --tail 100;;
sao-luu) sao_luu;;
khoi-phuc) dc stop chot; THU_MUC="$THU_MUC" bash "$DAY/khoi-phuc.sh" "${2:-}" || { bat; exit 1; }; bat;;
mo-shop) [ $# = 3 ] || { echo 'Ví dụ: sudo chot mo-shop tiem-gom "Tiệm Gốm"'; exit 1; }
  dc exec -T chot node /app/may-chu/mo-shop.mjs "$2" "$3"; dc restart chot >/dev/null 2>&1;;
cho-mo) case "${2:-}" in bat) m=1;; tat) m=0;; *) echo "Ví dụ: sudo chot cho-mo bat   hoặc   sudo chot cho-mo tat"; exit 1;; esac
  if [ $m = 1 ]; then echo "Cho người lạ tự mở shop là vận hành nền tảng trung gian. Luật Thương mại điện tử yêu cầu đăng ký trước khi vận hành."; read -rp 'Bạn đã làm xong thủ tục? Gõ "da xong" để mở: ' x; [ "$x" = "da xong" ] || { echo "Chưa mở."; exit 1; }; fi
  sed -i "s/^MO_SHOP=.*/MO_SHOP=$m/" "$CAU_HINH"; bat chot;;
thong-tin) echo "Luật bắt web công khai chủ nền tảng. Bỏ trống thì giữ như cũ."
  hoi(){ local v cu=${!1:-}; read -rp "$2${cu:+ [$cu]}: " v || true; v=${v:-$cu}; case "$v" in *[\'\"\\\$\`]*) echo "Không dùng dấu nháy, \$ và dấu gạch chéo ngược." >&2; exit 1;; esac; sed -i "/^$1=/d" "$CAU_HINH"; printf "%s='%s'\n" "$1" "$v" >> "$CAU_HINH"; }
  hoi NT_TEN "Tên công ty, hộ kinh doanh hoặc họ tên"; hoi NT_DC "Địa chỉ"; hoi NT_SO "Mã số thuế, giấy đăng ký"; hoi NT_LH "Điện thoại hoặc email nhận khiếu nại"; bat chot;;
cap-nhat) sao_luu; cu=$(git -C "$MA" rev-parse HEAD); git -C "$MA" fetch -q --depth 1 origin "$NHANH"; git -C "$MA" checkout -q --detach FETCH_HEAD
  if dc pull -q && bat; then echo "Đã cập nhật."; else echo "Bản mới không chạy được, quay về bản cũ."; git -C "$MA" checkout -q --detach "$cu"; bat; exit 1; fi;;
kiem-tra) l=0; [ -n "${NT_TEN:-}" ] && [ -n "${NT_DC:-}" ] && [ -n "${NT_LH:-}" ] || echo "Chưa điền chủ nền tảng. Gõ: sudo chot thong-tin";  dc ps --format '{{.Service}}: {{.Status}}'
  may=" $(hostname -I) "; for m in "$MIEN" "www.$MIEN" "thu.$MIEN"; do a=$(getent ahostsv4 "$m" | awk 'NR==1{print $1}' || true)
    if [ -z "$a" ]; then echo "Tên miền $m chưa trỏ đi đâu. Thêm bản ghi loại A về địa chỉ IP của máy này."; l=1
    elif [[ $may != *" $a "* ]]; then echo "Tên miền $m trỏ về $a. Hãy so với IP nơi thuê máy đưa cho bạn."; fi; done
  if [ $l = 0 ]; then if curl -fsS -m 60 -o /dev/null "https://$MIEN/"; then echo "https://$MIEN/ đã mở được."; else echo "Tên miền đúng rồi nhưng https chưa lên. Chờ vài phút, hoặc xem: sudo chot nhat-ky"; l=1; fi; fi; exit $l;;
*) cat <<X
chot kiem-tra                 máy chủ và tên miền có ổn không
chot mo-shop ma "Tên shop"    mở một shop, in ra khoá
chot thong-tin                điền tên, địa chỉ, mã số thuế của chủ nền tảng
chot sao-luu                  sao lưu ngay (mỗi đêm tự làm, giữ 14 bản)
chot khoi-phuc tệp            lấy lại dữ liệu từ một bản sao lưu
chot cap-nhat                 lấy bản mới, hỏng thì tự quay về bản cũ
chot cho-mo bat|tat           cho người lạ tự mở shop hay không
chot nhat-ky | bat | tat
X
esac
