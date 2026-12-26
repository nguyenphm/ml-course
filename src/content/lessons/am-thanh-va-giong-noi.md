## Trực giác

Chú Tư ngồi xe lăn, hai tay yếu nên đẩy bánh rất mệt. Bạn gắn cho chú một động cơ và muốn chiếc xe nghe được đúng bốn lệnh: **đi, dừng, trái, phải**. Micro thì rẻ. Cái khó là thứ micro đưa cho bạn: một dãy 16.000 con số mỗi giây, nhìn mãi chẳng thấy chữ nào trong đó.

Tệ hơn, chú Tư nói "dừng" hai lần thì hai dãy số khác hẳn nhau. Chỉ cần chú mở miệng trễ đi một phần trăm giây là mọi con số đã nhảy sang chỗ khác, dù ai nghe cũng thấy y hệt.

Tai người làm được nhờ một mẹo. Trong tai có một ống cuộn như vỏ ốc, mỗi đoạn ống chỉ rung mạnh theo một độ cao âm thanh. Não không nhận dãy số, nó nhận báo cáo kiểu này: *ngay lúc này tiếng trầm đang to, tiếng bổng đang nhỏ*. Âm "s" toàn tiếng bổng xì xì, âm "a" thì trầm và vang, cứ thế mà phân biệt.

Bài này bắt chước đúng mẹo đó, qua ba bước:

1. **Âm thanh thành số.** Phải đo bao nhiêu lần mỗi giây thì đủ?
2. **Số thành bức ảnh.** Đổi dãy số thành một bức ảnh cho biết lúc nào, cao độ nào, to cỡ nào. Có ảnh rồi thì mọi món bạn đã học, từ SVM, CNN tới Transformer, đều dùng được.
3. **Bức ảnh thành câu chữ.** Một giây tiếng nói có cả trăm cột ảnh nhưng chỉ chừng mười mấy chữ cái. Không ai chỉ cho máy cột nào ứng với chữ nào, vậy dạy kiểu gì?

```video
{
  "title": "How Voice Recognition Works",
  "source": "iluli by Mike Lamb",
  "youtubeId": "2RRT1YuyBCo",
  "searchQuery": "iluli by Mike Lamb How Voice Recognition Works",
  "length": "5:00",
  "lang": "en",
  "note": "Năm phút xem lướt cả con đường từ tiếng nói tới chữ."
}
```

## Nền tảng toán học

### Đo bao nhiêu lần một giây thì đủ?

Âm thanh là không khí rung. Micro đo độ rung đều đặn, mỗi lần được một con số. Số lần đo trong một giây gọi là **tốc độ lấy mẫu** (sample rate), ký hiệu $f_s$. Điện thoại bàn dùng 8.000, máy nghe tiếng nói thường dùng 16.000, đĩa nhạc dùng 44.100.

Rung nhanh hay chậm gọi là **tần số**, đo bằng hertz (Hz), tức là số vòng rung mỗi giây. Rung 100 Hz nghe trầm, rung 5.000 Hz nghe chói.

Bạn đã thấy trên phim cảnh bánh xe đang lăn tới mà trông như quay ngược chưa? Máy quay chụp quá thưa. Giữa hai lần chụp, bánh xe đã quay gần trọn một vòng, nên mắt tưởng nó lùi lại một chút. Âm thanh cũng bị y như vậy: muốn bắt đúng một tiếng rung thì mỗi vòng rung phải đo được hơn hai lần. Nói cách khác, đo $f_s$ lần mỗi giây chỉ ghi đúng được những tần số thấp hơn $f_s / 2$. Mốc này mang tên **Nyquist**.

Tiếng cao hơn mốc không biến mất. Nó **giả dạng** thành một tiếng thấp hơn rồi trộn lẫn vào phần còn lại, gọi là **aliasing**. Đo 8.000 lần mỗi giây thì tiếng 5.000 Hz được ghi thành 3.000 Hz, và không cách nào gỡ ra nữa. Vì vậy trước khi giảm tốc độ lấy mẫu, phải lọc bỏ phần tiếng cao đi đã.

### Fourier: sóng này giống nốt nào?

Một tiếng đàn là nhiều nốt chồng lên nhau. Muốn biết trong đó có nốt nào, hãy lấy từng nốt chuẩn ra so: nốt này giống sóng của mình bao nhiêu? "Giống bao nhiêu" chính là [tích vô hướng](/lesson/vector-va-ma-tran) bạn đã quen. Làm với mọi nốt thì được **biến đổi Fourier rời rạc** (DFT):

$$
X_k = \sum_{t=0}^{n-1} x_t \, e^{-2 \pi i k t / n}
\tag{1}
$$

- $\mathbf{x}$: đoạn sóng gồm $n$ con số, shape $(n,)$. Chữ $t$ đếm lần đo.
- $k$: nốt thứ mấy. Nốt $k$ rung trọn $k$ vòng trong cả đoạn, tức là $k f_s / n$ Hz.
- $X_k$: mức giống với nốt $k$. Đây là một **số phức**, bạn cứ coi nó là hai con số đi thành cặp.

Sao phải cần hai con số? Vì $e^{-2 \pi i k t / n}$ là cách viết gọn của hai sóng mẫu cùng tần số: sóng $\cos(2 \pi k t / n)$ và sóng $-\sin(2 \pi k t / n)$, lệch nhau một phần tư vòng. Nốt nhạc có thể bắt đầu ở bất cứ điểm nào của vòng rung. Nếu chỉ so với sóng cos thì có lúc hai bên lệch nhịp hẳn nhau và kết quả ra 0, dù nốt vẫn ở đó. So với cả hai thì không bao giờ trượt. Độ to của nốt là độ dài của cặp số:

$$
\lvert X_k \rvert = \sqrt{a_k^2 + b_k^2}
$$

với $a_k$ là kết quả so với sóng cos, $b_k$ là kết quả so với sóng sin.

Tính thẳng theo (1) thì mỗi nốt tốn $n$ phép nhân, $n$ nốt tốn $n^2$. Một giây âm thanh 16.000 số là 256 triệu phép. Thuật toán **FFT** (fast Fourier transform) tách đoạn sóng thành các lần đo chẵn và lẻ, tính từng nửa rồi ghép lại, và trong mỗi nửa lại làm y như vậy. Kết quả giống hệt mà chỉ tốn cỡ $n \log_2 n$, chừng 220 nghìn phép.

### Phổ: vừa biết nốt gì, vừa biết lúc nào

Đem cả câu nói đi tính (1) thì biết trong câu có những nốt nào, nhưng không biết nốt nào tới trước. "Đi rồi dừng" với "dừng rồi đi" trông gần như nhau.

Cách chữa rất đời thường: cắt sóng thành các **khung** ngắn chồng lên nhau, tính riêng từng khung, rồi xếp kết quả cạnh nhau. Bạn được một bảng có một chiều là thời gian, chiều kia là tần số, mỗi ô là độ to. Bảng đó là **phổ** (spectrogram). Số khung là:

