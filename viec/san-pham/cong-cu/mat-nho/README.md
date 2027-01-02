# Dạy mắt nhỏ: có thầy, có bạn cùng học

- `thithay.py`, `chamthay.py`: thi chọn thầy. 3.200 ảnh học, 504 ảnh dò chụp xấu. Kết quả 2027-01-02: Perception Encoder L 73,6; SigLIP 2 So400m 71,4; mắt mới đang dạy 75,2; mắt cũ 57,7. Ghép thầy Perception Encoder với mắt mới được 79,6, nên chọn thầy này.
- `thaype.py`: thầy xem 20.000 ảnh, ghi nhãn mềm chấm chéo 5 phần.
- `day5.py`: mắt mới và mắt cũ học cùng ảnh, cùng nghe thầy; ảnh nào đứa kia chắc đáp án hơn thì học theo đứa kia.
- `chamghep.py`: chấm đúng như app chạy, trên 4 đề không dùng để dạy.
- `hocthay.sh`: chạy trọn chuỗi, ngắt thì chạy lại là làm tiếp.

Đường dẫn trong mã trỏ tới thư mục làm việc tạm; ảnh học và mô hình nặng nên không lưu ở đây. Giấy phép: Perception Encoder và SigLIP 2 là Apache 2.0. Không dùng MetaCLIP 2 (cấm thương mại) và DFN (chỉ cho nghiên cứu).
