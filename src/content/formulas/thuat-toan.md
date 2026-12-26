---
title: Thuật toán và cấu trúc dữ liệu
description: Bảng tra nhanh trước buổi phỏng vấn, độ phức tạp của từng thao tác và vài công thức đếm hay dùng.
---

## Độ phức tạp

### Một giây làm được tới đâu

| Độ phức tạp | $n$ lớn nhất xong trong khoảng 1 giây bằng Python | Ví dụ |
|---|---|---|
| $O(\log n)$ | gần như không giới hạn | tìm nhị phân |
| $O(n)$ | $10^7$ | một vòng lặp |
| $O(n \log n)$ | $10^6$ | sắp xếp |
| $O(n^2)$ | $3 \cdot 10^3$ | so mọi cặp |
| $O(n^3)$ | $200$ | ba vòng lồng nhau |
| $O(2^n)$ | $20$ | mọi tập con |
| $O(n!)$ | $9$ | mọi thứ tự |

Nhìn giới hạn của $n$ trong đề là đoán được phải viết thuật toán cỡ nào. NumPy nhanh hơn những con số này vài chục lần.

### Thao tác của từng cấu trúc dữ liệu

| Cấu trúc | Tìm | Thêm | Xóa | Ghi chú |
|---|---|---|---|---|
| `list` | $O(n)$ | $O(1)$ ở cuối, $O(n)$ ở đầu | $O(n)$ | lấy theo chỉ số $O(1)$ |
| `dict`, `set` | $O(1)$ | $O(1)$ | $O(1)$ | trung bình, khóa phải băm được |
| `deque` | $O(n)$ | $O(1)$ ở hai đầu | $O(1)$ ở hai đầu | hàng đợi |
| `heapq` | $O(1)$ cho số nhỏ nhất | $O(\log n)$ | $O(\log n)$ | luôn cần số nhỏ nhất |
| danh sách đã sắp xếp | $O(\log n)$ | $O(n)$ | $O(n)$ | `bisect` |
| trie | $O(L)$ | $O(L)$ | $O(L)$ | $L$ là độ dài từ |

[Bài học về cấu trúc dữ liệu](/lesson/cau-truc-du-lieu) giải thích vì sao.

### Định lý thợ

$$
T(n) = a\, T\!\left(\frac{n}{b}\right) + n^c \;\Rightarrow\; T(n) = \begin{cases} O(n^c) & c > \log_b a \\ O(n^c \log n) & c = \log_b a \\ O(n^{\log_b a}) & c < \log_b a \end{cases}
$$

Chia bài toán thành $a$ phần, mỗi phần cỡ $n / b$, và tốn $n^c$ để chia rồi gộp. Sắp xếp trộn có $a = b = 2$, $c = 1$ nên ra $O(n \log n)$.

## Tìm kiếm và sắp xếp

### Số bước của tìm nhị phân

$$
\lceil \log_2(n + 1) \rceil
$$

Một tỉ phần tử chỉ cần 30 lần so. Dùng được cho mọi câu hỏi có dạng "sai, sai, đúng, đúng", kể cả [tìm trên đáp án](/practice/xe-nho-nhat).

### Cận dưới của sắp xếp bằng so sánh

$$
\log_2(n!) \approx n \log_2 n - 1{,}44\, n
$$

Mỗi lần so cho nhiều nhất 1 bit thông tin, mà có $n!$ thứ tự khác nhau. Không thuật toán so sánh nào thắng được mức này.

### Cha và con trong heap

$$
\text{parent}(i) = \left\lfloor \frac{i - 1}{2} \right\rfloor, \qquad \text{children}(i) = 2i + 1,\ 2i + 2
$$

Heap là một cây nhưng cất trong list, đánh số từ 0. Cha không bao giờ lớn hơn con. [Luyện tập](/practice/lon-thu-k).

## Đồ thị

### Chi phí duyệt đồ thị

| Thuật toán | Thời gian | Dùng khi |
|---|---|---|
| BFS | $O(V + E)$ | đường ngắn nhất, mỗi cạnh dài như nhau |
| DFS | $O(V + E)$ | tìm vùng liền nhau, tìm vòng, xếp thứ tự |
| Dijkstra với heap | $O((V + E) \log V)$ | cạnh dài ngắn khác nhau, không âm |
| Union–find | gần như $O(1)$ mỗi lần gộp | hỏi hai nút có chung nhóm không |

$V$ là số nút, $E$ là số cạnh.

### Số cạnh nhiều nhất

$$
E_{\mathrm{max}} = \binom{V}{2} = \frac{V(V - 1)}{2}
$$

Đồ thị vô hướng, không có cạnh lặp. Một nghìn người thì đã có gần nửa triệu cặp quen nhau có thể có.

## Đếm số trạng thái

### Tập con, chuỗi con và đoạn con

$$
\#\text{subset} = 2^n, \qquad \#\text{subsequence} = 2^n, \qquad \#\text{subarray} = \frac{n(n + 1)}{2}
$$

Đoạn con phải liền nhau nên chỉ có cỡ $n^2$, thử hết được khi $n$ vài nghìn. Tập con và dãy con thì không, phải nghĩ tới quy hoạch động.

### Quy hoạch động

$$
\text{time} = \#\text{state} \times \text{cost per state}
$$

Khoảng cách soạn thảo có $m \times n$ trạng thái, mỗi trạng thái so ba lựa chọn, nên tốn $O(mn)$. Đếm trạng thái trước khi viết là biết ngay có kịp không. [Luyện tập](/practice/khoang-cach-soan-thao).
