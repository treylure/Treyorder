# Người mẫu ảnh: vẽ, tách lớp, thử

Chạy lần lượt, mỗi lúc một việc nặng (vẽ cần khoảng 6,5 GB bộ nhớ, tách nền khoảng 4 GB):

1. `./mac.sh` vẽ người mẫu mặc đồ từ `nu1.png`, `nam1.png`. Ảnh đã có thì bỏ qua. Mỗi ảnh 7 đến 14 phút nếu máy không có GPU.
2. `python3 tach.py mac-nu-d` tách nền, ra `mac-nu-d-c.png`.
3. `python3 mac.py nu-d` cắt từng món thành lớp, ghi vào `chot/nguoi-that/` và `mac.json`.
4. `python3 xemmac.py xem.png nu:vay,non nam:khoac` ghép thử để nhìn bằng mắt.
5. `python3 bat.py` bật các món đã có trong app.
6. `node thu-phoi-do.cjs dt nu`, rồi `dt nam`, `may nu`, `dt320 nam`, `hong nu`; `node thu-dung-3d.cjs dt`.

Không để mô hình trong kho mã vì nặng. Cần đặt vào `mo/`: `flux-2-klein-4b-Q4_K_M.gguf`, `vae.safetensors`, `Qwen3-4B-Q4_K_M.gguf` (Apache 2.0) và `bi32.onnx` (BiRefNet lite, MIT). Chương trình vẽ là `sd-cli` của stable-diffusion.cpp (MIT), để trong `moi/`.

## Chủ shop tự ướm đồ

`chot/uomdo.js` tách món khỏi nền, tìm mốc (cổ, vai, nách, lai hoặc lưng, đũng, ống), nắn vải theo dáng người mẫu. Làm được áo tay ngắn và quần dài chụp thẳng, trải phẳng. Thử trọn đường: `node thu-uom-do.cjs dt|may <ảnh áo> <ảnh quần>` (tên tệp không dấu).
