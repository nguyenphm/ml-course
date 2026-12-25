---
title: Đo chất lượng tìm kiếm
level: dễ
track: mle
lesson: rag-va-ai-agent
minutes: 12
---

Với mỗi câu hỏi, hệ thống trả về một list mã tài liệu đã xếp hạng, và ta biết tập tài liệu thật sự liên quan. Viết `do_do(ket_qua, dung, k)` trả về `(recall@k, MRR)` tính trung bình trên mọi câu hỏi:

- recall@k: phần tài liệu liên quan nằm trong `k` kết quả đầu.
- MRR: nghịch đảo thứ hạng của kết quả đúng **đầu tiên**, không có thì 0 (tính trên toàn bộ danh sách).

```starter
def do_do(ket_qua: list[list[str]], dung: list[set[str]], k: int) -> tuple:
    ...
```

```tests
case(do_do, [["a", "b", "c"]], [{"b"}], 1, expected=(0.0, 0.5))
case(do_do, [["a", "b", "c"], ["x", "y", "z"]], [{"a", "c"}, {"z"}], 2, expected=(0.25, 2 / 3))
case(do_do, [["a"], ["b"]], [{"q"}, {"b"}], 5, expected=(0.5, 0.5), label="một câu không tìm được gì", hidden=True)
```

```hint
Thứ hạng đếm từ 1: `enumerate(ds, start=1)`. `next((1 / i for ... if ...), 0.0)` lấy kết quả đúng đầu tiên.
```

````solution
```python
def do_do(ket_qua: list[list[str]], dung: list[set[str]], k: int) -> tuple:
    recall = mrr = 0.0
    for ds, can in zip(ket_qua, dung):
        recall += len(can & set(ds[:k])) / len(can)
        mrr += next((1 / i for i, d in enumerate(ds, 1) if d in can), 0.0)
    return recall / len(dung), mrr / len(dung)
```

Recall@k cho biết LLM có cơ hội thấy câu trả lời hay không. Tài liệu đúng mà không lọt vào top k thì prompt hay đến mấy cũng vô ích.
````