$$
T = 1 + \left\lfloor \frac{n - w}{h} \right\rfloor
\tag{2}
$$

- $w$: số lần đo trong một khung. $h$: bước nhảy giữa hai khung liền nhau.
- Phổ có shape $(T \times K)$ với $K = w / 2 + 1$ nốt, vì nửa sau của (1) chỉ lặp lại nửa đầu.

Khung nên dài bao nhiêu? Đây là chỗ phải đánh đổi. Hai nốt cạnh nhau cách nhau $f_s / w$ Hz, một khung kéo dài $w / f_s$ giây, và hai con số này nhân với nhau luôn bằng 1. Khung dài thì tách được hai nốt sát nhau nhưng mờ về thời gian, khung ngắn thì ngược lại. Tiếng nói thường dùng khung 25 phần nghìn giây (ms), nhảy mỗi 10 ms.

Còn một chi tiết nhỏ. Cắt phựt sóng ở giữa chừng sẽ sinh ra những nốt giả ở hai mép. Nên trước khi tính, người ta nhân mỗi khung với một đường cong hình chuông, to ở giữa và về 0 ở hai đầu, gọi là **cửa sổ Hann**.

### Thang mel: tai không đếm hertz

Từ 200 lên 300 Hz, ai cũng nghe ra là cao hơn hẳn. Từ 5.000 lên 5.100 Hz, cũng thêm 100 Hz, thì gần như không ai nhận ra. Tai chia thang rất mịn ở phần trầm và rất thô ở phần bổng. **Thang mel** bắt chước điều đó:

$$
m = 2595 \log_{10} \left( 1 + \frac{f}{700} \right)
\tag{3}
$$

$f$ tính bằng Hz, $m$ tính bằng mel. Thử với hai ví dụ trên: từ 200 lên 300 Hz là thêm 119 mel, còn từ 5.000 lên 5.100 Hz chỉ thêm 20 mel.

Người ta chia thang mel thành $M$ dải đều nhau, thường 80 dải, cộng năng lượng các nốt rơi vào cùng một dải, rồi lấy log vì tai nghe độ to theo tỉ lệ chứ không theo hiệu. Kết quả là bảng **log-mel** gọn gàng, shape $(T \times M)$. Whisper và rất nhiều mô hình tiếng nói nhận đúng bảng này làm đầu vào. Vài mô hình khác, như wav2vec 2.0 ở cuối phần code, nhận thẳng sóng âm rồi tự học lấy bước này bằng mấy lớp [tích chập](/lesson/mang-tich-chap-cnn).

Tài liệu cũ hay nhắc tới **MFCC**. Đó là bảng log-mel được nén thêm một lần. Với mỗi khung thời gian, đem $M$ con số so với các sóng cos ngày càng nhanh, đúng tinh thần Fourier, rồi chỉ giữ chừng 13 con số đầu:

$$
c_k = \sum_{j=1}^{M} s_j \cos\left( \frac{\pi k \left( j - \frac{1}{2} \right)}{M} \right)
$$

- $s_j$: giá trị log-mel ở dải thứ $j$ của một khung. $c_k$: hệ số MFCC thứ $k$, với $k = 0, 1, \dots, 12$.

Vài hệ số đầu mô tả *dáng chung* của phổ, tức là miệng đang mở kiểu gì. Phần bị bỏ mô tả các gợn mau do cao độ của giọng, nên cùng một người đọc chữ "a" ở nốt cao hay nốt thấp thì MFCC gần như không đổi. Với tiếng Việt, chính chỗ này lại là cái bẫy: *ma, má, mà* khác nhau ở cao độ, nên hệ thống cũ phải thêm riêng một cột cao độ. 13 con số gần như không dính tới nhau rất hợp với các mô hình trước thời deep learning, như [HMM](/lesson/monte-carlo-va-chuoi-markov). Mạng nơ-ron không ngại các cột dính nhau, nên ngày nay người ta đưa thẳng log-mel. Còn với tập dữ liệu nhỏ và mô hình nhỏ thì MFCC cộng với một bộ phân loại đơn giản vẫn là mốc so sánh tốt.

### CTC: dạy mà không cần chỉ chữ nào nằm ở đâu

Nhận ra bốn lệnh chỉ là phân loại ảnh. Chép lại cả câu thì khó hơn một bậc. Câu nói trong hình ở phần sau dài 3,4 giây, mô hình cắt nó thành 169 khung, còn câu chữ chỉ có 45 ký tự kể cả dấu cách. Dạy theo cách thường thì phải có người ngồi chỉ từng khung thuộc chữ nào, cho hàng nghìn giờ ghi âm. Không ai làm nổi.

**CTC** (connectionist temporal classification) né việc đó bằng một ký hiệu đặc biệt là **ô trống**, mình viết là dấu `-`, nghĩa là "lúc này chưa viết gì". Mỗi khung chọn một ký hiệu, rồi cả dãy được gộp lại theo hai bước:

1. Các ký hiệu giống nhau đứng liền nhau thì gộp làm một.
2. Xóa hết ô trống.

Ví dụ `CC-OO--FF-FE-EE` thành `COFFEE`. Để ý hai chữ F và hai chữ E: nhờ có ô trống chen giữa nên chúng không bị gộp mất.

Có rất nhiều cách xếp khung cho ra cùng một câu. CTC không bắt mô hình chọn cách nào, nó cộng xác suất của **tất cả**:

$$
P(\mathbf{y} \mid \mathbf{X}) = \sum_{\mathbf{a} \in \mathcal{A}(\mathbf{y})} \; \prod_{t=1}^{T} P_{t, a_t}
\tag{4}
$$

- $\mathbf{X}$: đầu vào, ví dụ bảng log-mel $(T \times M)$. $\mathbf{y}$: câu chữ đúng.
- $\mathbf{P}$: bảng xác suất mà mô hình đưa ra, shape $(T \times V)$ với $V$ ký hiệu, mỗi hàng cộng lại bằng 1.
- $\mathcal{A}(\mathbf{y})$: tập mọi dãy $T$ ký hiệu gộp lại thì ra $\mathbf{y}$. $\mathbf{a}$ là một dãy trong đó.

Hàm mất mát là $-\log P(\mathbf{y} \mid \mathbf{X})$, học bằng gradient như mọi khi. Tập $\mathcal{A}$ thì to khủng khiếp: với 169 khung và 45 ký tự ở trên, số cách xếp là một con số dài 62 chữ số. May là không phải liệt kê. Chỉ cần đi từng khung một và nhớ "đã viết tới chữ thứ mấy, tổng xác suất bao nhiêu", đúng kiểu [quy hoạch động](/lesson/tu-duy-thuat-toan) bạn đã dùng cho [mô hình Markov ẩn](/lesson/monte-carlo-va-chuoi-markov). Phần code sẽ tính cả hai cách rồi so.

CTC không phải con đường duy nhất:

