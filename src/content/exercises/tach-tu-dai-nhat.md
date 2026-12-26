---
title: Tách từ tiếng Việt
level: vừa
track: deep-learning
lesson: bert-va-hugging-face
minutes: 20
---

Tiếng Việt viết rời từng tiếng, nhưng PhoBERT cần các tiếng của cùng một từ được nối lại: `sinh viên` thành `sinh_viên`. Cách cổ điển là **khớp dài nhất**: đi từ trái sang phải, ở mỗi chỗ lấy cụm dài nhất có trong từ điển, tối đa `dai_nhat` tiếng.

Viết `tach_tu(cau, tu_dien, dai_nhat)`:

- `cau` là chuỗi gồm các tiếng cách nhau bởi dấu cách. `tu_dien` là tập các từ nhiều tiếng, viết thường, có dấu cách ở giữa.
- So khớp không phân biệt chữ hoa chữ thường, nhưng kết quả giữ nguyên chữ hoa của câu gốc.
- Tiếng nào không ghép được với tiếng sau thì đứng một mình.

```example
tach_tu("Tôi là Sinh viên trường đại học", {"sinh viên", "đại học"}, 3)
# → "Tôi là Sinh_viên trường đại_học"
```

```starter
def tach_tu(cau: str, tu_dien: set[str], dai_nhat: int) -> str:
    ...
```

```tests
case(tach_tu, "Tôi là Sinh viên trường đại học", {"sinh viên", "đại học"}, 3, expected="Tôi là Sinh_viên trường đại_học")
case(tach_tu, "học sinh học sinh học", {"học sinh", "sinh học"}, 2, expected="học_sinh học_sinh học", label="tham lam nên tách sai câu nổi tiếng này")
case(tach_tu, "hợp tác xã mua bán", {"hợp tác", "hợp tác xã", "mua bán"}, 3, expected="hợp_tác_xã mua_bán", label="ưu tiên cụm dài hơn")
case(tach_tu, "hợp tác xã mua bán", {"hợp tác", "hợp tác xã", "mua bán"}, 2, expected="hợp_tác xã mua_bán", label="giới hạn 2 tiếng")
case(tach_tu, "", {"a b"}, 2, expected="", label="câu rỗng")
case(tach_tu, "ăn phở", set(), 4, expected="ăn phở", label="từ điển rỗng", hidden=True)
case(tach_tu, "Thành phố Hồ Chí Minh", {"thành phố", "hồ chí minh"}, 4, expected="Thành_phố Hồ_Chí_Minh", hidden=True)
```

```hint
Vòng `while i < len(tieng)`. Bên trong thử `k` từ `dai_nhat` lùi về 1. Khi `k` bằng 1 thì luôn nhận, dù không có trong từ điển.
```

````solution
```python
def tach_tu(cau: str, tu_dien: set[str], dai_nhat: int) -> str:
    tieng, ra, i = cau.split(), [], 0
    while i < len(tieng):
        for k in range(min(dai_nhat, len(tieng) - i), 0, -1):
            cum = " ".join(tieng[i:i + k])
            if k == 1 or cum.lower() in tu_dien:
                ra.append("_".join(tieng[i:i + k]))
                i += k
                break
    return " ".join(ra)
```

Câu "học sinh học sinh học" đáng lẽ là `học_sinh học sinh_học`. Khớp dài nhất không nhìn ngữ cảnh nên chịu thua. Các bộ tách từ thật học từ dữ liệu có nhãn, theo đúng kiểu gắn nhãn BIO cho từng tiếng.
````
