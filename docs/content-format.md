# Định dạng nội dung bài học

Mỗi bài là một file Markdown `src/content/lessons/<slug>.md`, với `<slug>` lấy từ `src/data/curriculum.json`. Có file là trang bài học tự hiển thị nội dung, mục lục và đưa bài vào tìm kiếm toàn văn, không phải khai báo thêm ở đâu.

Xem mọi khối hoạt động thế nào: chạy `npm run dev` rồi mở `http://localhost:5173/#/dev/content`. Nguồn của trang đó là `src/content/sample.md`.

## Quy tắc chung

- Không viết `#` (h1): tên bài, mô tả, thời lượng và bài cần học trước đã lấy từ `curriculum.json`. Bắt đầu từ `##`.
- Mục lục bên phải lấy từ `##` và `###`. Tránh công thức trong tiêu đề.
- 6 phần bắt buộc và quy chuẩn KaTeX: xem `CLAUDE.md`.
- Link nội bộ: `[tên](/lesson/<slug>)`, `[tên](/playground)`. Link tới một mục trong cùng bài: `[tên](#id-muc)`, với id là tiêu đề bỏ dấu, viết thường, nối bằng gạch ngang. Ví dụ `## Câu hỏi kiểm tra` có id `cau-hoi-kiem-tra`.
- Ảnh đặt trong `public/images/` và viết `![mô tả](/images/ten-anh.png)`. Base path của GitHub Pages được thêm tự động.

## Viết và kiểm tra một bài

Mọi bài dùng đúng 6 tiêu đề `##` theo thứ tự: `Trực giác`, `Nền tảng toán học`, `Trực quan hóa và video`, `Code thực hành`, `Bẫy thường gặp trong production`, `Kiểm tra hiểu bài`. Chia nhỏ hơn bằng `###`.

`scripts/check-lessons.mjs` kiểm tra tiêu đề, số từ, quiz, KaTeX, link, ảnh, độ dài dòng code và chạy từng khối Python. Đặt mỗi khối `python` cạnh một khối `output` rỗng rồi dùng `--write` để điền output từ lần chạy thật. Khối `no-run` bị bỏ qua; thêm `--all-python` để chạy cả các khối `no-run` có output, trong môi trường có PyTorch.

```bash
uv venv --python 3.14 /tmp/lesson-env
uv pip install -p /tmp/lesson-env numpy==2.4.6 pandas==3.0.2 \
  scikit-learn==1.8.0 scipy==1.18.0 matplotlib==3.10.8
export PYTHON=/tmp/lesson-env/bin/python
node scripts/check-lessons.mjs --write <slug>   # điền output
npm run check:lessons                           # kiểm tra mọi bài
```

Pyodide là bản 32 bit, nên `dtype` nguyên mặc định là `int32` thay vì `int64`. Ghi rõ `dtype` nếu bài có in nó ra.

Hình minh họa tạo bằng `scripts/figures/*.py` và lưu vào `public/images/`.

## Các khối

### Công thức riêng dòng

`$$` mở và đóng nằm trên dòng riêng. Khối này do `MathBlock` hiển thị và tự cuộn ngang khi dài.

### Code (`CodeBlock`)

````md
```python title="Tên hiển thị trên khối"
import numpy as np

print(np.arange(3))
```

```output
[0 1 2]
```
````