| Cách | Viết chữ lúc nào | Hợp với việc gì |
|---|---|---|
| CTC | Mỗi khung chọn một ký hiệu, không biết khung khác chọn gì | Lệnh ngắn, cần nhanh, máy nhỏ |
| Encoder-decoder, như Whisper | Nghe trọn một đoạn 30 giây rồi viết từng token như [mô hình ngôn ngữ](/lesson/kien-truc-transformer) | Chép băng ghi âm, làm phụ đề |
| Transducer | Vừa nghe vừa viết, có nhớ những chữ đã viết | Gõ bằng giọng nói, chữ hiện ra ngay khi đang nói |

Cả ba đều được chấm bằng [tỉ lệ lỗi từ](/lesson/vit-clip-da-phuong-thuc) (WER).

### Chiều ngược lại: chữ thành tiếng

Máy đọc chữ thành tiếng (text to speech, TTS) đi ngược con đường trên: từ chữ đoán ra bảng log-mel, rồi từ bảng dựng lại sóng âm. Bước sau cần riêng một mô hình gọi là **vocoder**, vì log-mel đã bỏ bớt thông tin. Nó gom nhiều nốt vào một dải, và quên mất mỗi nốt bắt đầu ở điểm nào của vòng rung.

Thế hệ mới đi lối khác. Họ nén âm thanh thành một dãy mã số theo kiểu [VQ-VAE](/lesson/autoencoder-vae-gan), rồi cho một mô hình ngôn ngữ viết tiếp dãy mã đó như viết chữ. Cách này bắt chước được giọng một người chỉ từ vài giây ghi âm. Hay, và cũng đáng sợ: kẻ gian dùng đúng thứ này để giả giọng người nhà gọi điện vay tiền. Làm sản phẩm có nhái giọng thì phải [xin phép chủ giọng nói](/lesson/ai-co-trach-nhiem) và báo cho người nghe biết đó là máy.

### Trước và sau khi chép ra chữ

Một sản phẩm giọng nói hiếm khi chỉ có phần chép chữ. Quanh nó còn mấy mô hình nhỏ khác:

| Việc | Câu hỏi | Ghi chú |
|---|---|---|
| Dò tiếng nói (VAD) | đoạn này có ai nói không? | chạy trước mọi thứ, đỡ tốn máy và đỡ nghe nhầm lúc im lặng |
| Từ đánh thức (wake word) | có phải vừa gọi "trợ lý ơi" không? | chạy suốt ngày trên máy khách, nên phải thật nhỏ |
| Tách người nói (diarization) | ai nói lúc nào? | đổi mỗi đoạn thành vector giọng rồi [phân cụm](/lesson/phan-cum-gmm-dbscan) |
| Xác minh giọng (speaker verification) | có đúng là chủ tài khoản không? | so vector giọng với ngưỡng, giống [so khuôn mặt](/lesson/hoc-bieu-dien) |

Khi cần chữ hiện ra *ngay trong lúc* đang nói, CTC có một người anh em là **RNN-T**: ngoài âm thanh, nó còn nhìn các chữ vừa viết ra để đoán chữ kế tiếp, và không cần đợi hết câu. Bàn phím giọng nói trên điện thoại thường dùng kiểu này.

## Trực quan hóa và video

![Ba hàng dùng chung trục thời gian từ 0 tới 3,4 giây của một câu nói tiếng Anh. Hàng trên là sóng âm màu xanh, phình to ở những chỗ có tiếng. Hàng giữa là phổ log-mel, trục dọc từ 200 tới 4.000 Hz: phần dưới có những sọc ngang sáng xếp đều nhau, phần trên có vài mảng sáng không sọc ở khoảng 1,6 giây, 2 giây và 2,7 giây. Hàng dưới là ký hiệu máy chọn ở từng khung 20 ms, phần lớn là chấm xám của ô trống, xen giữa là các vạch cam của chữ cái, ghép lại thành I HAD THAT CURIOSITY BESIDE ME AT THIS MOMENT.](/images/am-thanh.svg)

Đây là một câu nói thật, còn hàng cuối là thứ mô hình wav2vec 2.0 chọn ở từng khung. Bạn sẽ tự chạy nó ở cuối phần code.

Nhìn hàng giữa, có hai kiểu vệt rất khác nhau. Những **sọc ngang** sáng xếp đều ở phía dưới là lúc dây thanh rung, sinh ra một nốt chính cùng các nốt cao gấp hai, gấp ba, gấp bốn lần nó. Nguyên âm nào cũng có sọc. Những **mảng sáng ở trên cao, không có sọc** là luồng hơi xì qua kẽ răng, như âm "s". Nó không có nốt nào cả, chỉ là tiếng ồn.

**Tự thử:** Câu này có ba âm "s" rõ nhất nằm trong *curiosity*, *beside* và *this*. Tìm chúng ở hàng giữa, rồi dóng xuống hàng dưới. Bây giờ thử tưởng tượng ghi âm câu này bằng điện thoại bàn 8.000 Hz: ba âm đó còn lại gì?

````solution title="Xem gợi ý"
Ba mảng sáng trên cao nằm ở khoảng 1,6 giây, 2 giây và 2,7 giây, đúng chỗ của ba từ đó. Máy chọn chữ S ngay trong lúc mảng còn đang sáng.

Điện thoại bàn chỉ giữ được phần dưới 4.000 Hz, mà chỗ sáng nhất của cả ba mảng đều nằm trên mốc đó. Thứ còn lại chỉ là một vệt mờ sát mép trên. Vì vậy nghe qua điện thoại bàn, *xa* với *pha* rất dễ lẫn nhau. Lưu ý là mốc 4.000 Hz trong hình không nằm giữa trục dọc, vì trục này chia theo thang mel.
````

```video
{
  "title": "But what is the Fourier Transform?  A visual introduction.",
  "source": "3Blue1Brown",
  "youtubeId": "spUNpyF58BY",
  "searchQuery": "3Blue1Brown But what is the Fourier Transform? A visual introduction",
  "length": "19:42",
  "lang": "en",
  "note": "Quấn sóng quanh vòng tròn để thấy nốt nhạc hiện ra, xem trước khi đọc lại công thức (1)."
}
```

```video
{
  "title": "Biến đổi Fourier, thực sự là gì?",
  "source": "Hiếu Học Máy",
  "youtubeId": "afaapowquP8",
  "searchQuery": "Hiếu Học Máy Biến đổi Fourier thực sự là gì",
  "length": "13:02",
  "lang": "vi",
  "note": "Cùng ý tưởng trên, giảng bằng tiếng Việt."
}
```

```video
{
  "title": "Tiếp cận nhận dạng giọng nói và xử lý âm thanh",
  "source": "InoTechViet Channel",
  "youtubeId": "GMNvqMlc9Rw",
  "searchQuery": "InoTechViet Channel Tiếp cận nhận dạng giọng nói và xử lý âm thanh",
  "length": "23:30",
  "lang": "vi",
  "note": "Các bước của một hệ nhận dạng giọng nói, nhìn từ người làm nghề."
}
```

