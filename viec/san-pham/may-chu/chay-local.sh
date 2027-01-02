#!/usr/bin/env bash
# Chạy Chốt bằng model trên chính máy này, không gọi AI bên ngoài.
# Cần: Node 20 trở lên và llama-server (máy Mac: brew install llama.cpp). Không có llama-server thì dùng Ollama.
# Dùng: bash chay-local.sh          Chỉ thử model: bash chay-local.sh thu
set -euo pipefail
cd "$(dirname "$0")"
dung(){ echo "Dừng: $*" >&2; exit 1; }
command -v node >/dev/null || dung "chưa có Node. Tải ở nodejs.org, bản 20 trở lên."
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] || dung "Node cũ quá, cần bản 20 trở lên."
if [ "$(uname)" = Darwin ]; then RAM=$(( $(sysctl -n hw.memsize) / 1073741824 )); else RAM=$(awk '/MemTotal/{print int($2/1048576+.5)}' /proc/meminfo); fi
CONG_AI=${CONG_AI:-8081}
# tắt lệnh này là tắt luôn model và máy chủ
AI= WEB=; trap 'kill $AI $WEB 2>/dev/null || true' EXIT; trap 'exit 130' INT TERM
# phần nhìn ảnh nặng thêm khoảng 0,7 GB, máy 8 GB thì bỏ qua. Muốn ép: MAT=1, muốn tắt: MAT=0
MAT=${MAT:-$([ "$RAM" -ge 15 ] && echo 1 || echo 0)}
# 4 ngăn nhớ cho nhiều shop. Máy ít RAM thì bớt ngăn, không đổi sang model nhỏ hơn vì nhỏ hơn 4B hay chọn sai.
if [ "$RAM" -ge 15 ]; then NGAN=4 KHO=3072; elif [ "$RAM" -ge 8 ]; then NGAN=2 KHO=1024; else dung "máy có ${RAM} GB RAM, model 4B cần từ 8 GB, nên dùng 16 GB."; fi
echo "Máy có ${RAM} GB RAM, chạy model 4B với ${NGAN} ngăn nhớ."
if command -v "${LLAMA:-llama-server}" >/dev/null; then
  if [ -n "${TEP_MODEL:-}" ]; then [ -f "$TEP_MODEL" ] || dung "không thấy tệp $TEP_MODEL"; M=(-m "$TEP_MODEL"); if [ -n "${TEP_MAT:-}" ] && [ "$MAT" = 1 ]; then [ -f "$TEP_MAT" ] || dung "không thấy tệp $TEP_MAT"; M+=(--mmproj "$TEP_MAT"); fi
  else M=(-hf "${KHO_MODEL:-unsloth/Qwen3.5-4B-GGUF:Q4_K_M}"); if [ "$MAT" = 1 ]; then echo "Lần đầu sẽ tải model và phần nhìn ảnh, khoảng 3,4 GB."; else M+=(--no-mmproj); echo "Lần đầu sẽ tải model khoảng 2,7 GB."; fi; fi
  "${LLAMA:-llama-server}" "${M[@]}" --host 127.0.0.1 --port "$CONG_AI" -c $((NGAN*4096)) -np "$NGAN" --cache-ram "$KHO" ${THEM_LLAMA:-} >llama.log 2>&1 &
  AI=$!
  until curl -fs "http://127.0.0.1:$CONG_AI/health" >/dev/null 2>&1; do kill -0 $AI 2>/dev/null || { tail -5 llama.log >&2; dung "model không chạy được."; }; sleep 1; done
  export AI_KIEU=openai AI_URL="http://127.0.0.1:$CONG_AI/v1" AI_MODEL=local; THU=("$AI_URL" local)
elif command -v ollama >/dev/null; then
  export AI_MODEL=${AI_MODEL:-qwen3.5:4b}; ollama show "$AI_MODEL" >/dev/null 2>&1 || ollama pull "$AI_MODEL"; THU=()
  echo "Đang dùng Ollama. Một máy chạy nhiều shop thì nên cài llama-server, đổi shop không phải đọc lại hàng."
else dung "chưa có llama-server hay Ollama. Máy Mac gõ: brew install llama.cpp"; fi
if [ "${1:-}" = thu ]; then node thu-chat-luong.mjs ${THU[@]+"${THU[@]}"}; else mkdir -p "${THU_MUC_SHOP:-shop}"; echo "Đang bật. Mở http://127.0.0.1:${CONG:-8080}/"; node may.mjs & WEB=$!; wait $WEB; fi