- Khối `output` đặt ngay sau khối `python` trở thành kết quả mong đợi. Lấy từ một lần chạy thật.
- Khối `python` có nút Chạy. Thêm `no-run` sau tên ngôn ngữ (` ```python no-run title="..." `) khi code cần gói không có trong Pyodide, ví dụ PyTorch.
- Mỗi khối chạy trong namespace riêng, nên khối nào cũng phải tự `import` và tự định nghĩa thứ nó dùng.
- Pyodide 314.0.8 dùng Python 3.14, NumPy 2.4.6, pandas 3.0.2, scikit-learn 1.8.0, SciPy 1.18.0, matplotlib 3.10.8. Tạo `output` bằng phiên bản gần với các bản này để hai kết quả khớp nhau.
- Biểu đồ matplotlib chưa hiện được trong trình duyệt. Khối chủ yếu để vẽ thì đặt `no-run`.
- Ngôn ngữ được tô màu: `python`, `bash`, `json`, `yaml`, `sql`, `docker`. Thêm ngôn ngữ khác trong `src/lib/highlight.ts`.
- Dòng code dài quá 76 ký tự sẽ phải cuộn ngang trên desktop.

### Visualizer (`VisualizerSlot`)

````md
```visualizer
optimizer-arena
```
````

Id nằm trong `src/components/visualizers/registry.ts`. Khi viết mục "Thử làm gì với visualizer này?", dùng đúng tên nút và quy ước của mô phỏng:

| Id | Nút thử nhanh | Quy ước cần khớp với bài |
|---|---|---|
| `linear-transform` | Kéo giãn, Đối xứng, Trượt, Xoay 60°, Phản xạ, Suy biến | Cột của A là ảnh của î và ĵ |
| `probability-mle-map` | Không có prior, Prior mạnh nhưng sai, 3 lần tung đều ngửa | Độ mạnh prior s tính bằng số mẫu ảo: MAP = (s·m + tổng) / (s + n). Beta(1 + s·m, 1 + s·(1 − m)); Gaussian có σ = 1 |
| `optimizer-arena` | Convex bowl, Saddle point, Rosenbrock valley, Learning rate quá lớn, Đứng yên tại saddle, Nhiễu giúp thoát saddle | Momentum kiểu PyTorch: v = 0.9v + g. Adam có β₁ = 0.9, β₂ = 0.999. Rosenbrock dùng hệ số 10 |
| `decision-boundary` | Underfitting, Vừa đủ, Overfitting, Bậc cao nhưng có L2 | Loss = BCE trung bình + (λ/2)‖w‖², không phạt bias. Loss hiển thị không gồm phần phạt |
| `backprop-stepper` | Tanh và MSE, ReLU và BCE, ReLU chết, Tanh bão hòa | z = Wx + b, h = φ(z), z = v·h + c. MSE là (ŷ − y)², không có hệ số 1/2 |
| `self-attention` | Ba câu mẫu, Causal mask, Temperature | Vector thiết kế tay, d_k = 4, không lấy từ model thật |
| `serving-memory` | Llama 3 8B, Qwen2.5 14B, Llama 3 70B | GiB = 2³⁰ byte. INT8 và INT4 chỉ nén trọng số, KV-cache ở FP16 |

### Video (`VideoEmbed`)

````md
```video
{
  "title": "Gradient descent, how neural networks learn",
  "source": "3Blue1Brown",
  "searchQuery": "3Blue1Brown gradient descent how neural networks learn"
}
```
````

`searchQuery` là bắt buộc. Chỉ thêm `"youtubeId"` khi `https://www.youtube.com/oembed` đã trả về 200 cho ID đó.

### Quiz (`InteractiveQuiz`)

````md
```quiz id="kiem-tra"
[
  {
    "id": "loss-tang",
    "prompt": "Train loss tăng dần rồi thành `nan`. Nguyên nhân nào đáng kiểm tra đầu tiên?",
    "options": [
      { "text": "Learning rate $\\eta$ quá lớn", "explanation": "Vì sao đúng.", "correct": true },
      { "text": "Mô hình quá nhỏ", "explanation": "Vì sao sai." }
    ]
  }
]
```
````

- Nội dung là JSON nên backslash trong LaTeX phải viết đôi.
- Mỗi câu có đúng một lựa chọn `"correct": true`, và mọi lựa chọn đều có `explanation`. Viết sai cấu trúc thì trang hiện lỗi ngay tại khối đó.
- Điểm lưu theo `<slug>/<id của quiz>`, câu trả lời lưu theo `id` của câu hỏi. Đổi các id này là mất điểm cũ của người học.

### Lời giải (`CollapsibleSolution`)

Dùng 4 dấu backtick để bên trong chứa được khối code:

`````md
````solution title="Lời giải"
Giải thích, công thức và code như trong bài.

```python
print("xong")
```
````
`````
