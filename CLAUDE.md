# Treyorder: đội agent làm việc

Mục tiêu của người dùng: kiếm tiền hợp pháp bằng đội agent. Phần web bán hàng đã bỏ, không làm lại trừ khi được yêu cầu.

- Gõ `/lam-viec` để đội làm bước tiếp theo. Cách phối hợp nằm ở `.claude/skills/lam-viec/SKILL.md`.
- Agent nằm ở `.claude/agents/`: `tim-co-hoi`, `tim-khach`, `viet-chao-hang`, `lam-san-pham`, `dung-hinh` (phối đồ và dựng 3D của app Chốt), `kiem-tra`.
- Kết quả nằm ở `viec/`. Nhật ký ở `viec/NHAT-KY.md`.
- Skill hỗ trợ ở `.claude/skills/`: bộ marketing (MIT, Corey Haines), prompt-master (MIT), impeccable (Apache 2.0), frontend-design, replica (MIT, Jake Schincariol, 11 skill dựng lại app), hyperframes và các skill khác. Giữ nguyên tệp giấy phép.

## Quy tắc
- Không bịa số liệu, khách hàng, đánh giá. Không hứa chắc doanh thu.
- Agent chỉ soạn, người dùng duyệt rồi tự gửi, đăng, chi và nhận tiền.
- Không thu thập thông tin riêng của cá nhân. Không gửi hàng loạt.
- Trả lời bằng tiếng Việt, ngắn, dễ hiểu.

## Git
- Nhánh: `claude/hopeful-franklin-q590is`. Không push lên nhánh khác khi chưa được phép.
- Commit ngắn gọn. Không ghi tên model AI vào commit hoặc mô tả PR. PR mới luôn ở trạng thái nháp.
- Không commit file bí mật (`.env`, khóa API, `credentials.json`).