```video
{
  "title": "Mel Spectrograms Explained Easily",
  "source": "Valerio Velardo - The Sound of AI",
  "youtubeId": "9GHCiiDLHQ4",
  "searchQuery": "Valerio Velardo The Sound of AI Mel Spectrograms Explained Easily",
  "length": "30:31",
  "lang": "en",
  "note": "Vì sao phải đổi sang thang mel, và các dải tam giác được dựng ra sao."
}
```

```video
{
  "title": "Connectionist Temporal Classification (CTC) Explained",
  "source": "DataMListic",
  "youtubeId": "jDPl1QJGLpE",
  "searchQuery": "DataMListic Connectionist Temporal Classification CTC Explained",
  "length": "20:23",
  "lang": "en",
  "note": "Bảng quy hoạch động của CTC, đi từng ô một."
}
```

```video
{
  "title": "Mel Frequency Cepstral Coefficients (MFCC) Explained",
  "source": "DataMListic",
  "youtubeId": "SJo7vPgRlBQ",
  "searchQuery": "DataMListic Mel Frequency Cepstral Coefficients MFCC Explained",
  "length": "5:58",
  "lang": "en",
  "note": "MFCC được tính qua những bước nào, từ sóng âm tới vài con số cho mỗi khung."
}
```

## Code thực hành

### Nghe ra nốt nhạc bằng công thức (1)

Khởi động với thứ dễ hơn tiếng nói: một đoạn nhạc bốn nốt, đánh giữa quán ồn. Ta tự viết DFT, tìm nốt mạnh nhất trong từng khúc, rồi so với hàm có sẵn của NumPy.

```python title="Bốn nốt nhạc trong quán ồn"
import numpy as np

TOC_DO = 8000  # mỗi giây đo 8.000 lần
TEN = ["Đồ", "Đồ#", "Rê", "Rê#", "Mi", "Fa",
       "Fa#", "Son", "Son#", "La", "La#", "Si"]


def danh_dan(tan_so: float, giay: float = 0.25) -> np.ndarray:
    """Một nốt: sóng chính cộng hai họa âm nhỏ hơn, tắt dần."""
    t = np.arange(int(TOC_DO * giay)) / TOC_DO
    song = sum(np.sin(2 * np.pi * h * tan_so * t) / h for h in (1, 2, 3))
    return song * np.exp(-4 * t)


def dft(x: np.ndarray) -> np.ndarray:
    """Công thức (1), viết thẳng ra bằng một phép nhân ma trận."""
    n = len(x)
    k = np.arange(n // 2 + 1)[:, None]  # (K, 1): nửa sau chỉ lặp lại
    song_mau = np.exp(-2j * np.pi * k * np.arange(n) / n)  # (K, n)
    return song_mau @ x  # (K,)


def ten_not(f: float) -> str:
    so = round(12 * np.log2(f / 440)) + 69  # nốt La 440 Hz mang số 69
    return TEN[so % 12]


rng = np.random.default_rng(0)
bai = np.concatenate([danh_dan(f) for f in (261.6, 293.7, 329.6, 261.6)])
bai += rng.normal(0, 0.3, len(bai))  # quán ồn
print("sóng âm chỉ là một dãy số:", bai[:5].round(2), "...", bai.shape)
for khuc in np.split(bai, 4):  # biết trước mỗi nốt dài 0,25 giây
    do_lon = np.abs(dft(khuc))
    f = do_lon.argmax() * TOC_DO / len(khuc)  # vạch k ứng với bao nhiêu Hz
    print(f"mạnh nhất ở {f:.0f} Hz: nốt {ten_not(f)}")
print("khớp np.fft.rfft:", np.allclose(dft(khuc), np.fft.rfft(khuc)))
```

```output
sóng âm chỉ là một dãy số: [0.04 0.56 1.27 1.4  1.28] ... (8000,)
mạnh nhất ở 260 Hz: nốt Đồ
mạnh nhất ở 292 Hz: nốt Rê
mạnh nhất ở 328 Hz: nốt Mi
mạnh nhất ở 260 Hz: nốt Đồ
khớp np.fft.rfft: True
```

Nhìn năm con số đầu tiên, chẳng ai đoán được đó là nốt Đồ. Đổi sang phổ thì nó nổi hẳn lên, dù tiếng ồn vẫn còn nguyên.

Có một chỗ hơi lệch: nốt Đồ rung 261,6 Hz mà máy báo 260. Mỗi khúc dài 0,25 giây nên các nốt mẫu cách nhau 4 Hz, máy chỉ chọn được nốt mẫu gần nhất. Muốn đo mịn hơn thì phải nghe lâu hơn, đúng như phần đánh đổi ở trên.

### Bức ảnh của một tiếng nói thật

