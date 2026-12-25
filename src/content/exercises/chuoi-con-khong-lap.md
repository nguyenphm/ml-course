---
title: Đoạn dài nhất không lặp ký tự
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 25
source: Longest Substring Without Repeating Characters <https://leetcode.com/problems/longest-substring-without-repeating-characters/>
---

Cho chuỗi `s`, tìm độ dài đoạn **liên tiếp** dài nhất mà không ký tự nào xuất hiện hai lần.

Ví dụ `"abcabcbb"` trả về `3` (đoạn `"abc"`).

```starter
def longest_unique(s: str) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(longest_unique, "abcabcbb", expected=3)
case(longest_unique, "bbbb", expected=1)
case(longest_unique, "", expected=0)
case(longest_unique, "abba", expected=2)
case(longest_unique, "dvdf", expected=3)
case(longest_unique, "abcdefghij" * 20_000, expected=10, label="longest_unique(chuỗi 200.000 ký tự)")
```

```hint
Hình dung một khung cửa sổ trượt trên chuỗi. Mép phải luôn tiến tới. Mép trái chỉ tiến khi bên trong có ký tự trùng.
```

```hint
Nhớ vị trí gần nhất của mỗi ký tự. Khi gặp lại `c` ở vị trí `vi_tri[c]` nằm trong cửa sổ, nhảy mép trái tới `vi_tri[c] + 1`.
```

````solution
```python
def longest_unique(s: str) -> int:
    vi_tri: dict[str, int] = {}
    trai = dai_nhat = 0
    for phai, c in enumerate(s):
        if vi_tri.get(c, -1) >= trai:      # c đã có trong cửa sổ
            trai = vi_tri[c] + 1
        vi_tri[c] = phai
        dai_nhat = max(dai_nhat, phai - trai + 1)
    return dai_nhat
```

Test `"abba"` bắt lỗi kinh điển: khi gặp chữ `a` thứ hai, vị trí cũ của nó đã nằm ngoài cửa sổ. Thiếu phép so với `trai` thì mép trái bị kéo **lùi** lại.

Kỹ thuật **cửa sổ trượt** biến nhiều bài $O(n^2)$ thành $O(n)$, vì mỗi mép chỉ tiến tới chứ không lùi.
````
