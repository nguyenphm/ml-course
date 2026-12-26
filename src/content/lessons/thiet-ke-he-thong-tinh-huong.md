## Trực giác

"Thiết kế giúp anh phần gợi ý ở trang chủ của một sàn bán hàng. Hai triệu người vào mỗi ngày. Em có 45 phút."

Nhiều người mới trả lời ngay: "Em sẽ dùng Transformer". Người hỏi gật gù rồi hỏi tiếp: "Năm triệu món hàng, chạy Transformer trên cả năm triệu mỗi lần khách mở app à?". Im lặng.

Đề kiểu này cố tình mơ hồ. Nó không kiểm tra bạn biết bao nhiêu mô hình. Nó kiểm tra bạn có biến được một mong muốn thành một hệ thống chạy nổi hay không. Đi làm cũng vậy: sếp không bao giờ đưa bạn một file CSV sạch kèm tên cột cần đoán.

Bài [thiết kế hệ thống ML](/lesson/thiet-ke-he-thong-ml) đã cho bạn sáu câu hỏi cần trả lời trước khi viết code. Bài này đi tiếp: một khung để giải trọn một đề trong 45 phút, những phép tính nhẩm mà ai cũng nên làm được trên giấy, rồi bốn đề quen thuộc.

### Khung 45 phút

| Bước | Phút | Phải ra được gì |
|---|---|---|
| 1. Hỏi lại cho rõ | 5 | Ai dùng, để làm gì, bao nhiêu người, chậm nhất là bao lâu |
| 2. Đổi thành bài toán ML | 5 | Đầu vào, đầu ra, nhãn, và cách làm không cần ML |
| 3. Dữ liệu | 8 | Nhãn ở đâu, về trễ bao lâu, lệch chỗ nào |
| 4. Mô hình | 10 | Bản đơn giản trước, rồi một bản tốt hơn và vì sao |
| 5. Chạy thật | 10 | Sơ đồ, độ trễ từng chặng, số máy, hỏng thì sao |
| 6. Đo và trông nom | 7 | Thước đo offline, thử nghiệm online, chuông báo |

Để ý là mô hình chỉ chiếm 10 phút. Người trượt thường tiêu hết 30 phút ở bước 4.

Bước 1 nghe thử thế này:

> **Bạn:** Trang chủ này muốn khách làm gì nhiều hơn, bấm xem hay mua?
>
> **Người hỏi:** Mua. Nhưng mua thì hiếm, mỗi ngày chừng 1% khách.
>
> **Bạn:** Vậy em sẽ học từ nhiều tín hiệu: bấm xem, thêm vào giỏ, mua, với trọng số khác nhau. Mình phải trả kết quả trong bao lâu?
>
> **Người hỏi:** Cả trang 300 mili giây.
>
> **Bạn:** Em xin tối đa 100 cho phần gợi ý. Khách chưa đăng nhập thì sao ạ?

Mỗi câu hỏi đều làm thay đổi thiết kế. Câu nào hỏi xong mà thiết kế vẫn y nguyên thì đừng hỏi.

### Cùng một khung, bốn đề khác nhau

| Đề | Đoán gì | Nhãn từ đâu | Chỗ khó nhất |
|---|---|---|---|
| Gợi ý ở trang chủ | Khả năng khách sẽ mua món này | Bấm, thêm giỏ, mua | Hàng triệu món, chỉ có 100 mili giây |
| Chặn gian lận thẻ | Giao dịch này có gian không | Khách khiếu nại, vài tuần sau | Nhãn về trễ, kẻ gian đổi chiêu |
| Tìm kiếm trên sàn | Món này có đúng ý câu gõ không | Bấm sau khi tìm, người chấm tay | Người ta gõ sai, gõ tắt, không dấu |
| Báo giờ giao hàng | Bao nhiêu phút nữa tới | Giờ giao thật | Đoán trễ đau hơn đoán sớm |

```video
{
  "title": "Phỏng vấn System Design 40 phút: framework 4 bước, vẽ sơ đồ & trình bày | System Design #15",
  "source": "Mọt Dev",
  "youtubeId": "uqCSKaa7lBc",
  "searchQuery": "Mọt Dev Phỏng vấn System Design 40 phút framework 4 bước vẽ sơ đồ trình bày System Design 15",
  "length": "11:24",
  "lang": "vi",
  "note": "Khung bốn bước cho buổi phỏng vấn thiết kế hệ thống 40 phút, cách vẽ sơ đồ và trình bày. Video nói về hệ thống phần mềm nói chung, bạn ghép thêm phần dữ liệu và mô hình của bài này vào."
}
```

## Nền tảng toán học

Không có công thức nào khó. Cái khó là nhớ lôi chúng ra dùng khi đang đứng trước bảng.

### Đổi số người thành số lượt mỗi giây

Có $U$ người mỗi ngày, mỗi người gọi $r$ lượt. Một ngày có 86.400 giây. Khách không rải đều: trưa và tối đông gấp nhiều lần nửa đêm. Gọi $h$ là hệ số giờ cao điểm. Số lượt mỗi giây (**QPS**, queries per second) lúc đông nhất:

$$
Q_{\mathrm{peak}} = \frac{U \, r}{86400} \, h
\tag{1}
$$

- $U$, $r$, $h$, $Q_{\mathrm{peak}}$: các vô hướng.

Mẹo tính nhẩm: coi một ngày là 100.000 giây. Hai triệu người, mỗi người 15 lượt là 30 triệu lượt, chia ra khoảng 300 lượt mỗi giây. Giờ cao điểm gấp bốn là 1.200. Tính đúng ra 1.389, sai chút ít không sao. Cái cần biết là "cỡ một nghìn", chứ không phải "cỡ một triệu".

