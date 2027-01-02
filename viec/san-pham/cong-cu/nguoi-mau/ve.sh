#!/bin/bash
# ve.sh ra.png W H seed "câu" [ảnh gốc...]   tạm dừng mắt nhỏ trong lúc vẽ
cd "$(dirname "$0")"; ra=$1 W=$2 H=$3 S=$4 P=$5; shift 5; R=(); for x in "$@"; do R+=(-r "$x"); done
M=$(pgrep -f "python3 day4.py --mat b16" | tr "\n" " "); [ -n "$M" ] && kill -STOP $M; trap "[ -n \"$M\" ] && kill -CONT $M" EXIT
b=$(ls moi/*/vendor/stable-diffusion.cpp/build/bin/sd-cli)
time $b --diffusion-model mo/flux-2-klein-4b-Q4_K_M.gguf --vae mo/vae.safetensors --llm mo/Qwen3-4B-Q4_K_M.gguf -p "$P" "${R[@]}" --cfg-scale 1.0 --steps 4 --sampling-method euler -W $W -H $H -s $S --diffusion-fa --vae-tiling --mmap -t 4 -o $ra
