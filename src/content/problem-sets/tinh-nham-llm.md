---
title: Tính nhẩm về LLM
description: Tham số attention, bộ nhớ KV cache, mixture of experts, speculative decoding, DPO và cách chấm điểm mô hình.
lesson: llm-hien-dai
---

## Attention gom nhóm có bao nhiêu tham số? {#tham-so-gqa co-ban}

Một lớp có $d = 2560$, 32 đầu query, 8 đầu key và value, mỗi đầu 128 chiều, không có bias. Đếm tham số của bốn ma trận $\mathbf{W}_Q$, $\mathbf{W}_K$, $\mathbf{W}_V$, $\mathbf{W}_O$ cộng lại. Nếu key và value cũng có 32 đầu thì bao nhiêu?

```answer
Gom nhóm = 26214400
Đủ 32 đầu = 41943040
```

```hint
$\mathbf{W}_Q$ đi từ 2560 chiều sang $32 \cdot 128 = 4096$ chiều. $\mathbf{W}_K$ chỉ sang $8 \cdot 128$ chiều.
```

````solution
$\mathbf{W}_Q$ và $\mathbf{W}_O$: mỗi cái $2560 \cdot 4096 = 10\,485\,760$. $\mathbf{W}_K$ và $\mathbf{W}_V$: mỗi cái $2560 \cdot 1024 = 2\,621\,440$. Tổng $26\,214\,400$.

Đủ 32 đầu: $4 \cdot 10\,485\,760 = 41\,943\,040$. Tiết kiệm được 37% tham số, nhưng cái lợi lớn hơn nằm ở câu sau.
````

## Một cuộc trò chuyện chiếm bao nhiêu bộ nhớ? {#kv-cache van-dung}

Mô hình trên có 36 lớp, số 16-bit (2 byte). Mỗi token phải nhớ key và value ở mọi lớp. Bao nhiêu byte mỗi token? Cuộc trò chuyện dài 32.768 token thì bao nhiêu GiB ($2^{30}$ byte)?

```answer
Byte mỗi token = 147456
Cả cuộc trò chuyện (GiB) = 4.5
```

````solution
$2 \cdot 36 \cdot 8 \cdot 128 \cdot 2 = 147\,456$ byte. Nhân $32\,768$ được $4{,}5$ GiB.

Không gom nhóm (32 đầu key/value) thì thành 18 GiB cho **một** người dùng. GPU 24 GB chứa mô hình 8 GB thì phục vụ được ba cuộc dài như vậy cùng lúc, thay vì không được cuộc nào.
````

## Chuyên gia nào cũng có mặt, nhưng chỉ hai người làm {#moe co-ban}

Mô hình có 5 tỉ tham số dùng chung và 8 "chuyên gia", mỗi chuyên gia 1,2 tỉ tham số. Mỗi token đi qua 2 chuyên gia. Tổng bao nhiêu tỉ tham số? Mỗi token dùng tới bao nhiêu tỉ?

```answer
Tổng = 14.6
Mỗi token = 7.4
```

````solution
$5 + 8 \cdot 1{,}2 = 14{,}6$ và $5 + 2 \cdot 1{,}2 = 7{,}4$.

Bộ nhớ phải đủ cho 14,6 tỉ, nhưng thời gian tính chỉ bằng mô hình 7,4 tỉ. Thấy tên mô hình ghi "235B-A22B" thì hiểu là tổng 235 tỉ, mỗi token dùng 22 tỉ.
````

## Đoán trước rồi duyệt {#speculative van-dung}

Speculative decoding: mô hình nhỏ viết nháp $k = 4$ token, mô hình lớn duyệt cả bốn trong một lượt chạy. Mỗi token nháp được giữ với xác suất $\alpha = 0{,}8$, và sai ở đâu thì mô hình lớn sửa luôn token đó. Trung bình mỗi lượt của mô hình lớn cho ra bao nhiêu token? Công thức là $\dfrac{1 - \alpha^{k+1}}{1 - \alpha}$.

```answer
Số token = 3.36 ~ 0.01
```

```hint
Token đầu luôn có. Token thứ hai có khi token nháp đầu đúng, xác suất $\alpha$. Cứ thế: $1 + \alpha + \alpha^2 + \alpha^3 + \alpha^4$.
```

````solution
$\dfrac{1 - 0{,}8^5}{0{,}2} = \dfrac{0{,}67232}{0{,}2} \approx 3{,}36$.

Nếu viết 4 token nháp mất bằng nửa lượt chạy của mô hình lớn thì tốc độ tăng $\frac{3{,}36}{1{,}5} \approx 2{,}2$ lần. Mô hình nháp quá kém ($\alpha$ nhỏ) thì công viết nháp thành công cốc.
````

## Phân vân giữa mấy từ? {#perplexity co-ban}

Trên một đoạn văn, log xác suất trung bình của mỗi token đúng là $-2{,}3026$. Perplexity là bao nhiêu? Nếu mô hình luôn đoán đều trên từ vựng 50.000 token thì perplexity là bao nhiêu?

