---
title: Dãy con chung dài nhất
level: vừa
track: thuat-toan
lesson: danh-gia-llm
minutes: 30
source: Longest Common Subsequence <https://leetcode.com/problems/longest-common-subsequence/>
---

Cho hai dãy `a` và `b` (chuỗi hoặc list). Tìm độ dài **dãy con chung dài nhất**: các phần tử xuất hiện trong cả hai dãy, đúng thứ tự, nhưng không cần liền nhau.

Đây là phần lõi của điểm ROUGE-L và của lệnh `git diff`.

```example
day_chung("abcbdab", "bdcaba")
# → 4
day_chung(["xe", "được", "đổi"], ["xe", "không", "được", "đổi"])
# → 3
```

Cố gắng chỉ dùng $O(\min(m, n))$ bộ nhớ, với $m, n$ là độ dài hai dãy.

```starter
from collections.abc import Sequence


def day_chung(a: Sequence, b: Sequence) -> int:
    ...
```

```tests
case(day_chung, "abcbdab", "bdcaba", expected=4)
case(day_chung, ["xe", "được", "đổi"], ["xe", "không", "được", "đổi"], expected=3, label="list các từ")
case(day_chung, "chuyển động", "chuyên đề", expected=7, label="chữ có dấu khác nhau là khác nhau")
case(day_chung, [1, 3, 5, 7], [3, 4, 5, 6, 7], expected=3)
case(day_chung, "", "abc", expected=0, label="một dãy rỗng")
case(day_chung, "abc", "xyz", expected=0, label="không có gì chung")
case(day_chung, list(range(1500)), list(range(0, 1500, 2)), expected=750, label="dãy dài 1.500", hidden=True)
```

```hint
Gọi $D[i][j]$ là đáp án cho $i$ phần tử đầu của `a` và $j$ phần tử đầu của `b`. Hai phần tử cuối bằng nhau thì $D[i][j] = D[i-1][j-1] + 1$, ngược lại thì lấy số lớn hơn trong $D[i-1][j]$ và $D[i][j-1]$. Mỗi hàng chỉ cần hàng ngay trên nó.
```

````solution
```python
from collections.abc import Sequence


def day_chung(a: Sequence, b: Sequence) -> int:
    if len(b) > len(a):
        a, b = b, a  # b là dãy ngắn hơn, để hàng nhớ ngắn hơn
    hang = [0] * (len(b) + 1)
    for x in a:
        cheo = 0  # giá trị D[i-1][j-1]
        for j, y in enumerate(b, 1):
            tren = hang[j]
            hang[j] = cheo + 1 if x == y else max(tren, hang[j - 1])
            cheo = tren
    return hang[-1]
```

Thời gian $O(mn)$, bộ nhớ $O(\min(m, n))$. Có dãy chung dài $\ell$ rồi thì ROUGE-L là $2\ell / (m + n)$.
````
