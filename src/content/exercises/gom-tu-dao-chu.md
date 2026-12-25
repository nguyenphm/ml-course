---
title: Gom các từ đảo chữ
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 15
source: Group Anagrams <https://leetcode.com/problems/group-anagrams/>
---

Cho list các từ, gom những từ là đảo chữ của nhau vào một nhóm. Trả về list các nhóm, thứ tự nhóm và thứ tự trong nhóm theo lần xuất hiện đầu tiên.

Ví dụ `["eat", "tea", "tan", "ate", "nat", "bat"]` trả về `[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]`.

```starter
def group_anagrams(words: list[str]) -> list[list[str]]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(group_anagrams, ["eat", "tea", "tan", "ate", "nat", "bat"], expected=[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]])
case(group_anagrams, [""], expected=[[""]])
case(group_anagrams, [], expected=[])
case(group_anagrams, ["ab", "ba", "abc"], expected=[["ab", "ba"], ["abc"]])
```

```hint
Tìm một "chữ ký" mà mọi từ trong cùng nhóm đều giống nhau, rồi dùng nó làm khóa của dict.
```

````solution
```python
def group_anagrams(words: list[str]) -> list[list[str]]:
    nhom: dict[str, list[str]] = {}
    for tu in words:
        chu_ky = "".join(sorted(tu))       # eat, tea, ate đều thành aet
        nhom.setdefault(chu_ky, []).append(tu)
    return list(nhom.values())
```

Dict của Python giữ thứ tự thêm vào, nên các nhóm tự ra đúng thứ tự xuất hiện.

Ý "gom theo chữ ký" dùng ở khắp nơi trong xử lý dữ liệu lớn. Tìm văn bản gần trùng nhau để loại khỏi dữ liệu huấn luyện LLM cũng làm vậy, chỉ là chữ ký phức tạp hơn.
````