```answer
Của mô hình = 10 ~ 0.01
Đoán đều = 50000
```

````solution
$e^{2{,}3026} \approx 10$: mô hình phân vân như thể đang chọn đều giữa 10 từ. Đoán đều thì đúng bằng kích thước từ vựng.

Hai mô hình dùng hai tokenizer khác nhau thì không so perplexity được, vì "một token" của mỗi bên dài ngắn khác nhau.
````

## Temperature {#softmax-nhiet-do van-dung}

Ba từ có logit $(4, 2, 0)$. Tính xác suất của từ đầu ở temperature 1 và temperature 2.

```answer
Temperature 1 = 0.867 ~ 0.002
Temperature 2 = 0.665 ~ 0.002
```

````solution
Temperature 1: $\dfrac{1}{1 + e^{-2} + e^{-4}} = \dfrac{1}{1{,}1537} \approx 0{,}867$.

Temperature 2 chia logit cho 2, thành $(2, 1, 0)$: $\dfrac{1}{1 + e^{-1} + e^{-2}} = \dfrac{1}{1{,}5032} \approx 0{,}665$.

Từ đứng đầu vẫn đứng đầu, chỉ là các từ khác có thêm cơ hội.
````

## Một cặp câu trả lời dạy được gì? {#dpo nang-cao}

DPO dùng loss $-\log \sigma(\beta \Delta)$, với $\Delta$ là mức mô hình mới nghiêng về câu được thích *hơn* mô hình gốc bao nhiêu (tính bằng log xác suất). Tính loss khi chưa học gì ($\Delta = 0$) và khi $\Delta = 5$, với $\beta = 0{,}1$.

```answer
Chưa học = 0.693 ~ 0.002
$\Delta = 5$ = 0.474 ~ 0.002
```

````solution
$-\log 0{,}5 \approx 0{,}693$. Và $-\log \sigma(0{,}5) = \log(1 + e^{-0{,}5}) \approx 0{,}474$.

Loss khởi đầu luôn là 0,693, thấy khác thì có lỗi (chẳng hạn mô hình gốc và mô hình mới không giống nhau lúc bắt đầu). $\beta$ nhỏ thì phải đi xa hơn mới giảm được loss, tức là cho phép mô hình lệch khỏi bản gốc nhiều hơn.
````

## Bảng xếp hạng {#elo van-dung}

Mô hình A có Elo 1000, B có 1200. Theo Elo, A thắng với xác suất $\dfrac{1}{1 + 10^{(R_B - R_A)/400}}$, trong đó $R_A$ và $R_B$ là điểm của hai bên. Xác suất đó là bao nhiêu? A bất ngờ thắng một ván, với $K = 32$ thì điểm mới của A là bao nhiêu?

```answer
Xác suất = 0.240 ~ 0.002
Điểm mới = 1024.3 ~ 0.1
```

````solution
$\dfrac{1}{1 + 10^{0{,}5}} = \dfrac{1}{4{,}162} \approx 0{,}240$.

$1000 + 32 \cdot (1 - 0{,}240) \approx 1024{,}3$. Thắng kẻ mạnh hơn được cộng nhiều. Nếu thắng người ngang cơ thì chỉ được 16.
````

## Giám khảo cũng sai {#sua-giam-khao nang-cao}

Dùng một LLM làm giám khảo chấm "đạt" hay "không đạt". Trên phần có người chấm lại, giám khảo nhận ra 90% câu đạt thật, và nhận ra 80% câu không đạt thật. Trên toàn bộ dữ liệu, giám khảo nói 70% là đạt. Tỉ lệ đạt thật là bao nhiêu?

```answer
Tỉ lệ đạt thật = 0.714 ~ 0.002
```

```hint
Gọi tỉ lệ thật là $p$. Giám khảo nói "đạt" với xác suất $0{,}9p + 0{,}2(1 - p)$.
```

````solution
$0{,}9p + 0{,}2 - 0{,}2p = 0{,}7 \Rightarrow p = \frac{0{,}5}{0{,}7} \approx 0{,}714$.

Lần này may mắn: hai kiểu sai gần như bù nhau. Nếu giám khảo nói 85% đạt thì tỉ lệ thật là $\frac{0{,}65}{0{,}7} \approx 93\%$, lệch hẳn 8 điểm.
````

## Dịch ngắn thì bị phạt {#bleu co-ban}

BLEU phạt bản dịch ngắn hơn bản mẫu bằng hệ số $e^{1 - r/c}$ khi $c < r$, với $c$ là số từ của bản dịch, $r$ của bản mẫu. Tính hệ số khi $c = 18$, $r = 20$, và khi $c = 25$.

```answer
$c = 18$ = 0.895 ~ 0.002
$c = 25$ = 1
```

````solution
$e^{1 - 20/18} = e^{-0{,}111} \approx 0{,}895$. Bản dịch dài hơn mẫu thì không bị phạt ở hệ số này (hệ số bằng 1), vì từ thừa đã làm giảm phần precision rồi.

Không có hệ số này thì dịch cả câu thành đúng một chữ chắc chắn đúng cũng được điểm tuyệt đối.
````
