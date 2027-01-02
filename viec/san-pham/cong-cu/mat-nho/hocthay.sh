#!/bin/bash
# chạy lại lúc nào cũng được, mỗi bước tự bỏ qua phần đã xong
cd /tmp/claude-0/s/706141750012/scratchpad/d4; while pgrep -f "day4.py --mat" >/dev/null; do sleep 15; done
grep -q "^XONG" m1.log || python3 day4.py --mat b16 --ten m1 --khoa 5 --bo .35 --anh 330000 --dau dau_b16.pt --nen 1 >> m1.log 2>&1
grep -q "^XONG" m1.log || exit 1
[ -s cham_m1.log ] || { python3 nen16.py m_m1.pt r_m1 > nen_m1.log 2>&1; python3 chamghep.py r_m1 > cham_m1.log 2>&1; }
touch m1.xong
[ -s pe_nhan.pt ] || python3 thaype.py >> pe.log 2>&1
python3 day5.py --mat b16 --ten c1 --khoa 5 --bo .35 --anh 110000 --lr 1.5e-5 --tu m_m1.pt --nen 1 >> c1hoc.log 2>&1
