---
title: Class ví tiền có lịch sử
level: vừa
track: python-co-ban
lesson: python-ham-file-va-class
minutes: 20
---

Viết class `ViTien`:

- `ViTien(so_du=0)` tạo ví với số dư ban đầu.
- `nap(tien)` cộng tiền, `rut(tien)` trừ tiền.
- Số tiền nạp hoặc rút phải lớn hơn 0, và không được rút quá số dư. Vi phạm thì ném `ValueError`, và số dư giữ nguyên.
- Thuộc tính `lich_su` là list các số đã thay đổi thành công: nạp ghi số dương, rút ghi số âm.

```example
vi = ViTien(50)
vi.nap(100)
vi.rut(30)
(vi.so_du, vi.lich_su)
# → (120, [100, -30])

vi.rut(500)
# → ném ValueError
```

```starter
class ViTien:
    def __init__(self, so_du: int = 0):
        # Viết code của bạn ở đây
        ...

    def nap(self, tien: int) -> None:
        ...

    def rut(self, tien: int) -> None:
        ...
```

```tests
def kich_ban(*buoc, so_du=0):
    """Chạy lần lượt các bước rồi trả về (số dư, lịch sử, số lần bị từ chối)."""
    vi, tu_choi = ViTien(so_du), 0
    for ten, tien in buoc:
        try:
            getattr(vi, ten)(tien)
        except ValueError:
            tu_choi += 1
    return vi.so_du, vi.lich_su, tu_choi
case(kich_ban, ("nap", 100), ("rut", 30), expected=(70, [100, -30], 0))
case(kich_ban, ("rut", 1), expected=(0, [], 1))
case(kich_ban, ("rut", 50), ("rut", 1), expected=(0, [-50], 1), kwargs={"so_du": 50})
case(kich_ban, ("nap", -5), ("nap", 0), ("nap", 5), expected=(5, [5], 2))
def hai_vi():
    a, b = ViTien(), ViTien()
    a.nap(10)
    return b.lich_su
case(hai_vi, expected=[], label="lịch sử của ví thứ hai khi chỉ nạp vào ví thứ nhất")
```

```hint
Kiểm tra điều kiện **trước**, thay đổi số dư **sau**. Nếu đổi rồi mới kiểm tra thì khi ném lỗi, số dư đã sai.
```

```hint
Test cuối trượt? Bạn có thể đang đặt `lich_su = []` ngay trong thân class, khiến mọi ví dùng chung một list. Hãy tạo nó trong `__init__`.
```

````solution
```python
class ViTien:
    def __init__(self, so_du: int = 0):
        self.so_du = so_du
        self.lich_su: list[int] = []      # mỗi ví một list riêng

    def nap(self, tien: int) -> None:
        if tien <= 0:
            raise ValueError("Số tiền phải lớn hơn 0")
        self.so_du += tien
        self.lich_su.append(tien)

    def rut(self, tien: int) -> None:
        if tien <= 0:
            raise ValueError("Số tiền phải lớn hơn 0")
        if tien > self.so_du:
            raise ValueError("Không đủ tiền")
        self.so_du -= tien
        self.lich_su.append(-tien)
```

Quy tắc "kiểm tra hết rồi mới sửa" giúp đối tượng không bao giờ rơi vào trạng thái dở dang. Trong cơ sở dữ liệu, ý này gọi là [transaction](/lesson/sql-tao-bang-va-chi-muc) (giao dịch): hoặc làm trọn, hoặc như chưa làm gì.
````