### Phễu: chất lượng nhân nhau, thời gian cộng lại

Không thể chấm kỹ năm triệu món trong 100 mili giây. Cách làm quen thuộc giống hệt tuyển người: lọc nhanh năm triệu hồ sơ còn 500, phỏng vấn kỹ 500 người đó, rồi chọn 10. Tầng đầu gọi là **lấy ứng viên** (candidate generation), tầng sau là **xếp hạng** (ranking).

Gọi $R_i$ là phần món tốt còn sống sau tầng $i$, trong số những món tốt đi vào tầng đó. Tầng $i$ tốn $a_i$ mili giây cố định cộng $c_i$ mili giây cho mỗi món, và nhận $N_i$ món:

$$
R = \prod_{i} R_i, \qquad T = \sum_{i} \left( a_i + N_i \, c_i \right)
\tag{2}
$$

- $R_i$, $a_i$, $c_i$, $N_i$: các vô hướng, một bộ cho mỗi tầng.

Món nào rớt ở tầng đầu thì tầng sau có giỏi mấy cũng không cứu được. Vì vậy khi gợi ý dở, câu hỏi đầu tiên là: **món đúng có nằm trong 500 ứng viên không?** Nếu không, đừng phí công cải tiến mô hình xếp hạng.

### Hỏi một trăm máy thì phải chờ máy chậm nhất

Năm triệu món chia ra nhiều máy cùng tìm, xong thì gom lại. Mỗi máy hiếm khi chậm, chỉ 1% số lần. Nhưng bạn phải chờ *đủ* mọi máy. Với $n$ máy độc lập, mỗi máy chậm với xác suất $p$, khả năng cả lượt bị chậm là:

$$
P_{\mathrm{slow}} = 1 - (1 - p)^{n}
\tag{3}
$$

- $p$, $n$, $P_{\mathrm{slow}}$: các vô hướng.