Từ đây ta dùng bộ dữ liệu thật: 1.200 đoạn ghi âm dài một giây của 806 người, mỗi đoạn là một trong bốn từ tiếng Anh *go, stop, left, right*. Chúng được trích từ bộ [Speech Commands](https://www.tensorflow.org/datasets/catalog/speech_commands) của Google, giấy phép CC BY 4.0. Tiếng Anh hay tiếng Việt không quan trọng với bài này, máy chỉ cần học tiếng nào ứng với nút nào.

File đã có sẵn bảng log-mel của cả 1.200 đoạn. Sóng âm gốc thì mình chỉ kèm 8 đoạn cho nhẹ, để bạn tự tính phổ. Khung ở đây dài 64 ms và nhảy 40 ms, thô hơn thường lệ, để bức ảnh vừa đúng $24 \times 24$.

```python title="Tự tính phổ log-mel rồi vẽ bằng chữ"
import base64
import json
import zlib

import numpy as np

with open("data/lenh-giong-noi.json") as f:
    d = json.load(f)
SR = 16_000
song = np.frombuffer(zlib.decompress(base64.b64decode(d["song"])),
                     "<i2").reshape(-1, SR)  # (8, 16000), mỗi hàng 1 giây


def bo_loc_mel(n_fft: int, so_dai: int) -> np.ndarray:
    """Các dải hình tam giác, đều nhau trên thang mel (công thức 3)."""
    mel = np.linspace(*2595 * np.log10(1 + np.array([60, 7600]) / 700),
                      so_dai + 2)
    moc = 700 * (10 ** (mel / 2595) - 1)[:, None]  # đổi về Hz
    f = np.arange(n_fft // 2 + 1) * SR / n_fft
    len_ = (f - moc[:-2]) / (moc[1:-1] - moc[:-2])
    xuong = (moc[2:] - f) / (moc[2:] - moc[1:-1])
    return np.clip(np.minimum(len_, xuong), 0, None)  # (so_dai, K)


def log_mel(x: np.ndarray, n_fft: int = 1024, buoc: int = 640,
            so_dai: int = 24) -> np.ndarray:
    x = x / 32768  # số nguyên 16 bit đổi về khoảng -1 tới 1
    dau = np.arange(0, len(x) - n_fft + 1, buoc)
    khuc = x[dau[:, None] + np.arange(n_fft)]  # (T, n_fft)
    nang_luong = np.abs(np.fft.rfft(khuc * np.hanning(n_fft))) ** 2
    return np.log(nang_luong @ bo_loc_mel(n_fft, so_dai).T + 1e-6)


S = log_mel(song[3])  # một người nói "stop"
print("một giây âm thanh:", song[3].shape, "-> phổ:", S.shape)
muc = " .:-=+*#%@"  # càng về cuối càng to
q = np.clip((S - S.max() + 9) / 9 * 9.99, 0, 9).astype(int)
for dai in range(23, -1, -2):  # cao độ giảm dần từ trên xuống
    print("|" + "".join(muc[v] * 2 for v in q[:, dai]) + "|")
print("thời gian ->")
```

```output
một giây âm thanh: (16000,) -> phổ: (24, 24)
|..====--::                                      |
|--******++..  ..            ::                  |
|::++****==....::..          ..                  |
|  ::--::..    --++==--::    ::                  |
|  ..::::..    --**++----                        |
|              ::**==::                          |
|  ..::::..    ++%%**==::..                      |
|              ==%%%%****--::..                  |
|              --%%%%****==..::                  |
|              **@@%%**++==..::                  |
|              ++**++==--..  --                  |
|              ++##**++==--  ==                  |
thời gian ->
```

Bạn đang nhìn thấy chữ *stop*. Đọc từ trái sang:

- Góc trên bên trái sáng, phần dưới gần như trống: âm "s", luồng hơi xì ở cao độ rất cao.
- Một khe trống hẹp: lưỡi chặn hơi lại để bật âm "t".
- Khối sáng ở nửa dưới, nhạt dần: nguyên âm "o", dây thanh đang rung.
- Một vệt mờ sau cùng: môi bật ra ở âm "p".

16.000 con số vô nghĩa đã thành một bức ảnh nhỏ mà mắt thường cũng đọc được.

### Dạy máy nghe bốn lệnh

Có ảnh rồi thì lấy [SVM](/lesson/knn-naive-bayes-svm) ra dùng luôn. Điều duy nhất phải để ý là cách chia dữ liệu: chia theo **người**, để máy bị kiểm tra bằng những giọng nó chưa từng nghe.

```python title="SVM trên phổ, kiểm tra bằng giọng lạ"
import base64
import json
import zlib

import numpy as np
from sklearn.metrics import confusion_matrix
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

with open("data/lenh-giong-noi.json") as f:
    d = json.load(f)
pho = np.frombuffer(zlib.decompress(base64.b64decode(d["pho"])),
                    np.uint8).reshape(-1, 24, 24) / 10 - 14
y, nguoi = np.array(d["nhan"]), np.array(d["nguoi"])
# Trừ trung bình của chính đoạn đó: nói to hay nói nhỏ thì như nhau
X = (pho - pho.mean(axis=(1, 2), keepdims=True)).reshape(len(pho), -1)
test = nguoi % 4 == 0  # chia theo người, không chia theo đoạn ghi âm
may = make_pipeline(StandardScaler(), SVC(C=5)).fit(X[~test], y[~test])
doan = may.predict(X[test])

print(f"{len(X)} đoạn của {len(set(nguoi))} người, đầu vào {X.shape[1]} số")
print(f"đúng trên giọng lạ: {(doan == y[test]).mean():.1%}")
print("hàng: nói gì, cột: máy nghe ra gì")
print("      ", *(f"{t:>5}" for t in d["lenh"]))
for ten, hang in zip(d["lenh"], confusion_matrix(y[test], doan)):
    print(f"{ten:>6}", *(f"{v:5d}" for v in hang))
```

```output
1200 đoạn của 806 người, đầu vào 576 số
đúng trên giọng lạ: 85.2%
hàng: nói gì, cột: máy nghe ra gì
          đi  dừng  trái  phải
    đi    77     2     0     1
  dừng     6    53     2     1
  trái     8     1    69    16
  phải     3     0     4    54
```

Đoán bừa thì đúng 25%, nên 85% là khá. Nhưng hãy đọc bảng nhầm lẫn với con mắt của chú Tư: 16 trong 94 lần nói "trái", chiếc xe rẽ **phải**. Con số 85% không hề nói cho bạn biết điều đó.

SVM coi bảng $24 \times 24$ là một hàng 576 con số, nên nói sớm hay trễ một chút là nó thấy thành thứ khác hẳn. [CNN](/lesson/mang-tich-chap-cnn) thì trượt bộ lọc dọc theo thời gian, sớm hay trễ đều nhận ra. Thử thay xem:

```python no-run title="Cùng dữ liệu, thay bằng một CNN nhỏ (cần PyTorch)"
import base64
import json
import zlib

import numpy as np
import torch
from torch import nn

with open("data/lenh-giong-noi.json") as f:
    d = json.load(f)
pho = np.frombuffer(zlib.decompress(base64.b64decode(d["pho"])),
                    np.uint8).reshape(-1, 1, 24, 24) / 10 - 14
pho = (pho - pho.mean(axis=(2, 3), keepdims=True)) / 3
X = torch.tensor(pho, dtype=torch.float32)  # (1200, 1, thời gian, dải)
y = torch.tensor(d["nhan"])
test = torch.tensor(d["nguoi"]) % 4 == 0
X_hoc, y_hoc = X[~test], y[~test]


def tang(vao: int, ra: int) -> list[nn.Module]:
    return [nn.Conv2d(vao, ra, 3, padding=1), nn.BatchNorm2d(ra), nn.ReLU()]


torch.manual_seed(0)
mang = nn.Sequential(
    *tang(1, 16), nn.MaxPool2d(2),  # (16, 12, 12)
    *tang(16, 32), nn.MaxPool2d(2),  # (32, 6, 6)
    *tang(32, 64), nn.AdaptiveAvgPool2d((1, 4)),  # gộp hết thời gian
    nn.Flatten(), nn.Dropout(0.3), nn.Linear(64 * 4, 4))
toi_uu = torch.optim.AdamW(mang.parameters(), weight_decay=0.01)
SO_VONG, LO = 40, 32
lich = torch.optim.lr_scheduler.OneCycleLR(
    toi_uu, 4e-3, total_steps=SO_VONG * (len(X_hoc) // LO))
for _ in range(SO_VONG):
    for lo in torch.randperm(len(X_hoc)).split(LO)[:len(X_hoc) // LO]:
        lech = int(torch.randint(-3, 4, ()))  # nói sớm hay trễ một chút
        diem = mang(X_hoc[lo].roll(lech, dims=2))
        loss = nn.functional.cross_entropy(diem, y_hoc[lo])
        toi_uu.zero_grad()
        loss.backward()
        toi_uu.step()
        lich.step()

mang.eval()
with torch.inference_mode():
    doan = mang(X[test]).argmax(dim=1)
print("số tham số:", sum(p.numel() for p in mang.parameters()))
print(f"đúng trên giọng lạ: {(doan == y[test]).float().mean():.1%}")
for i, ten in enumerate(d["lenh"]):
    print(f"{ten:>6}", doan[y[test] == i].bincount(minlength=4).tolist())
```

```output
số tham số: 24548
đúng trên giọng lạ: 97.6%
    đi [78, 0, 2, 0]
  dừng [0, 61, 0, 1]
  trái [0, 1, 91, 2]
  phải [0, 0, 1, 60]
```

Mạng này chỉ có 24.548 tham số, học khoảng mười giây trên máy không có GPU, mà nhầm trái thành phải giảm từ 16 lần còn 2. Hai thứ làm nên khác biệt đều nằm ở chỗ hiểu bài toán: lớp gộp cuối bỏ hẳn chiều thời gian, và mỗi lô được dịch sớm trễ ngẫu nhiên lúc học.

### CTC: thử hết mọi cách, rồi tính tắt

Ta kiểm tra công thức (4) trên một ví dụ đủ nhỏ để liệt kê: 6 khung, 3 ký hiệu, tổng cộng $3^6 = 729$ dãy.

```python title="Hai cách tính, một đáp số"
import itertools

import numpy as np


def gop(ma: tuple, trong: int = 0) -> tuple:
    """Gộp các ký hiệu liền nhau giống nhau, rồi bỏ ký hiệu trống."""
    gon = [m for i, m in enumerate(ma) if i == 0 or m != ma[i - 1]]
    return tuple(m for m in gon if m != trong)


def xac_suat_ctc(P: np.ndarray, chu: list[int]) -> float:
    """Tổng xác suất của mọi cách xếp khung, bằng quy hoạch động."""
    xen = [0]
    for c in chu:
        xen += [c, 0]  # chèn ô trống vào giữa và hai đầu
    a = np.zeros(len(xen))
    a[:2] = P[0, xen[:2]]  # bắt đầu ở ô trống hoặc ở chữ đầu tiên
    for p in P[1:]:
        moi = np.zeros_like(a)
        for s, k in enumerate(xen):
            moi[s] = a[s] + (a[s - 1] if s > 0 else 0)
            if s > 1 and k != 0 and k != xen[s - 2]:
                moi[s] += a[s - 2]  # được nhảy qua ô trống
            moi[s] *= p[k]
        a = moi
    return float(a[-2:].sum())


rng = np.random.default_rng(0)
P = rng.dirichlet(np.ones(3), size=6)  # 6 khung, ký hiệu: trống, a, b
for ten, chu in (("ab", [1, 2]), ("aa", [1, 1])):
    cach = [ma for ma in itertools.product(range(3), repeat=6)
            if gop(ma) == tuple(chu)]
    thu_het = sum(np.prod(P[np.arange(6), ma]) for ma in cach)
    tinh_tat = xac_suat_ctc(P, chu)
    print(f"'{ten}': {len(cach)} cách xếp, thử hết ra {thu_het:.6f}, "
          f"quy hoạch động ra {tinh_tat:.6f}")
```

```output
'ab': 70 cách xếp, thử hết ra 0.054473, quy hoạch động ra 0.054473
'aa': 35 cách xếp, thử hết ra 0.036918, quy hoạch động ra 0.036918
```

Hai cách ra cùng một số. Câu "aa" có ít cách xếp hơn hẳn câu "ab", vì giữa hai chữ a bắt buộc phải có một ô trống. Trong PyTorch, hàm này là `torch.nn.CTCLoss`.

### Nghe cả một câu bằng mô hình có sẵn

Giờ dùng một mô hình thật. wav2vec 2.0 được luyện trên 960 giờ đọc sách tiếng Anh, có trong thư viện `torchaudio`. Hãy ghi âm một câu tiếng Anh bằng điện thoại, rồi đổi nó về đúng một kênh, 16.000 Hz:

```bash
pip install torch torchaudio
ffmpeg -i ghi-am.m4a -ar 16000 -ac 1 cau.wav
```

```python no-run title="Từ file WAV ra câu chữ"
import itertools
import wave

import numpy as np
import torch
from torchaudio.pipelines import WAV2VEC2_ASR_BASE_960H as GOI

may = GOI.get_model().eval()  # tải 360 MB ở lần chạy đầu
KY_HIEU = GOI.get_labels()  # số 0 là ô trống, "|" là dấu cách
so_tham_so = sum(p.numel() for p in may.parameters())
print(f"{so_tham_so / 1e6:.0f} triệu tham số, {len(KY_HIEU)} ký hiệu,",
      f"cần âm thanh {GOI.sample_rate} Hz")

with wave.open("cau.wav") as w:  # file WAV một kênh, 16 bit
    assert w.getframerate() == GOI.sample_rate  # đừng bỏ dòng này
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
with torch.inference_mode():
    diem, _ = may(torch.tensor(x, dtype=torch.float32)[None])
print("sóng âm:", x.shape, "-> điểm:", tuple(diem.shape))

ma = diem[0].argmax(dim=-1).tolist()  # mỗi khung chọn ký hiệu cao điểm nhất
chuoi = "".join(KY_HIEU[m] for m in ma)
for i in range(0, len(chuoi), 60):
    print(chuoi[i:i + 60])
gon = "".join(k for k, _ in itertools.groupby(chuoi) if k != "-")
print("máy nghe được:", gon.replace("|", " ").strip())
```

```output
94 triệu tham số, 29 ký hiệu, cần âm thanh 16000 Hz
sóng âm: (54400,) -> điểm: (1, 169, 29)
------------------------------I--||-H-A-D-||TTH-ATT||--C----
U-RR--I------OO---S---I--T--YY|||-B--E---S------I-D-E-||-M-E
E-|||AT||TTH-I-SS|||-MM--O--M--ENTT|||-----------
máy nghe được: I HAD THAT CURIOSITY BESIDE ME AT THIS MOMENT
```

Kết quả trên là của câu trong hình, một đoạn ghi âm thuộc bộ [VOiCES](https://registry.opendata.aws/lab41-sri-voices/). Đếm thử mà xem: 100 trên 169 khung là ô trống, và chữ T của "that" xuất hiện hai khung liền nên bị gộp làm một.

Vậy có mô hình to rồi thì cần gì tự dạy? Mình cho nó nghe 297 đoạn kiểm tra ở trên. Nó viết đúng y từ được nói **70%**, thua cả SVM lẫn CNN nhỏ, riêng *left* bị nghe thành LAUGHED tới 16 lần. So vậy có phần thiệt cho nó, vì nó được viết bất cứ chữ gì còn hai máy kia chỉ có bốn lựa chọn. Nhưng chú Tư cũng chỉ cần đúng bốn lựa chọn. Nó lại quen nghe câu dài và dựa vào các chữ xung quanh, nên một từ đứng trơ trọi làm nó lúng túng. Mô hình to nhất chưa chắc là mô hình hợp việc nhất.

Với tiếng Việt, hãy thử **PhoWhisper** của VinAI: họ lấy Whisper dạy thêm bằng 844 giờ tiếng Việt đủ các vùng miền. Mã nguồn và cách tải ở [kho GitHub của VinAI](https://github.com/VinAIResearch/PhoWhisper).

## Bẫy thường gặp trong production

Lấy lại đúng cái máy SVM ở trên, cho nó nghe 8 đoạn mà nó vốn nghe đúng cả. Mình cố ý chọn 8 đoạn như vậy, để thấy rõ thứ gì làm nó hỏng.

```python title="Bốn cách làm hỏng một máy nghe"
import base64
import json
import zlib

import numpy as np
from scipy.signal import resample_poly
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

with open("data/lenh-giong-noi.json") as f:
    d = json.load(f)
SR = 16_000


def mo(ten: str, kieu: str) -> np.ndarray:
    return np.frombuffer(zlib.decompress(base64.b64decode(d[ten])), kieu)


pho, song = mo("pho", "u1").reshape(-1, 24, 24), mo("song", "<i2")
song = song.reshape(-1, SR)
y, test = np.array(d["nhan"]), np.array(d["nguoi"]) % 4 == 0
moc = np.linspace(*2595 * np.log10(1 + np.array([60, 7600]) / 700), 26)
moc = 700 * (10 ** (moc / 2595) - 1)[:, None]
f = np.arange(513) * SR / 1024
LOC = np.clip(np.minimum((f - moc[:-2]) / (moc[1:-1] - moc[:-2]),
                         (moc[2:] - f) / (moc[2:] - moc[1:-1])), 0, None)


def dac_trung(x: np.ndarray) -> np.ndarray:
    """Một giây âm thanh thành 576 con số, y như lúc huấn luyện."""
    khuc = x[np.arange(0, SR - 1023, 640)[:, None] + np.arange(1024)]
    P = np.abs(np.fft.rfft(khuc / 32768 * np.hanning(1024))) ** 2
    S = np.clip((np.log(P @ LOC.T + 1e-6) + 14).round(1), 0, 25.5)
    return (S - S.mean()).ravel()


X = pho.reshape(len(pho), -1) / 10
X = X - X.mean(axis=1, keepdims=True)
may = make_pipeline(StandardScaler(), SVC(C=5)).fit(X[~test], y[~test])


def nghe(xs) -> np.ndarray:
    return may.predict([dac_trung(x) for x in xs])


rng = np.random.default_rng(0)
giam = resample_poly(song.astype(float), 1, 2, axis=1)  # ghi ở 8 kHz
canh = {
    "người nói": d["nhan_song"],
    "máy nghe": nghe(song),
    # Đọc file 8 kHz như file 16 kHz: tiếng bị tua nhanh gấp đôi
    "8 kHz, tưởng là 16": nghe(np.pad(giam, ((0, 0), (0, SR // 2)))),
    "8 kHz, đổi lại 16": nghe(resample_poly(giam, 2, 1, axis=1)),
    "ngoài chợ ồn": nghe(song + rng.normal(0, 1000, song.shape)),
    "không ai nói gì": nghe(rng.normal(0, 30, (8, SR))),
}
for ten, nhan in canh.items():
    print(f"{ten:<19}", *(f"{d['lenh'][k]:>4}" for k in nhan))
```

```output
người nói             đi   đi dừng dừng trái trái phải phải
máy nghe              đi   đi dừng dừng trái trái phải phải
8 kHz, tưởng là 16  dừng   đi dừng dừng   đi trái   đi phải
8 kHz, đổi lại 16     đi   đi dừng dừng trái phải phải phải
ngoài chợ ồn        phải   đi phải phải phải phải phải phải
không ai nói gì     phải phải phải phải phải phải phải phải
```

### Sai tốc độ lấy mẫu mà không báo lỗi

File ghi ở 8.000 Hz mà đọc như 16.000 Hz thì giọng bị tua nhanh gấp đôi, nghe như nhân vật hoạt hình. Không dòng nào báo lỗi. Trên cả 297 đoạn kiểm tra, tỉ lệ đúng rơi từ 85% xuống 33%. Vì vậy trong phần trước mình có dòng `assert w.getframerate() == ...`, bạn đừng bỏ nó.

Đổi lại đúng tốc độ thì được 59%, đỡ hơn nhưng vẫn kém xa. Phần tiếng cao đã mất từ lúc ghi, đổi kiểu gì cũng không lấy lại được. Nếu khách của bạn gọi qua tổng đài 8.000 Hz thì hãy **dạy máy bằng âm thanh 8.000 Hz** ngay từ đầu.

### Dạy trong phòng yên, đem ra chợ

Thêm tiếng ồn cỡ vừa, tỉ lệ đúng còn 46%. Thêm tiếng ồn mạnh thì còn 31%, gần như đoán bừa. Cách chữa rẻ nhất là trộn tiếng ồn vào dữ liệu lúc dạy, mỗi đoạn một mức ngẫu nhiên. Mình thử với chính SVM này: ở mức ồn vừa tăng từ 46% lên 69%, đổi lại lúc yên tĩnh chỉ giảm từ 85,2% xuống 84,5%. Tốt hơn nữa là thu tiếng ồn thật ở đúng nơi sẽ dùng.

### Không ai nói gì, máy vẫn nghe ra lệnh

Dòng cuối đáng sợ nhất. Phòng im lặng, và chiếc xe cứ rẽ phải. Máy chỉ được dạy bốn đáp án nên lúc nào cũng phải chọn một, nó không có cách nào để nói "không có gì cả". Hãy thêm một lớp thứ năm là **không phải lệnh**, dạy bằng im lặng, tiếng ti vi, tiếng người khác nói chuyện. Nhiều thiết bị còn bắt gọi tên trước, kiểu "Xe ơi, trái". Và một chiếc xe chở người thì luôn phải có nút dừng bằng tay.

### Cùng một giọng ở cả hai bên

Mười người bạn, mỗi người ghi 200 câu, chia ngẫu nhiên thì giọng ai cũng có mặt ở cả tập học lẫn tập kiểm tra. Máy học thuộc giọng từng người và điểm đẹp giả tạo, một kiểu [rò rỉ dữ liệu](/lesson/overfitting-va-danh-gia-mo-hinh) kinh điển. Bộ dữ liệu ở trên thì mỗi người chỉ góp một tới ba đoạn nên hai cách chia cho điểm gần như nhau, nhưng dữ liệu bạn tự thu thường không được như vậy.

### Câu chữ dài hơn số khung

CTC cần ít nhất một khung cho mỗi chữ, cộng một khung cho mỗi cặp chữ đôi. Một file ghi âm bị cắt cụt sẽ không có cách xếp nào, xác suất bằng 0, loss thành vô cùng, và gradient của cả lô hỏng theo. Hãy lọc các file như vậy trước, hoặc dùng `CTCLoss(zero_infinity=True)`.

### Chấm WER mà quên thống nhất cách viết

Người chép viết "25 nghìn", máy viết "hai mươi lăm nghìn". Nghe đúng hoàn toàn mà vẫn bị tính ba lỗi trên hai từ. Trước khi tính WER phải đưa cả hai bên về cùng một kiểu: chữ thường, bỏ dấu câu, số viết thành chữ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "nang-toc-do",
    "prompt": "Tổng đài lưu ghi âm ở 8.000 Hz. Bạn dùng phần mềm đổi file lên 16.000 Hz cho hợp với mô hình. Âm \"s\" có rõ hơn không?",
    "options": [
      { "text": "Có, vì mỗi giây giờ có gấp đôi số lần đo", "explanation": "Các con số mới chỉ được nội suy từ những con số cũ, không mang thêm thông tin." },
      { "text": "Có, vì mốc Nyquist đã tăng lên thành 8.000 Hz", "explanation": "File mới đủ chỗ chứa tới 8.000 Hz, nhưng phần trên 4.000 Hz trong đó trống trơn." },
      { "text": "Không, phần trên 4.000 Hz đã mất ngay từ lúc ghi", "explanation": "Đúng. Đổi tốc độ là việc phải làm để mô hình đọc được, nhưng nó không tạo lại phần đã mất.", "correct": true },
      { "text": "Không, và giọng nói còn bị tua nhanh gấp đôi", "explanation": "Đổi tốc độ đúng cách thì giọng giữ nguyên. Chỉ khi đọc nhầm tốc độ thì mới bị tua nhanh." }
    ]
  },
  {
    "id": "do-dai-khung",
    "prompt": "Bạn cần tách hai nốt đàn chỉ cách nhau 5 Hz, ghi ở 8.000 Hz. Khung phải dài ít nhất khoảng bao nhiêu?",
    "options": [
      { "text": "25 ms, như người ta vẫn dùng cho tiếng nói", "explanation": "Khung 25 ms thì các nốt mẫu cách nhau 40 Hz, hai nốt này rơi vào cùng một ô." },
      { "text": "200 ms, vì khoảng cách nốt mẫu là 1 chia cho độ dài khung", "explanation": "Đúng. $1 / 0{,}2 = 5$ Hz. Đổi lại bạn chỉ biết nốt vang lên lúc nào với sai số cỡ 200 ms.", "correct": true },
      { "text": "Khung nào cũng được, miễn là tính bằng FFT", "explanation": "FFT chỉ tính nhanh hơn. Kết quả giống hệt DFT nên không mịn hơn chút nào." },
      { "text": "Không khung nào tách được, vì phải tăng tốc độ lấy mẫu", "explanation": "Tốc độ lấy mẫu quyết định nốt cao nhất ghi được, còn độ mịn do độ dài khung quyết định." }
    ]
  },
  {
    "id": "gop-ctc",
    "prompt": "Dãy khung nào gộp lại theo luật CTC sẽ ra chữ `BOOK`?",
    "options": [
      { "text": "`BB-OOOO-K`", "explanation": "Bốn chữ O đứng liền nhau gộp thành một, nên ra `BOK`." },
      { "text": "`B-O-K-K--`", "explanation": "Chỉ có một chữ O, còn hai chữ K bị ô trống tách ra, nên thành `BOKK`." },
      { "text": "`B--OO--KK`", "explanation": "Hai chữ O liền nhau gộp làm một, nên ra `BOK`." },
      { "text": "`BBO-OO-KK`", "explanation": "Đúng. Ô trống chen giữa giữ lại hai chữ O, còn BB, OO và KK thì mỗi cặp gộp thành một chữ.", "correct": true }
    ]
  },
  {
    "id": "giong-la",
    "prompt": "Mười đồng nghiệp, mỗi người ghi 200 lệnh, chia ngẫu nhiên 80/20. Kiểm tra được 97%, giao cho khách thì còn 60%. Nghi điều gì trước?",
    "options": [
      { "text": "Mười giọng đó có mặt ở cả tập học lẫn tập kiểm tra", "explanation": "Đúng. 97% đo xem máy có nhớ mười giọng quen hay không. Hãy để riêng vài người chỉ dùng để kiểm tra.", "correct": true },
      { "text": "Mô hình quá nhỏ nên không chứa nổi giọng của khách", "explanation": "Mô hình lớn hơn càng dễ học thuộc mười giọng quen, nên chưa phải là chỗ cần sửa." },
      { "text": "Khách hàng phát âm chưa chuẩn nên cần hướng dẫn thêm", "explanation": "Đổ lỗi cho người dùng thì dễ, nhưng sản phẩm phải nghe được giọng của họ." },
      { "text": "Tốc độ lấy mẫu 16.000 Hz là quá thấp cho tiếng nói", "explanation": "16.000 Hz là mức quen dùng cho tiếng nói, và lúc kiểm tra cũng dùng đúng mức đó." }
    ]
  }
]
```

### Bài tập

Viết hàm `nghe_ra(f, fs)` trả về tần số thật sự nằm trong file, khi một tiếng rung `f` Hz được đo `fs` lần mỗi giây mà không lọc trước. Sau đó tự kiểm tra: tạo sóng ở vài tần số, tính phổ, và xem vạch mạnh nhất có đúng như hàm của bạn nói không. Gợi ý: máy quay không phân biệt được bánh xe quay 1,1 vòng với bánh xe quay 0,1 vòng giữa hai lần chụp.

````solution title="Lời giải"
```python
import numpy as np


def nghe_ra(f: float, fs: float) -> float:
    # Bỏ đi số vòng trọn vẹn giữa hai lần đo, còn lại phần lẻ gần nhất
    return abs(f - round(f / fs) * fs)


fs = 8000
t = np.arange(fs) / fs  # đúng một giây, nên vạch thứ k chính là k Hz
for f in (3000, 4500, 5000, 7900, 12100):
    pho = np.abs(np.fft.rfft(np.sin(2 * np.pi * f * t)))
    print(f"{f:>5} Hz: hàm trả về {nghe_ra(f, fs):>4}, "
          f"vạch mạnh nhất ở {pho.argmax()} Hz")
```

```output
 3000 Hz: hàm trả về 3000, vạch mạnh nhất ở 3000 Hz
 4500 Hz: hàm trả về 3500, vạch mạnh nhất ở 3500 Hz
 5000 Hz: hàm trả về 3000, vạch mạnh nhất ở 3000 Hz
 7900 Hz: hàm trả về  100, vạch mạnh nhất ở 100 Hz
12100 Hz: hàm trả về 3900, vạch mạnh nhất ở 3900 Hz
```

Tiếng 3.000 Hz nằm dưới mốc 4.000 nên giữ nguyên. Tiếng 4.500 Hz bị "gấp" xuống 3.500, tiếng 7.900 Hz tụt hẳn còn 100 Hz, từ tiếng rít thành tiếng ù. Trong file, chúng không khác gì tiếng 3.500 Hz và 100 Hz thật, vì vậy phải lọc **trước** khi đo.
````

Luyện thêm có chấm tự động: [tìm nốt nhạc trong sóng âm](/practice/not-nhac-nao), [gộp ký hiệu theo luật CTC](/practice/gop-ctc) và [tỉ lệ lỗi từ](/practice/ti-le-loi-tu). Tiếp theo là dự án cuối của module: [trợ lý hỏi đáp tài liệu](/lesson/du-an-tro-ly-tai-lieu).
