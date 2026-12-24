# Định dạng nội dung bài học

Mỗi bài là một file Markdown `src/content/lessons/<slug>.md`, với `<slug>` lấy từ `src/data/curriculum.json`. Có file là trang bài học tự hiển thị nội dung, mục lục và đưa bài vào tìm kiếm toàn văn, không phải khai báo thêm ở đâu.

Xem mọi khối hoạt động thế nào: chạy `npm run dev` rồi mở `http://localhost:5173/#/dev/content`. Nguồn của trang đó là `src/content/sample.md`.

## Quy tắc chung

- Không viết `#` (h1): tên bài, mô tả, thời lượng và bài cần học trước đã lấy từ `curriculum.json`. Bắt đầu từ `##`.
- Mục lục bên phải lấy từ `##` và `###`. Tránh công thức trong tiêu đề.
- 6 phần bắt buộc và quy chuẩn KaTeX: xem `CLAUDE.md`.
- Link nội bộ: `[tên](/lesson/<slug>)`, `[tên](/playground)`. Link tới một mục trong cùng bài: `[tên](#id-muc)`, với id là tiêu đề bỏ dấu, viết thường, nối bằng gạch ngang. Ví dụ `## Câu hỏi kiểm tra` có id `cau-hoi-kiem-tra`.
- Ảnh đặt trong `public/images/` và viết `![mô tả](/images/ten-anh.png)`. Base path của GitHub Pages được thêm tự động.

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

Id nằm trong `src/components/visualizers/registry.ts`.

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