Một trăm máy, mỗi máy chậm 1%: $1 - 0{,}99^{100} \approx 63\%$. Chuyện hiếm ở từng máy thành chuyện thường ngày ở cả hệ thống. Bài báo nổi tiếng [The Tail at Scale](https://research.google/pubs/pub40801/) của Google viết về đúng điều này.

Một cách chữa rẻ là **gọi kép** (hedged request): chờ hơi lâu mà máy đó chưa trả lời thì gửi thêm một bản tới máy dự phòng, ai xong trước lấy người đó. Cả hai cùng chậm thì chỉ còn khoảng $p^2$, tức 1 phần 10.000, và cả lượt còn chậm khoảng 1%.

### Chỉ soát được 50 giao dịch, chọn cái nào?

Đội chống gian lận có hạn. Mô hình cho giao dịch $i$ xác suất gian $p_i$, số tiền là $m_i$. Nếu bỏ qua, số tiền mất trung bình là $p_i m_i$. Vậy với sức soát $K$ giao dịch, hãy chọn tập $S$:

$$
S = \operatorname*{arg\,max}_{\lvert S \rvert \le K} \; \sum_{i \in S} p_i \, m_i
\tag{4}
$$

- $p_i$, $m_i$: hai vô hướng của giao dịch thứ $i$. $S$: tập các chỉ số được chọn.

Mỗi giao dịch góp một phần riêng, không ảnh hưởng tới nhau, nên đáp án chỉ là xếp theo $p_i m_i$ từ cao xuống thấp rồi lấy $K$ cái đầu.

### Nhãn về trễ làm xác suất bị thấp

Giao dịch gian hôm nay, hai tuần sau khách mới khiếu nại. Nếu hôm nay bạn đem dữ liệu tuần này đi học, nhiều vụ gian đang mang nhãn "bình thường" chỉ vì chưa ai báo. Gọi $F(t)$ là phần khiếu nại đã về sau $t$ ngày. Nếu chuyện báo sớm hay muộn không liên quan gì tới đặc điểm của giao dịch thì:

$$
P(\tilde{y} = 1 \mid \mathbf{x}) = P(y = 1 \mid \mathbf{x}) \; F(t)
\tag{5}
$$

- $\mathbf{x}$: $(d,)$, đặc trưng của một giao dịch. $y$: gian thật hay không. $\tilde{y}$: nhãn *đang thấy* hôm nay. $F(t)$: vô hướng từ 0 tới 1.

Công thức này nói một điều dễ chịu: mọi xác suất bị thấp đi cùng một tỉ lệ, nên **thứ tự không đổi**. Muốn có xác suất đúng thì chia cho $F(t)$. Phần code sẽ cho thấy vì sao điều đó quan trọng tới mức làm bạn đổi cả thiết kế.

## Trực quan hóa và video

![Ba biểu đồ. Trái: số món tốt còn lại trong mười món cuối theo số ứng viên, tăng nhanh từ 25% khi lấy 10 ứng viên lên 73% khi lấy 500 rồi gần như đi ngang ở 75%. Giữa: khả năng một lượt gọi bị chậm theo số máy phải hỏi, chờ hết thì vọt lên 63% ở 100 máy, gọi kép chỉ khoảng 1%. Phải: phần tiền gian lận cứu được theo số ngày chờ nhãn, khi kẻ gian đổi chiêu thì tụt từ 42% xuống 10%, khi chúng đứng yên thì nằm ngang ở 47%.](/images/thiet-ke-he-thong-tinh-huong.svg)

Biểu đồ trái là lý do hầu hết hệ thống gợi ý lấy vài trăm ứng viên: thêm nữa chỉ tốn thời gian. Biểu đồ phải sẽ được giải thích ở phần code, bạn thử đoán trước xem vì sao chờ nhãn đầy đủ lại thiệt.

**Tự thử:**

1. Ứng dụng có 500.000 người mỗi ngày, mỗi người 20 lượt, giờ cao điểm gấp 5. Bao nhiêu lượt mỗi giây?
2. Tầng đầu giữ lại 90% món tốt, tầng sau giữ 80% trong số đó. Cả phễu giữ được bao nhiêu? Bạn muốn đạt 85%, chỉ sửa mô hình xếp hạng có đủ không?
3. Mỗi lượt hỏi 20 máy, mỗi máy chậm 0,5% số lần. Bao nhiêu lượt bị chậm?
4. Chỉ kịp soát một trong ba giao dịch: gian 90% với 100 nghìn đồng, gian 10% với 5 triệu, gian 40% với 900 nghìn. Chọn cái nào?

````solution title="Đáp án phần Tự thử"
1. $500000 \times 20 / 86400 \approx 116$ lượt mỗi giây, giờ cao điểm khoảng 579.
2. $0{,}9 \times 0{,}8 = 72\%$. Xếp hạng có hoàn hảo thì cũng chỉ tới 90%. Muốn 85% thì tầng sau phải đạt $0{,}85 / 0{,}9 \approx 94\%$, rất khó. Nới tầng đầu ra là cách rẻ hơn.
3. $1 - 0{,}995^{20} \approx 9{,}5\%$, tức gần một phần mười số lượt.
4. Tiền mất trung bình lần lượt là 90, 500 và 360 nghìn đồng. Chọn giao dịch 5 triệu, dù khả năng gian chỉ 10%.
````

Xem người khác giải trọn một đề là cách học nhanh nhất. Bấm dừng ở đầu mỗi bước, tự nói phần của mình trước.

```video
{
  "title": "Spotify ML Question - Design a Recommendation System (Full mock interview)",
  "source": "Aced (formerly Exponent)",
  "youtubeId": "vyZMYlGBSBM",
  "searchQuery": "Aced formerly Exponent Spotify ML Question - Design a Recommendation System Full mock interview",
  "length": "33:47",
  "lang": "en",
  "note": "Một buổi phỏng vấn thử trọn vẹn: thiết kế gợi ý podcast cho Spotify. Để ý số phút dành cho việc hỏi lại đề trước khi nói tới mô hình."
}
```

```video
{
  "title": "MLE System Design Interview: Fraud Detection",
  "source": "MeetAPro",
  "youtubeId": "3PRJjNaqcdY",
  "searchQuery": "MeetAPro MLE System Design Interview Fraud Detection",
  "length": "25:28",
  "lang": "en",
  "note": "Thiết kế hệ thống chặn gian lận. So cách người trả lời xử lý nhãn về trễ với phần code dưới đây."
}
```

```video
{
  "title": "Harmful Content Detection / Content Moderation | ML System Design Problem Breakdown",
  "source": "Hello Interview",
  "youtubeId": "9KUC_nHydZg",
  "searchQuery": "Hello Interview Harmful Content Detection Content Moderation ML System Design Problem Breakdown",
  "length": "53:35",
  "lang": "en",
  "note": "Lọc nội dung độc hại, làm từng bước một: khung, dữ liệu, mô hình, đánh giá. Hợp để xem sau khi đã tự thử một lần."
}
```

```video
{
  "title": "Các bước trình bày System Design chuẩn trong các buổi phỏng vấn tại Big Tech",
  "source": "Engineer Pro",
  "youtubeId": "tyxsHQwLEsQ",
  "searchQuery": "Engineer Pro Các bước trình bày System Design chuẩn trong các buổi phỏng vấn tại Big Tech",
  "length": "6:41",
  "lang": "vi",
  "note": "Trình tự trình bày một bài thiết kế hệ thống trong phỏng vấn, tóm trong bảy phút."
}
```

```video
{
  "title": "Circuit Breaker Pattern in Microservices",
  "source": "ByteMonk",
  "youtubeId": "dJI2saoM5_k",
  "searchQuery": "ByteMonk Circuit Breaker Pattern in Microservices",
  "length": "9:54",
  "lang": "en",
  "note": "Cầu dao có ba trạng thái, đóng, ngắt và thử lại, qua ví dụ các dịch vụ gọi nhau."
}
```

## Code thực hành

### Tính nhẩm trước khi vẽ sơ đồ

Năm con số dưới đây tính được trên giấy trong hai phút, và chúng quyết định sơ đồ của bạn có mấy cái hộp. Lời giải dùng code để bạn sửa giả định rồi xem kết quả đổi ra sao:

```python title="Cần mấy cái máy?"
NGUOI, LUOT, CAO_DIEM = 2_000_000, 15, 4      # người mỗi ngày
MON, CHIEU = 5_000_000, 128                   # món hàng, số chiều vector
UNG_VIEN, HIEN = 500, 30                      # chấm kỹ, hiện ra
US_MOT_MON = 20                               # chấm kỹ một món, micro giây
BYTE_NHAT_KY = 200                            # ghi lại một món đã hiện

tb = NGUOI * LUOT / 86_400
dinh = tb * CAO_DIEM
print(f"lượt mỗi giây:   trung bình {tb:,.0f}, cao điểm {dinh:,.0f}")
print(f"vector món hàng: {MON * CHIEU * 4 / 1e9:.1f} GB, "
      "vừa RAM của một máy")
print(f"nhật ký mỗi ngày: {NGUOI * LUOT * HIEN * BYTE_NHAT_KY / 1e9:.0f}"
      " GB, phải ghi ra kho file")
print(f"xếp hạng một lượt: {UNG_VIEN * US_MOT_MON / 1000:.0f} ms")
nhan = dinh * UNG_VIEN * US_MOT_MON / 1e6
print(f"nhân CPU để xếp hạng: {nhan:.0f}, "
      f"nhân đôi cho chắc là {2 * nhan / 8:.1f} máy 8 nhân")
```

```output
lượt mỗi giây:   trung bình 347, cao điểm 1,389
vector món hàng: 2.6 GB, vừa RAM của một máy
nhật ký mỗi ngày: 180 GB, phải ghi ra kho file
xếp hạng một lượt: 10 ms
nhân CPU để xếp hạng: 14, nhân đôi cho chắc là 3.5 máy 8 nhân
```

Cả phần xếp hạng của một sàn hai triệu người gói trong bốn máy nhỏ. Nói được câu này trong phòng phỏng vấn đáng giá hơn vẽ một cụm Kubernetes năm mươi hộp. Chỉ có 20 micro giây là con số phải đo thật: cây quyết định thì chừng đó, mạng nơ-ron lớn thì gấp vài chục lần.

### Phễu cắt ở đâu là vừa?

Mô phỏng 200 người, mỗi người có mức hợp thật với 100.000 món. Tầng một chấm nhanh nhưng thô, tầng hai chấm chuẩn hơn nhiều nhưng tốn 0,02 mili giây mỗi món:

```python title="Bao nhiêu ứng viên thì đủ?"
import numpy as np

rng = np.random.default_rng(0)
NGUOI, MON, CHON = 200, 100_000, 10
CAC_K = (10, 100, 500, 2_000, MON)
giu, dung = dict.fromkeys(CAC_K, 0), dict.fromkeys(CAC_K, 0)
for _ in range(NGUOI):
    that = rng.normal(size=MON)                    # mức hợp thật
    nhanh = that + rng.normal(0, 0.6, MON)         # tầng một: rẻ mà thô
    ky = that + rng.normal(0, 0.15, MON)           # tầng hai: chuẩn hơn
    tot = np.argpartition(-that, CHON)[:CHON]      # 10 món hợp nhất
    hang = np.argsort(-nhanh)
    for k in CAC_K:
        ung_vien = hang[:k]
        cuoi = ung_vien[np.argsort(-ky[ung_vien])[:CHON]]
        giu[k] += len(np.intersect1d(ung_vien, tot))
        dung[k] += len(np.intersect1d(cuoi, tot))

print("ứng viên   tầng một giữ   mười món cuối   thời gian")
for k in CAC_K:
    print(f"{k:8,d} {giu[k] / NGUOI / CHON:12.0%} "
          f"{dung[k] / NGUOI / CHON:15.0%} {5 + k * 0.02:9.0f} ms")
```

```output
ứng viên   tầng một giữ   mười món cuối   thời gian
      10          25%             25%         5 ms
     100          69%             63%         7 ms
     500          93%             73%        15 ms
   2,000          99%             74%        45 ms
 100,000         100%             75%      2005 ms
```

Chấm kỹ cả 100.000 món mất hai giây để được 75%. Lấy 500 ứng viên mất 15 mili giây và được 73%. Tăng từ 500 lên 2.000 chỉ thêm 1 điểm mà chậm gấp ba. Hãy vẽ đúng bảng này cho hệ thống của bạn trước khi chọn số ứng viên, vì điểm gãy nằm ở đâu còn tùy tầng một thô tới mức nào.

Khi hệ thống thật có nhiều nguồn ứng viên (món bán chạy, món giống món vừa xem, món của người có gu tương tự), mỗi nguồn góp vài trăm rồi [trộn lại](/practice/tron-ket-qua). Tầng cuối cùng thường xếp lại [cho đa dạng](/practice/mmr-da-dang), để trang chủ khỏi hiện mười đôi giày trắng.

### Đuôi chậm

```python title="Hỏi 1, 10 và 100 máy"
import numpy as np

rng = np.random.default_rng(0)


def mot_may(so: tuple[int, int]) -> np.ndarray:
    """Mili giây. Thường quanh 10, có 1% số lần vướng thêm 100 tới 300."""
    t = rng.lognormal(np.log(10), 0.25, so)
    return t + (rng.random(so) < 0.01) * rng.uniform(100, 300, so)


han = np.quantile(mot_may((100_000, 1)), 0.95)
print(f"quá {han:.0f} ms mà chưa trả lời thì gửi thêm bản thứ hai")
for n in (1, 10, 100):
    t, du_phong = mot_may((20_000, n)), mot_may((20_000, n))
    kep = np.where(t > han, np.minimum(t, han + du_phong), t)
    for ten, cho in (("chờ hết", t), ("gọi kép", kep)):
        ca_luot = cho.max(axis=1)        # phải đủ mọi máy mới gom được
        p50, p99 = np.quantile(ca_luot, [0.5, 0.99])
        print(f"{n:3d} máy, {ten}: p50 {p50:4.0f} ms, p99 {p99:4.0f} ms, "
              f"quá 100 ms {np.mean(ca_luot > 100):5.1%}")
```

```output
quá 15 ms mà chưa trả lời thì gửi thêm bản thứ hai
  1 máy, chờ hết: p50   10 ms, p99   25 ms, quá 100 ms  1.0%
  1 máy, gọi kép: p50   10 ms, p99   22 ms, quá 100 ms  0.0%
 10 máy, chờ hết: p50   15 ms, p99  288 ms, quá 100 ms  9.4%
 10 máy, gọi kép: p50   15 ms, p99   30 ms, quá 100 ms  0.1%
100 máy, chờ hết: p50  170 ms, p99  309 ms, quá 100 ms 63.2%
100 máy, gọi kép: p50   24 ms, p99   42 ms, quá 100 ms  1.0%
```

Ở 100 máy, 63% số lượt bị chậm, đúng như công thức (3), và ngay cả trung vị cũng vọt lên 170 mili giây. Gọi kép chỉ thêm 5% số lượt gọi mà kéo trung vị về 24. Muốn dùng cách này thì mỗi mẩu dữ liệu phải có ít nhất hai bản trên hai máy khác nhau. Và đừng bật nó khi cả cụm đang quá tải, vì nó sẽ đổ thêm dầu vào lửa.

### Chống gian lận: chờ nhãn hay học ngay?

Đây là câu hỏi thiết kế thật sự hay. Nhãn gian lận về sau trung bình 12 ngày. Học trên dữ liệu mới thì thiếu nhãn, chờ đủ nhãn thì dữ liệu đã cũ. Mô phỏng 150 ngày, mỗi ngày 3.000 giao dịch, đội soát được 50. Kẻ gian đổi mánh khóe từ từ, hoặc đứng yên:

```python title="Chờ bao nhiêu ngày cho nhãn về?"
import numpy as np
from sklearn.linear_model import LogisticRegression

NGAY, MOI, SOAT, TRE = 150, 3000, 50, 12  # TRE: nhãn về sau trung bình


def sinh(do_xoay: float, seed: int) -> tuple[np.ndarray, ...]:
    """Dấu hiệu của kẻ gian xoay `do_xoay` độ mỗi ngày."""
    rng = np.random.default_rng(seed)
    X = rng.normal(size=(NGAY, MOI, 6))
    goc = np.radians(do_xoay) * np.arange(NGAY)
    w = 2 * np.stack([np.cos(goc), np.sin(goc)], axis=1)
    z = np.einsum("nmk,nk->nm", X[..., :2], w) + 0.7 * X[..., 2] - 6.2
    y = rng.random(z.shape) < 1 / (1 + np.exp(-z))
    ve = np.arange(NGAY)[:, None] + rng.exponential(TRE, z.shape)
    return X, y, ve, 2 * np.exp(rng.normal(size=z.shape))  # triệu đồng


def thu(data: tuple, cho: int, nay: int = 140) -> tuple:
    X, y, ve, tien = data
    hoc = np.arange(nay - cho - 30, nay - cho)     # 30 ngày để học
    thay = y[hoc] & (ve[hoc] <= nay)               # nhãn đã kịp về
    may = LogisticRegression().fit(X[hoc].reshape(-1, 6), thay.ravel())
    toi = np.arange(nay, nay + 10)                 # 10 ngày sắp tới
    p = may.predict_proba(X[toi].reshape(-1, 6))[:, 1].reshape(10, MOI)
    mat, cuu = y[toi] * tien[toi], []
    for diem in (p, p * tien[toi]):
        chon = np.argsort(-diem, axis=1)[:, :SOAT]
        cuu.append(np.take_along_axis(mat, chon, 1).sum() / mat.sum())
    return *cuu, p.mean(), y[toi].mean()


for ten, xoay in (("đổi mánh 1 độ mỗi ngày", 1), ("đứng yên", 0)):
    data = [sinh(xoay, s) for s in range(5)]
    print(f"kẻ gian {ten}: tiền cứu được khi soát theo")
    for cho in (0, 10, 30, 60):
        a, b, p, dung = np.mean([thu(d, cho) for d in data], axis=0)
        print(f"  chờ {cho:2d} ngày: p {a:4.0%} | p x tiền {b:4.0%} | "
              f"mô hình đoán {p:.2%} gian, thật {dung:.2%}")
```

```output
kẻ gian đổi mánh 1 độ mỗi ngày: tiền cứu được khi soát theo
  chờ  0 ngày: p  28% | p x tiền  42% | mô hình đoán 0.89% gian, thật 1.36%
  chờ 10 ngày: p  24% | p x tiền  38% | mô hình đoán 1.19% gian, thật 1.36%
  chờ 30 ngày: p  16% | p x tiền  23% | mô hình đoán 1.38% gian, thật 1.36%
  chờ 60 ngày: p   6% | p x tiền  10% | mô hình đoán 1.39% gian, thật 1.36%
kẻ gian đứng yên: tiền cứu được khi soát theo
  chờ  0 ngày: p  38% | p x tiền  47% | mô hình đoán 0.92% gian, thật 1.44%
  chờ 10 ngày: p  38% | p x tiền  47% | mô hình đoán 1.22% gian, thật 1.44%
  chờ 30 ngày: p  38% | p x tiền  47% | mô hình đoán 1.39% gian, thật 1.44%
  chờ 60 ngày: p  39% | p x tiền  47% | mô hình đoán 1.39% gian, thật 1.44%
```

Có ba điều đáng mang vào phòng họp:

- **Đừng chờ.** Khi kẻ gian đổi chiêu, chờ 60 ngày cho đủ nhãn làm số tiền cứu được tụt từ 42% xuống 10%. Học ngay trên dữ liệu thiếu nhãn vẫn xếp hạng tốt, đúng như công thức (5) đoán.
- **Nhưng xác suất thì sai.** Không chờ thì mô hình đoán 0,89% trong khi thật là 1,36%. Nếu bạn cần con số để đặt ngưỡng hay báo cáo thì chia cho phần nhãn đã về: tính trung bình trên 30 ngày học, phần đó khoảng 0,62, và $0{,}89 / 0{,}62 \approx 1{,}4\%$.
- **Xếp theo tiền.** Soát theo $p \times m$ cứu được nhiều hơn hẳn soát theo $p$ ở mọi hàng của bảng. Chỉ đổi một phép nhân.

Kẻ gian đứng yên thì chờ bao lâu cũng vậy. Vì thế trước khi chọn, hãy đo xem dữ liệu của bạn [trôi nhanh cỡ nào](/lesson/giam-sat-va-drift). Và công thức (5) chỉ đúng khi chuyện báo sớm hay trễ không dính tới loại gian lận. Vụ lớn thường bị phát hiện sớm hơn vụ nhỏ, nên ngoài đời hãy kiểm tra giả định đó trước.

## Bẫy thường gặp trong production

### Thiết kế cho công ty khác

Đọc bài viết về hệ thống của một công ty một tỉ người dùng rồi vẽ y hệt cho ứng dụng 5.000 người. Mỗi hộp trên sơ đồ là một thứ phải canh lúc nửa đêm. Hãy bắt đầu từ các con số ở công thức (1), rồi chỉ thêm một hộp khi con số nào đó bắt bạn phải thêm.

### Chỉ dạy tầng xếp hạng bằng những món đã được hiện

Nhật ký chỉ ghi những món mà hệ thống *cũ* đã chọn để hiện. Tầng xếp hạng học từ đó chưa từng thấy một món dở nào, vì món dở đã bị tầng một chặn. Tới khi bạn thay tầng một, ứng viên lạ tràn vào và nó chấm điểm lung tung. Hãy trộn thêm món bốc ngẫu nhiên làm ví dụ xấu, và luôn đánh giá lại **cả phễu** mỗi khi đổi một tầng.

### Không ai hỏi "nếu nó chết thì sao?"

Dịch vụ gợi ý ngừng trả lời lúc 12 giờ trưa, và cả trang chủ trắng xóa theo. Mỗi mũi tên trên sơ đồ cần hai thứ ghi bên cạnh: **chờ tối đa bao lâu** và **không có thì dùng gì thay**. Ở đây là: quá 100 mili giây thì hiện danh sách bán chạy tính sẵn từ tối qua. Khách gần như không nhận ra, còn bạn thì có thời gian sửa.

Phản xạ tự nhiên là "hỏng thì gọi lại". Làm không khéo, chính các lượt gọi lại sẽ giữ cho dịch vụ chết luôn. Thử với 1.000 máy khách và một dịch vụ vừa sống lại sau 10 giây:

```python title="Gọi lại kiểu nào thì dịch vụ đứng dậy được?"
import numpy as np

KHACH, SUC = 1000, 100         # dịch vụ trả lời được 100 lượt mỗi giây
CHET = 10                      # 10 giây đầu dịch vụ chết hẳn


def mo_phong(cach_cho, rng: np.random.Generator) -> str:
    goi_luc = np.zeros(KHACH, dtype=int)    # giây sẽ gọi của từng khách
    lan = np.zeros(KHACH, dtype=int)        # đã hỏng mấy lần
    xong = np.zeros(KHACH, dtype=bool)
    tong = 0
    for giay in range(600):
        goi = rng.permutation(np.flatnonzero((goi_luc == giay) & ~xong))
        tong += len(goi)
        # Từ chối một lượt cũng tốn một phần mười công trả lời
        duoc = max(0, int((SUC - 0.1 * len(goi)) / 0.9))
        if giay < CHET:
            duoc = 0
        xong[goi[:duoc]] = True
        hong = goi[duoc:]
        lan[hong] += 1
        cho = np.maximum(1, cach_cho(lan[hong], rng)).astype(int)
        goi_luc[hong] = giay + cho
        if xong.all():
            return f"giây {giay} thì ai cũng xong, {tong} lượt gọi"
    return f"sau 10 phút vẫn kẹt {(~xong).sum()} khách, {tong} lượt gọi"


def gap_doi(lan: np.ndarray) -> np.ndarray:
    return np.minimum(60, 2.0**lan)         # 2, 4, 8, 16, 32, 60, 60...


cach = {
    "mỗi giây gọi lại": lambda lan, rng: np.ones(len(lan)),
    "chờ gấp đôi": lambda lan, rng: gap_doi(lan),
    "gấp đôi, xê dịch":
        lambda lan, rng: rng.random(len(lan)) * gap_doi(lan),
}
for ten, cach_cho in cach.items():
    print(f"{ten:17s}", mo_phong(cach_cho, np.random.default_rng(0)))
```

```output
mỗi giây gọi lại  sau 10 phút vẫn kẹt 1000 khách, 600000 lượt gọi
chờ gấp đôi       sau 10 phút vẫn kẹt 1000 khách, 14000 lượt gọi
gấp đôi, xê dịch  giây 68 thì ai cũng xong, 5198 lượt gọi
```

Chờ gấp đôi mà *không* xê dịch thì cả nghìn máy vẫn gọi đúng cùng một giây, chỉ là thưa hơn. Nhân thời gian chờ với một số ngẫu nhiên (jitter) mới làm đám đông tản ra. Ba thứ nên có cho mọi lời gọi sang dịch vụ khác:

- **Thời gian chờ tối đa** (timeout), ngắn hơn mức kiên nhẫn của người dùng.
- **Gọi lại có giới hạn:** tối đa vài lần, chờ gấp đôi, có xê dịch, như trong [bài tập thử lại khi lỗi](/practice/thu-lai-khi-loi). Chỉ gọi lại những việc làm hai lần cũng không sao, như *đọc*. Đừng tự động gọi lại lệnh *trừ tiền*, trừ khi có mã chống trùng.
- **Cầu dao** (circuit breaker): hỏng liên tiếp quá số lần cho phép thì ngắt, trả ngay phương án thay thế mà không gọi nữa. Một lúc sau cho *một* lượt đi thử, được thì đóng cầu dao lại. Bạn sẽ tự viết cái này ở [bài tập cầu dao](/practice/cau-dao).

### Tính cho ngày thường, chết vào ngày hội

Đợt giảm giá 12 giờ đêm làm số lượt gọi gấp 20 lần chỉ trong vài giây. [Tự tăng số bản sao](/lesson/docker-cloud-kubernetes) thì có, nhưng một bản sao mới cần cả phút để tải mô hình. Với những đợt biết trước, hãy bật thêm máy *từ trước* và chạy thử tải. Với những đợt không biết trước, chuẩn bị sẵn chế độ giản lược: giảm 500 ứng viên còn 100, tắt bớt đặc trưng đắt.

### Thước đo đẹp mà không ai dùng để quyết định

"Tụi em theo dõi 40 chỉ số." Vậy chỉ số nào tụt thì quay về bản cũ? Nếu không trả lời được thì chưa có chỉ số nào cả. Chọn một thước đo chính, hai ba thước đo *không được phép tệ đi* (độ trễ, tỉ lệ lỗi, số khách ẩn gợi ý), và viết sẵn mức nào thì dừng.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "bat-dau",
    "prompt": "\"Hãy thiết kế hệ thống phát hiện bài đăng độc hại.\" Câu nào nên nói đầu tiên?",
    "options": [
      { "text": "Em sẽ tinh chỉnh một mô hình ngôn ngữ trên dữ liệu bình luận", "explanation": "Có thể đúng, nhưng chưa biết độc hại là gì, chặn thế nào và ai phải chịu khi chặn nhầm." },
      { "text": "Em cần khoảng một triệu bài đã gán nhãn để bắt đầu huấn luyện", "explanation": "Chưa rõ bài toán thì chưa biết phải gán nhãn gì." },
      { "text": "Bài bị đánh dấu thì xảy ra chuyện gì, và sai kiểu nào tệ hơn ạ?", "explanation": "Đúng. Xóa ngay, ẩn bớt hay chuyển cho người soát là ba hệ thống khác hẳn nhau về ngưỡng, độ trễ và dữ liệu.", "correct": true },
      { "text": "Mình có bao nhiêu GPU để em chọn cỡ mô hình cho phù hợp ạ?", "explanation": "Câu hỏi về hạ tầng nên tới sau khi biết hệ thống phải làm gì." }
    ]
  },
  {
    "id": "pheu",
    "prompt": "Tầng một giữ được 40% món tốt, tầng hai xếp đúng 95% trong số đó. Muốn trang chủ tốt lên thì làm gì trước?",
    "options": [
      { "text": "Thêm nguồn ứng viên hoặc lấy nhiều ứng viên hơn ở tầng một", "explanation": "Đúng. Cả phễu chỉ được 38%, và 60% món tốt đã mất trước khi tầng hai nhìn thấy.", "correct": true },
      { "text": "Thay tầng hai bằng một mạng lớn hơn, học lâu hơn", "explanation": "Từ 95% lên 100% chỉ kéo cả phễu từ 38% lên 40%." },
      { "text": "Bỏ tầng một, cho tầng hai chấm toàn bộ kho hàng", "explanation": "Đúng về chất lượng, nhưng với hàng triệu món thì không kịp thời gian." },
      { "text": "Chạy A/B test ngay để xem khách phản ứng ra sao", "explanation": "Chưa sửa gì thì chưa có gì để thử." }
    ]
  },
  {
    "id": "duoi",
    "prompt": "Mỗi lượt tìm kiếm hỏi 50 máy, mỗi máy vượt 100 ms ở 2% số lần. Sếp bảo \"máy nào cũng 98% đạt, vậy là ổn\". Bạn trả lời sao?",
    "options": [
      { "text": "Đồng ý, vì 98% là mức cao và chỉ 2% khách bị ảnh hưởng", "explanation": "Khách phải chờ đủ 50 máy, nên chuyện 2% ở từng máy cộng dồn lên." },
      { "text": "Cần đổi sang mô hình nhỏ hơn thì các máy mới hết chậm", "explanation": "Chậm hiếm gặp thường do máy vướng việc khác, không phải do mô hình." },
      { "text": "Phải đo lại bằng độ trễ trung bình rồi mới kết luận được", "explanation": "Trung bình càng che mất phần đuôi." },
      { "text": "Khoảng 64% số lượt gặp ít nhất một máy chậm, nên chưa ổn", "explanation": "Đúng. $1 - 0{,}98^{50} \\approx 64\\%$. Phải giảm số máy mỗi lượt, gọi kép, hoặc chấp nhận trả kết quả thiếu vài máy.", "correct": true }
    ]
  },
  {
    "id": "nhan-tre",
    "prompt": "Nhãn gian lận về sau khoảng hai tuần, kẻ gian đổi chiêu liên tục. Nên huấn luyện thế nào?",
    "options": [
      { "text": "Chờ đủ 60 ngày cho nhãn thật chắc rồi mới đem đi học", "explanation": "Tới lúc đó mô hình học mánh khóe của hai tháng trước." },
      { "text": "Học cả dữ liệu mới, rồi chỉnh xác suất theo phần nhãn đã về", "explanation": "Đúng. Thiếu nhãn đều tay thì thứ hạng vẫn dùng được, chỉ con số xác suất bị thấp đi.", "correct": true },
      { "text": "Bỏ hết giao dịch chưa có khiếu nại ra khỏi dữ liệu học", "explanation": "Như vậy chỉ còn toàn vụ gian, mô hình không biết giao dịch bình thường ra sao." },
      { "text": "Gán tay nhãn gian cho mọi giao dịch lớn bất thường", "explanation": "Mô hình sẽ học lại đúng cái luật của bạn, chứ không học được gian lận thật." }
    ]
  },
  {
    "id": "goi-lai-dong-loat",
    "prompt": "Dịch vụ xếp hạng vừa sống lại được vài giây lại chết tiếp, cứ thế lặp đi lặp lại. Nhật ký cho thấy hàng nghìn lượt gọi dồn vào đúng một giây. Nên sửa gì trước?",
    "options": [
      { "text": "Cho các máy khách chờ gấp đôi sau mỗi lần hỏng, có nhân thêm số ngẫu nhiên", "explanation": "Đúng. Số ngẫu nhiên làm các lượt gọi tản ra, dịch vụ có khoảng thở để trả lời hết từng phần.", "correct": true },
      { "text": "Cho các máy khách gọi lại ngay lập tức để đỡ mất thời gian của khách", "explanation": "Đó chính là thứ đang giữ cho dịch vụ chết: mỗi lượt từ chối cũng tốn công xử lý." },
      { "text": "Tăng thời gian chờ tối đa lên một phút để lượt nào rồi cũng được trả lời", "explanation": "Khách không đợi nổi một phút, và các lượt đang treo lại chiếm thêm bộ nhớ, kết nối của cả hai bên." },
      { "text": "Bỏ hẳn phương án thay thế, vì nó che mất lỗi của dịch vụ xếp hạng", "explanation": "Phương án thay thế giữ cho khách vẫn dùng được. Muốn thấy lỗi thì theo dõi tỉ lệ rơi vào phương án đó." }
    ]
  }
]
```

### Bài tập

Lấy giấy bút, bấm giờ 30 phút, tự giải đề này theo đúng sáu bước: **báo giờ giao đồ ăn**. Khách đặt xong, màn hình phải hiện "giao trong khoảng bao nhiêu phút". Có 300.000 đơn mỗi ngày. Viết ra giấy trước, rồi mới mở bài mẫu để so.

````solution title="Một bài giải mẫu"
**1. Hỏi lại.** Con số hiện ra để làm gì? Để khách quyết định có đặt hay không, và để khỏi gọi tổng đài hỏi. Trễ hơn hẹn thì khách bực, sớm hơn hẹn thì gần như không ai phàn nàn. Phải hiện trong 200 mili giây.

**2. Đổi thành bài toán ML.** Đoán số phút từ lúc đặt tới lúc nhận. Vì đoán thiếu đau hơn đoán dư, đoán *mức mà 80% số đơn kịp giao* chứ không đoán trung bình, tức là hồi quy với [pinball loss](/practice/pinball-loss). Không dùng ML thì lấy phân vị 80 của quán đó trong khung giờ đó bốn tuần qua. Đây là mốc phải vượt.

**3. Dữ liệu.** Nhãn là giờ giao thật, về sau một tiếng, rất tốt. Lệch ở đâu? Đơn bị hủy vì chờ lâu không có giờ giao, nếu bỏ chúng đi thì mô hình lạc quan quá mức. Tài xế bấm "đã giao" sớm cũng làm nhãn sai, nên đối chiếu với vị trí GPS. Mọi đặc trưng phải là thứ biết được *lúc khách bấm đặt*.

**4. Mô hình.** Tách ba đoạn: quán nấu, tài xế tới quán, tài xế tới khách. Mỗi đoạn một mô hình gradient boosting. Tách ra thì biết đoạn nào sai mà sửa. Đặc trưng: số đơn quán đang làm, tài xế rảnh quanh đó, mưa, giờ, quãng đường. Lưu ý: cộng ba phân vị 80 lại sẽ ra con số quá dư, nên mỗi đoạn đoán trung bình, rồi một bước cuối học phần dư để ra phân vị 80 của cả chuyến.

**5. Chạy thật.** 300.000 đơn mỗi ngày là khoảng 3,5 lượt mỗi giây. Dồn vào hai bữa thì chừng 20, thêm những lần khách mới xem mà chưa đặt có thể tới vài trăm. Hai máy nhỏ là đủ, máy thứ hai để phòng hỏng. Số đơn đang làm của quán lấy từ kho đặc trưng cập nhật từng phút. Dịch vụ chết thì hiện con số của bước 2.

**6. Đo và trông nom.** Offline: pinball loss, và phần đơn giao kịp hẹn có đúng 80% không, xem riêng lúc mưa và từng quận. Online: tỉ lệ đặt hàng, số cuộc gọi hỏi "đơn tới đâu rồi". Không được phép tệ đi: số đơn hủy. Chuông báo: phần đơn trễ hẹn vượt 25% trong một giờ.

So với bài của bạn, hãy để ý ba chỗ hay bị thiếu: đơn hủy làm lệch nhãn, đoán phân vị thay vì trung bình, và phương án khi dịch vụ chết.
````

Luyện thêm có chấm tự động: [Đếm trong cửa sổ trượt](/practice/dem-trong-cua-so), [Trộn kết quả từ nhiều máy](/practice/tron-k-danh-sach) và [Chia ngân sách độ trễ](/practice/may-cham-nhat). Tiếp theo, bài [A/B test và nhân quả](/lesson/ab-test-va-nhan-qua) đi sâu vào bước 6: làm sao biết thứ mình vừa dựng có ích thật.
