# Gợi ý giá thuê nhà trọ

Chủ nhà điền thông tin phòng, dịch vụ trả về một mức giá gợi ý kèm khoảng thấp – cao.
Đây là khung code của [dự án tổng kết](https://nguyenphm.github.io/ml-course/#/lesson/du-an-tong-ket):
chạy được ngay, đủ các phần từ dữ liệu tới giám sát, để bạn thay bằng đề tài của mình.

**Dữ liệu là mô phỏng.** `data/nha-tro.csv` do máy sinh ra cho khóa học, thành phố và các khu đều
không có thật. Đừng dùng mô hình này để định giá nhà thật.

## Chạy thử

Cần Python từ 3.11 đến 3.14. Bản 3.15 chưa cài được: numpy, pandas và scikit-learn ở phiên bản ghi trong
`requirements.txt` chưa có bản dựng sẵn cho nó. Máy có nhiều bản Python thì chỉ rõ bản muốn dùng, ví dụ
`py -V:3.14 -m venv .venv` trên Windows, `python3.14 -m venv .venv` trên macOS và Linux.

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt

python -m gia_thue.train           # học, chấm điểm, lưu models/gia-thue.joblib
python -m pytest -q                # 11 test
uvicorn gia_thue.app:app --reload  # mở http://localhost:8000/docs để bấm thử
```

Chạy bằng Docker, sau khi đã huấn luyện:

```bash
docker build -t gia-thue .
docker run -d --name api -p 8000:8000 gia-thue
```

Đo độ trễ và xem dữ liệu có đổi không:

```bash
python tai_thu.py http://localhost:8000
docker logs api > yeu-cau.jsonl
python -m gia_thue.giam_sat yeu-cau.jsonl
```

## Kết quả

| | |
|---|---|
| Bài toán | hồi quy: đoán giá thuê, đơn vị triệu đồng một tháng |
| Chia dữ liệu | học trên tin trước 1/10/2025, thi trên tin từ 1/10/2025 |
| Mô hình | hồi quy tuyến tính có phạt (Ridge) trên log của giá |
| Tiêu chí | ít nhất 80% tin lệch không quá 15% |
| Đạt được | 89% tin lệch không quá 15%, sai số trung bình 0,32 triệu |

## Trong thư mục có gì

| File | Việc |
|---|---|
| `gia_thue/du_lieu.py` | dọn dữ liệu và tạo đặc trưng, dùng chung cho huấn luyện và phục vụ |
| `gia_thue/train.py` | huấn luyện, chấm điểm, chỉ lưu mô hình khi đạt tiêu chí |
| `gia_thue/app.py` | API: `POST /goi-y`, `GET /health` |
| `gia_thue/giam_sat.py` | so yêu cầu thật với dữ liệu huấn luyện bằng PSI |
| `tests/` | test cho phần dọn dữ liệu và cho API |
| `tai_thu.py` | gọi API từ nhiều luồng cùng lúc, đo độ trễ |
| `Dockerfile`, `.github/workflows/ci.yml` | đóng gói và kiểm tra tự động mỗi lần push |

## Giới hạn đã biết

- Mô hình không biết hướng nhà, tình trạng thật của phòng hay hợp đồng dài bao lâu.
- Mô hình không biết giá thuê tăng dần theo thời gian. Trong tập thi, giá thật đã cao hơn giá đoán khoảng 4%,
  và sẽ còn lệch thêm. Hãy huấn luyện lại mỗi khi có dữ liệu mới.
- Khu chưa từng thấy vẫn có giá gợi ý, nhưng chỉ dựa vào khoảng cách tới trung tâm.
- Khoảng thấp – cao chứa khoảng 80% số tin trong tập thi, không phải mọi tin.
