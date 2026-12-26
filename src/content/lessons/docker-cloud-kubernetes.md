## Trực giác

Dịch vụ gợi ý giá của bạn chạy ngon trên máy tính xách tay. Bạn chép nó lên máy chủ của công ty, và ba chuyện xảy ra trong cùng một tuần:

- **Thứ Hai:** máy chủ có Python bản khác, thiếu một thư viện hệ thống, cổng 8000 đã có người dùng. Câu nói kinh điển vang lên: "Trên máy em chạy bình thường mà!"
- **Thứ Tư, 2 giờ sáng:** tiến trình hết bộ nhớ và chết. Không ai bật lại. Khách nhìn thấy trang trắng tới 8 giờ.
- **Thứ Bảy:** một người nổi tiếng nhắc tới cửa hàng. Khách tăng gấp bốn trong mười phút, máy chủ quỳ xuống.

Ba chuyện, ba công cụ. Hãy hình dung một bến cảng.

**Docker** là thùng hàng tiêu chuẩn. Bên trong là gì cũng được, bên ngoài mọi thùng giống hệt nhau, nên cẩu nào cũng nhấc được, tàu nào cũng chở được. **Kubernetes** là người điều phối bến. Bạn đưa một tờ giấy ghi "lúc nào cũng phải có ba thùng loại này đang mở cửa", rồi người đó tự lo: thùng nào hỏng thì thay, khách đông thì thêm. **Đám mây** (cloud) là bến cảng cho thuê theo giờ, thay vì tự xây.

Bài [Serving](/lesson/serving-va-toi-uu-inference) và [dự án tổng kết](/lesson/du-an-tong-ket) đã cho bạn một file `Dockerfile` để chép theo. Bài này mở nắp thùng ra xem bên trong, rồi đi tiếp tới chỗ chạy nhiều thùng trên nhiều máy. Mọi kết quả trong bài đều lấy từ một cụm Kubernetes thật, nhỏ xíu, chạy ngay trên một máy bốn lõi.

```video
{
  "title": "Tất tần tật về Docker trong 10 phút",
  "source": "Việt Nguyễn AI",
  "youtubeId": "xfBbLg6-4xY",
  "searchQuery": "Việt Nguyễn AI Tất tần tật về Docker trong 10 phút",
  "length": "14:24",
  "lang": "vi",
  "note": "Docker cho người làm AI: image, container, Dockerfile."
}
```

## Nền tảng toán học

### Thùng chứa khác máy ảo ở đâu?

| | Máy ảo (virtual machine) | Thùng chứa (container) |
|---|---|---|
| Bên trong có | cả một hệ điều hành riêng | chỉ chương trình và thư viện của nó |
| Dùng chung với máy chủ | phần cứng | nhân hệ điều hành (kernel) |
| Bật lên mất | hàng chục giây | chưa tới một giây |
| Nặng cỡ | vài GB | vài chục tới vài trăm MB |

Container không phải là một cái máy nhỏ. Nó chỉ là **một tiến trình bình thường bị che mắt**: nhìn thấy hệ thống file riêng, mạng riêng, và bị giới hạn bộ nhớ riêng. Linux làm hai việc che và giới hạn đó bằng *namespaces* và *cgroups*.

Hai từ hay bị lẫn: **image** là bản đóng gói nằm im trên đĩa, **container** là image đang chạy. Giống file `.py` và chương trình đang chạy, một image bật lên được nhiều container.

### Image là một chồng lớp

Mỗi dòng trong `Dockerfile` tạo ra một **lớp** (layer). Lớp nào chưa đổi thì lấy lại từ kho, khỏi làm lại. Nhưng lớp trên nằm đè lên lớp dưới, nên một lớp đổi là **mọi lớp phía sau** phải làm lại. Nếu lớp đầu tiên bị đổi là lớp $k$ thì thời gian xây lại là:

$$
T = \sum_{i = k}^{L} t_i
\tag{1}
$$

- $L$: số lớp. $t_i$: thời gian làm lớp $i$. $k$: vị trí của lớp thay đổi sớm nhất.

Từ đây ra quy tắc duy nhất cần nhớ: **thứ ít đổi đặt trước, thứ hay đổi đặt sau**. Cài thư viện mất 30 giây mà cả tháng mới đổi một lần, code thì sửa mỗi năm phút.

### Bao nhiêu bản sao thì sống sót?

Một bản sao chạy được $a$ phần thời gian. Chạy $n$ bản sao độc lập, dịch vụ chỉ chết khi *tất cả* cùng chết:

$$
A_n = 1 - (1 - a)^n
\tag{2}
$$

- $a$: tỉ lệ thời gian một bản sao còn sống, từ 0 tới 1. $A_n$: tỉ lệ thời gian có ít nhất một bản sống.

Với $a = 99\%$, một bản sao chết hơn 7 giờ mỗi tháng. Hai bản: $A_2 = 99{,}99\%$, còn 4 phút. Ba bản: chưa tới 3 giây. Con số đẹp này dựa trên chữ **độc lập**. Ba bản sao nằm trên cùng một máy thì rút phích một cái là chết cả ba.

### Khách đông thì thêm bao nhiêu?

Kubernetes có bộ tự co giãn tên là HorizontalPodAutoscaler (HPA). Quy tắc của nó gọn tới bất ngờ. Bạn chọn mức bận mong muốn, ví dụ 70% CPU, và cứ 15 giây nó tính:

$$
n' = \left\lceil n \times \frac{u}{u^{*}} \right\rceil
\tag{3}
$$

- $n$: số bản sao đang chạy. $n'$: số bản sao cần có. $u$: mức bận đo được, trung bình các bản sao. $u^{*}$: mức bận mong muốn. $\lceil \cdot \rceil$: làm tròn lên.

Bốn bản đang bận 105% với mục tiêu 70% thì cần $\lceil 4 \times 1{,}5 \rceil = 6$ bản. Để khỏi giật cục, nó bỏ qua khi tỉ số lệch chưa tới 10%, và khi giảm thì chờ năm phút xem khách có quay lại không ([tài liệu của Kubernetes](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)).

### Xếp thùng lên tàu

Mỗi bản sao phải khai hai con số cho từng loại tài nguyên. **Requests** là phần giữ chỗ: Kubernetes chỉ xếp một nhóm bản sao $S$ lên cùng một máy khi

$$
\sum_{i \in S} r_i \le C
\tag{4}
$$

- $r_i$: requests của bản sao $i$ (CPU hoặc bộ nhớ). $C$: sức chứa của máy.

**Limits** là trần. Chạm trần CPU thì bị chạy chậm lại, còn chạm trần **bộ nhớ thì bị giết ngay**, vì bộ nhớ không thể "dùng chậm lại". Khai requests quá cao thì máy ngồi chơi mà vẫn hết chỗ, quá thấp thì các bản sao chen lấn nhau.

### Thuê theo giờ hay trả theo lượt?

Có hai kiểu tính tiền chính. Thuê máy: trả theo giờ, có khách hay không cũng vậy. Trả theo lượt (serverless, ví dụ AWS Lambda, Google Cloud Run): không khách thì không mất tiền. Với $N$ lượt mỗi tháng:

$$
\begin{aligned}
C_1 &= n \cdot p \cdot 730 \\[0.4em]
C_2 &= N \,( c_0 + g \cdot d \cdot q )
\end{aligned}
\tag{5}
$$

- $C_1$: tiền thuê máy mỗi tháng. $n$: số máy, phải đủ cho **lúc đông nhất**. $p$: giá một giờ. 730: số giờ trong một tháng.
- $C_2$: tiền trả theo lượt. $c_0$: tiền mỗi lượt. $g$: bộ nhớ, tính bằng GB. $d$: số giây mỗi lượt. $q$: tiền cho mỗi GB trong một giây.

Tháng 12/2026, ở vùng Bắc Virginia, AWS bán một máy `t3.medium` hai lõi, 4 GB với giá khoảng \$0,042 một giờ ([bảng giá](https://aws.amazon.com/ec2/instance-types/t3/)), còn Lambda lấy \$0,20 cho một triệu lượt cộng \$0,0000166667 cho mỗi GB trong một giây ([bảng giá](https://aws.amazon.com/lambda/pricing/)). Giá thay đổi theo vùng và theo năm, hãy xem lại trước khi quyết định.

## Trực quan hóa và video

![Ba hình cạnh nhau. Hai hình đầu đếm số lượt khách mỗi giây trong lúc đổi bản 1 thành bản 2 trên cụm thật. Hình trái, không có readinessProbe: bản 1 tắt hết rồi có một khoảng dài toàn lượt lỗi trước khi bản 2 phục vụ được. Hình giữa, có readinessProbe và ba giây chào khách: bản 1 nhường dần cho bản 2, không có lượt lỗi nào. Hình phải: lượng khách tăng vọt lên hơn 500 lượt mỗi giây, sức phục vụ của ba bản cố định nằm bẹp phía dưới, còn đường tự co giãn leo theo và luôn ở trên.](/images/docker-cloud-kubernetes.svg)

Hai hình đầu là cùng một lần "lên bản mới", cùng một chương trình, chỉ khác nhau vài dòng cấu hình. Code đo nằm ở phần dưới.

**Tự thử:**

1. Dịch vụ của bạn có ba bản sao, mỗi bản khai `requests` 1,5 GB bộ nhớ. Mỗi máy còn trống 4 GB. Cần mấy máy? Nếu muốn sống sót khi một máy chết và vẫn còn ít nhất hai bản sao thì sao?
2. HPA đang có 10 bản, mức bận 30%, mục tiêu 70%. Nó muốn về mấy bản? Bao lâu sau thì về?

````solution title="Đáp án phần Tự thử"
1. Mỗi máy chứa được hai bản ($2 \times 1{,}5 = 3 \le 4$), nên hai máy là đủ chỗ. Nhưng khi đó có một máy giữ hai bản, máy ấy chết thì chỉ còn một. Muốn luôn còn hai thì phải rải ba bản trên ba máy.
2. $\lceil 10 \times 30/70 \rceil = \lceil 4{,}3 \rceil = 5$ bản. Vì là giảm nên nó đợi: chỉ khi suốt năm phút không lúc nào cần nhiều hơn 5 thì mới bỏ bớt.
````

```video
{
  "title": "Docker in 100 Seconds",
  "source": "Fireship",
  "youtubeId": "Gjnup-PuquQ",
  "searchQuery": "Fireship Docker in 100 Seconds",
  "length": "2:07",
  "lang": "en",
  "note": "Docker trong hai phút, đủ để nhớ các từ khóa."
}
```

```video
{
  "title": "Tự học Docker siêu tốc trong 10 phút (Có code mẫu và ví dụ) - Code Dạo Dễ Òm",
  "source": "Phạm Huy Hoàng",
  "youtubeId": "1k8pox8mkxc",
  "searchQuery": "Phạm Huy Hoàng Tự học Docker siêu tốc trong 10 phút Có code mẫu và ví dụ - Code Dạo Dễ Òm",
  "length": "9:52",
  "lang": "vi",
  "note": "Docker giải quyết chuyện gì cho lập trình viên, kể bằng tiếng Việt."
}
```

```video
{
  "title": "Kubernetes Explained in 6 Minutes | k8s Architecture",
  "source": "ByteByteGo",
  "youtubeId": "TlHvYWVUZyc",
  "searchQuery": "ByteByteGo Kubernetes Explained in 6 Minutes k8s Architecture",
  "length": "6:28",
  "lang": "en",
  "note": "Kubernetes bằng hình: bộ não, các máy, và pod."
}
```

```video
{
  "title": "Cloud Computing - Điện toán đám mây là gì? | Hiểu rõ trong 5 phút | TING3S",
  "source": "TING 3S",
  "youtubeId": "5JLBwLilDVE",
  "searchQuery": "TING 3S Cloud Computing - Điện toán đám mây là gì Hiểu rõ trong 5 phút TING3S",
  "length": "5:06",
  "lang": "vi",
  "note": "Điện toán đám mây là gì, có những kiểu thuê nào."
}
```

## Code thực hành

### Đổi thứ tự vài dòng mà nhanh gấp bốn mươi lần

Docker nhận ra một lớp "đã có rồi" bằng cách băm: mã của mỗi lớp được tính từ mã lớp trước, câu lệnh, và nội dung file chép vào. Ta tự viết lại bằng hai mươi dòng:

```python title="Kho lớp của Docker, bản tí hon"
import hashlib

FILE = {"requirements.txt": "fastapi scikit-learn", "app.py": "bản đầu"}
GIAY = {"FROM": 0.0, "COPY": 0.3, "RUN pip": 30.0, "RUN useradd": 0.2}
XAU = ["FROM python", "COPY requirements.txt app.py", "RUN pip install"]
TOT = ["FROM python", "COPY requirements.txt", "RUN pip install",
       "COPY app.py", "RUN useradd app"]


def xay(cac_lenh: list[str], file: dict[str, str], kho: set[str]) -> float:
    """Trả về số giây phải làm. Lớp nào có sẵn trong kho thì dùng lại."""
    truoc, tong = "", 0.0
    for lenh in cac_lenh:
        chep = [file[t] for t in lenh.split() if t in file]
        ma = hashlib.sha256(repr((truoc, lenh, chep)).encode())
        truoc = ma.hexdigest()[:8]
        co_san = truoc in kho
        if not co_san:
            kho.add(truoc)
            tong += next(g for k, g in GIAY.items() if lenh.startswith(k))
        print(f"    {truoc}  {'có sẵn ' if co_san else 'làm lại'}  {lenh}")
    return tong


for ten, lenh in (("Chép hết rồi mới cài", XAU),
                  ("Cài trước, chép code sau", TOT)):
    kho: set[str] = set()
    print(ten)
    lan_1 = xay(lenh, FILE, kho)
    print("  sửa một dòng trong app.py rồi xây lại:")
    lan_2 = xay(lenh, FILE | {"app.py": "bản đã sửa"}, kho)
    print(f"  lần đầu {lan_1:.1f} giây, lần sau {lan_2:.1f} giây")
```

```output
Chép hết rồi mới cài
    cec441a1  làm lại  FROM python
    d3c623f0  làm lại  COPY requirements.txt app.py
    317b918e  làm lại  RUN pip install
  sửa một dòng trong app.py rồi xây lại:
    cec441a1  có sẵn   FROM python
    dde8afdc  làm lại  COPY requirements.txt app.py
    7da5a6cb  làm lại  RUN pip install
  lần đầu 30.3 giây, lần sau 30.3 giây
Cài trước, chép code sau
    cec441a1  làm lại  FROM python
    0ad5715a  làm lại  COPY requirements.txt
    a93a55f1  làm lại  RUN pip install
    2558cb53  làm lại  COPY app.py
    b089ff7d  làm lại  RUN useradd app
  sửa một dòng trong app.py rồi xây lại:
    cec441a1  có sẵn   FROM python
    0ad5715a  có sẵn   COPY requirements.txt
    a93a55f1  có sẵn   RUN pip install
    c5b56dae  làm lại  COPY app.py
    12048f5e  làm lại  RUN useradd app
  lần đầu 30.8 giây, lần sau 0.5 giây
```

Mình đã thử với Docker thật và một dịch vụ FastAPI kèm scikit-learn. Lần đầu cả hai cách đều mất 31 giây. Sửa một dòng code rồi xây lại: cách chép hết trước mất **31,4 giây**, cách tách `requirements.txt` ra trước mất **0,8 giây**. Đây là file của cách thứ hai:

```docker title="Dockerfile"
FROM python:3.13-slim
WORKDIR /app

# Ít đổi thì đặt trước: thư viện
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Hay đổi thì đặt sau: code
COPY app.py .
RUN useradd --system app
USER app
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash title="Xây, chạy, xem bên trong"
docker build -t goi-y:1 .                 # -t đặt tên và số hiệu bản
docker run --rm -p 8000:8000 goi-y:1      # cổng máy thật : cổng trong thùng
docker ps                                 # những container đang chạy
docker logs -f <mã container>             # xem nhật ký, bấm Ctrl+C để thoát
docker exec -it <mã container> bash       # chui vào trong xem thử
docker history goi-y:1                    # từng lớp nặng bao nhiêu
```

### Người điều phối không nhớ gì cả

Trái tim của Kubernetes là một vòng lặp: đọc tờ giấy "mong muốn", nhìn thực tế, làm **một việc** cho hai bên gần nhau hơn, rồi lặp lại mãi mãi. Tên của nó là **vòng lặp đối chiếu** (reconcile loop). Một bản sao đang chạy gọi là **pod**.

```python title="Một hàm lo cả ba việc: sửa hỏng, lên bản mới, thêm bớt"
def doi_chieu(so: int, ban: str, dang_co: list[str]) -> str | None:
    """So tờ giấy với thực tế, trả về MỘT việc cần làm. Không nhớ gì cả."""
    moi = [p for p in dang_co if p == ban]
    cu = [p for p in dang_co if p != ban]
    if len(moi) < so and len(dang_co) <= so:  # thiếu, và chưa dư pod nào
        return "tạo " + ban
    if len(dang_co) > so or cu:
        return "bỏ " + (cu or moi)[0]
    return None


def chay(viec: str, so: int, ban: str, pod: list[str]) -> None:
    lam = []
    while (lenh := doi_chieu(so, ban, pod)) is not None:
        lam.append(lenh)
        kieu, ten = lenh.split()
        pod.append(ten) if kieu == "tạo" else pod.remove(ten)
    print(f"{viec}\n   {', '.join(lam) or 'không làm gì'}")
    print(f"   còn: {' '.join(pod)}")


pod: list[str] = []
chay("Tờ giấy ghi: 3 bản sao của v1", 3, "v1", pod)
chay("Kiểm tra lại, mọi thứ đã khớp", 3, "v1", pod)
pod.remove("v1")
chay("2 giờ sáng, một pod chết", 3, "v1", pod)
chay("Sửa tờ giấy: v1 thành v2", 3, "v2", pod)
chay("Sửa tờ giấy: 3 thành 5", 5, "v2", pod)
chay("Hết giờ cao điểm: 5 thành 2", 2, "v2", pod)
```

```output
Tờ giấy ghi: 3 bản sao của v1
   tạo v1, tạo v1, tạo v1
   còn: v1 v1 v1
Kiểm tra lại, mọi thứ đã khớp
   không làm gì
   còn: v1 v1 v1
2 giờ sáng, một pod chết
   tạo v1
   còn: v1 v1 v1
Sửa tờ giấy: v1 thành v2
   tạo v2, bỏ v1, tạo v2, bỏ v1, tạo v2, bỏ v1
   còn: v2 v2 v2
Sửa tờ giấy: 3 thành 5
   tạo v2, tạo v2
   còn: v2 v2 v2 v2 v2
Hết giờ cao điểm: 5 thành 2
   bỏ v2, bỏ v2, bỏ v2
   còn: v2 v2
```

Không có dòng nào viết riêng cho "khi pod chết thì..." hay "khi lên bản mới thì...". Chỉ có so sánh rồi sửa. Nhờ vậy bộ điều phối có chết giữa chừng, bật lại cũng làm tiếp được: mọi thứ nó cần đều nằm trên tờ giấy và trong thực tế. Để ý lúc đổi v1 sang v2: tạo một cái mới rồi mới bỏ một cái cũ, nên lúc nào cũng đủ ba. Đó là **rolling update**.

Tờ giấy thật viết bằng YAML:

```yaml title="dich-vu.yaml"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: goi-y
spec:
  replicas: 3                # lúc nào cũng phải có ba bản sao
  selector:
    matchLabels: {app: goi-y}
  template:
    metadata:
      labels: {app: goi-y}
    spec:
      containers:
        - name: api
          image: goi-y:1
          env:
            - {name: BAN, value: "1"}
          ports:
            - containerPort: 8000
          resources:
            requests: {cpu: 100m, memory: 128Mi}   # giữ chỗ
            limits: {memory: 256Mi}                # quá mức này thì bị tắt
          readinessProbe:                          # nhận khách được chưa?
            httpGet: {path: /san-sang, port: 8000}
            periodSeconds: 1
          livenessProbe:                           # còn sống không?
            httpGet: {path: /song, port: 8000}
            periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: goi-y
spec:
  type: NodePort
  selector: {app: goi-y}     # gửi khách tới mọi pod mang nhãn này
  ports:
    - {port: 80, targetPort: 8000, nodePort: 30080}
```

**Deployment** giữ cho đủ số pod. **Service** là một địa chỉ cố định đứng trước, chia khách cho các pod, vì pod sinh ra rồi mất đi liên tục và mỗi lần lại có địa chỉ khác.

Muốn có một cụm để nghịch, cài [kind](https://kind.sigs.k8s.io/): nó dựng cả một cụm Kubernetes bên trong một container. Đây là vài lệnh mình chạy trên cụm đó, kèm kết quả thật:

```bash title="Phá thử một chút"
kubectl apply -f dich-vu.yaml
kubectl get pods
# NAME                     READY   STATUS    RESTARTS   AGE
# goi-y-5fff6b7477-6r6tx   1/1     Running   0          35s
# goi-y-5fff6b7477-8vk24   1/1     Running   0          27s
# goi-y-5fff6b7477-qv6lh   1/1     Running   0          43s

kubectl delete pod goi-y-5fff6b7477-6r6tx
# giây thứ 1: pod mới đã ở trạng thái ContainerCreating
# giây thứ 8: lại đủ 3 pod nhận khách, trong đó 6 giây là nạp mô hình

kubectl set image deploy/goi-y api=goi-y:99      # gõ nhầm số hiệu bản
kubectl get pods
# goi-y-5fff6b7477-8vk24   1/1     Running            0          2m26s
# goi-y-5fff6b7477-qv6lh   1/1     Running            0          2m42s
# goi-y-5fff6b7477-rcg8g   1/1     Running            0          119s
# goi-y-7d54fc95dd-tj7v2   0/1     ImagePullBackOff   0          14s

kubectl rollout undo deploy/goi-y                # quay về bản trước
```

Đoạn gõ nhầm rất đáng xem. Pod mới không tải được image nên không bao giờ "sẵn sàng", và Kubernetes **không bỏ pod cũ nào**. Khách không hề biết có chuyện. Bạn thong thả gõ `undo`.

### Đo xem khách có thấy lỗi không

Lên bản mới giữa ban ngày có an toàn không? Ta cho mười "khách" gọi liên tục trong lúc đổi bản, với ba kiểu cấu hình. Chương trình mẫu giả vờ mất 6 giây để nạp mô hình, giống một dịch vụ ML thật.

```python no-run title="Ba kiểu lên bản mới trên cụm thật"
import http.client
import json
import subprocess
import threading
import time
from collections import Counter

MAY, CONG = "172.18.0.2", 30080  # cụm kind chạy ngay trên máy mình


def k(*chu: str) -> None:
    subprocess.run(["kubectl", *chu], check=True, capture_output=True)


def goi() -> str:
    """Một lượt khách: trả về số hiệu bản đã phục vụ, hoặc lỗi."""
    try:
        noi = http.client.HTTPConnection(MAY, CONG, timeout=2)
        noi.request("GET", "/gia?dien_tich=25")
        tra = noi.getresponse()
        than = json.loads(tra.read())
        return "bản " + than["ban"] if tra.status == 200 else "lỗi"
    except OSError:  # từ chối kết nối, hết giờ, đứt giữa chừng
        return "lỗi"


def len_ban_moi(sua: list[dict]) -> Counter:
    """Đổi bản 1 thành bản 2 trong lúc khách vẫn gọi liên tục."""
    k("delete", "deploy", "goi-y", "--ignore-not-found", "--wait")
    k("apply", "-f", "dich-vu.yaml")
    if sua:
        k("patch", "deploy", "goi-y", "--type=json", "-p", json.dumps(sua))
    k("rollout", "status", "deploy/goi-y")
    time.sleep(8)  # đợi mọi bản sao nạp xong mô hình
    dem, dung = Counter(), threading.Event()

    def khach() -> None:
        while not dung.is_set():
            dem[goi()] += 1
            time.sleep(0.1)

    doan = [threading.Thread(target=khach) for _ in range(10)]
    [x.start() for x in doan]
    time.sleep(3)
    k("set", "env", "deploy/goi-y", "BAN=2")  # bắt đầu lên bản mới
    k("rollout", "status", "deploy/goi-y")
    time.sleep(8)
    dung.set()
    [x.join() for x in doan]
    return dem


CHO = "/spec/template/spec/containers/0/"
KIEU = {
    "không hỏi 'sẵn sàng chưa'": [
        {"op": "remove", "path": CHO + "readinessProbe"}],
    "có readinessProbe": [],
    "có thêm 3 giây chào khách": [
        {"op": "add", "path": CHO + "lifecycle",
         "value": {"preStop": {"sleep": {"seconds": 3}}}}],
}
for ten, sua in KIEU.items():
    dem = len_ban_moi(sua)
    print(f"{ten:27s} lỗi {dem['lỗi'] / dem.total():5.1%} "
          f"của {dem.total():,} lượt")
```

```output
không hỏi 'sẵn sàng chưa'   lỗi 50.2% của 1,240 lượt
có readinessProbe           lỗi  2.6% của 3,140 lượt
có thêm 3 giây chào khách   lỗi  0.0% của 3,140 lượt
```

Ba kiểu, ba số phận:

- **Không hỏi gì.** Kubernetes thấy tiến trình vừa bật là coi như xong, bỏ luôn pod cũ, rồi gửi khách vào ba pod mới đang nạp mô hình. Sáu, bảy giây liền không ai trả lời.
- **Có `readinessProbe`.** Pod mới phải trả lời được "sẵn sàng" thì pod cũ mới bị bỏ. Lỗi còn 2,6%, rơi đúng vào ba lúc một pod cũ bị tắt: nó đã nghỉ mà Service chưa kịp biết, nên vẫn có khách bị gửi tới.
- **Thêm `preStop`.** Pod cũ nán lại ba giây trước khi tắt, đủ để mọi nơi biết mà ngừng gửi khách. Không còn lỗi nào.

Vài dòng cấu hình, cùng một chương trình, từ một nửa số khách gặp lỗi xuống không.

### Tự co giãn, viết lại trong mười dòng

```python title="Người nổi tiếng nhắc tới cửa hàng ở phút 120"
import math

import numpy as np

PHUT, MOI_BAN, NAP = 240, 50, 2  # 4 tiếng; mỗi bản sao gánh 50 lượt/giây
rng = np.random.default_rng(0)
t = np.arange(PHUT)
khach = 80 + 60 * np.sin(t / 40) + 380 * np.exp(-((t - 135) / 12) ** 2)
khach = np.maximum(khach + rng.normal(0, 6, PHUT), 5)  # lượt mỗi giây


def hpa(muc_tieu: float) -> np.ndarray:
    """Mỗi phút áp dụng công thức (3). Bản mới cần NAP phút mới chạy."""
    muon, de_nghi, chay = [3], [], []
    for i in range(PHUT):
        chay.append(min(muon[-1], muon[max(0, i - NAP)]))
        ban = min(khach[i] / (chay[i] * MOI_BAN), 2.0)  # mức bận đo được
        can = chay[i]
        if abs(ban / muc_tieu - 1) > 0.1:  # lệch ít thì để yên
            can = min(20, math.ceil(chay[i] * ban / muc_tieu))
        de_nghi.append(can)
        # Tăng thì tăng ngay, giảm thì theo đề nghị cao nhất 5 phút qua
        muon.append(max(de_nghi[-5:]) if can < muon[-1] else can)
    return np.array(chay)


CACH = {f"cố định {so} bản": np.full(PHUT, so) for so in (3, 5, 10)}
CACH |= {f"tự co giãn, nhắm bận {m:.0%}": hpa(m) for m in (0.9, 0.7, 0.5)}
print(f"{'':25s} giờ chạy   khách bị rớt   nhiều nhất")
for ten, chay in CACH.items():
    rot = np.maximum(khach - chay * MOI_BAN, 0).sum() / khach.sum()
    print(f"{ten:25s} {chay.sum() / 60:8.1f} {rot:14.1%} {chay.max():12d}")
```

```output
                          giờ chạy   khách bị rớt   nhiều nhất
cố định 3 bản                 12.0          18.2%            3
cố định 5 bản                 20.0           9.1%            5
cố định 10 bản                40.0           0.0%           10
tự co giãn, nhắm bận 90%      12.2           1.1%           10
tự co giãn, nhắm bận 70%      15.3           0.0%           13
tự co giãn, nhắm bận 50%      21.1           0.0%           18
```

Mua đủ máy cho lúc đông nhất thì không rớt ai nhưng tốn 40 giờ chạy, gần hết thời gian ngồi chơi. Tự co giãn nhắm mức bận 70% cũng không rớt ai mà chỉ tốn 15 giờ. Nhắm 90% thì rẻ hơn chút nữa, đổi lại rớt 1% số khách, vì không còn khoảng trống trong hai phút chờ bản mới nạp mô hình. **Khởi động càng chậm thì phải chừa khoảng trống càng nhiều.** Mô hình nặng vài GB nên được tải sẵn trong image hoặc trên ổ đĩa của máy, đừng để tới lúc bật lên mới tải.

### Khi nào nên trả theo lượt?

```python title="Hai hóa đơn cho cùng một dịch vụ"
import math

GIO, LUOT, GB_GIAY = 0.042, 0.20 / 1e6, 0.0000166667  # đô la, 12/2026
SUC = 20  # một máy hai lõi gánh 20 lượt mỗi giây, mỗi lượt 0,1 giây
MOT_LUOT = LUOT + 1.0 * 0.1 * GB_GIAY  # 1 GB bộ nhớ trong 0,1 giây


def thue_may(luot: float, dinh: float) -> float:
    """Công thức (5): đủ máy cho lúc đông nhất, và ít nhất hai máy."""
    dong_nhat = dinh * luot / (730 * 3600)  # lượt mỗi giây
    return max(2, math.ceil(dong_nhat / SUC)) * GIO * 730


print("lượt mỗi tháng   thuê máy, khách đều   thuê máy, đỉnh gấp 6   "
      "theo lượt")
for n in (100_000, 1_000_000, 10_000_000, 100_000_000, 300_000_000):
    print(f"{n:14,} {thue_may(n, 1.2):18.0f} đô {thue_may(n, 6):18.0f} đô"
          f" {n * MOT_LUOT:8.0f} đô")
```

```output
lượt mỗi tháng   thuê máy, khách đều   thuê máy, đỉnh gấp 6   theo lượt
       100,000                 61 đô                 61 đô        0 đô
     1,000,000                 61 đô                 61 đô        2 đô
    10,000,000                 61 đô                 61 đô       19 đô
   100,000,000                 92 đô                368 đô      187 đô
   300,000,000                215 đô               1073 đô      560 đô
```

Ít khách, hoặc khách lúc có lúc không, thì trả theo lượt rẻ hơn hẳn. Khách đông và đều thì thuê máy rẻ hơn hai tới ba lần. Còn một cái giá không nằm trong bảng: chương trình trả theo lượt phải **khởi động nguội** (cold start) khi lâu không ai gọi, nên không hợp với mô hình nặng cần nạp nửa phút.

Hai cách tiết kiệm nữa đáng biết. **Máy giá rẻ** (spot): đám mây bán lại máy đang ế với giá thường chỉ bằng một nửa hoặc ít hơn, đổi lại có thể đòi về bất cứ lúc nào. Rất hợp để huấn luyện mô hình, nếu bạn lưu checkpoint thường xuyên. Và **hạ tầng bằng code** (infrastructure as code, ví dụ Terraform): viết cả đống máy, mạng, ổ đĩa thành file rồi để trong Git, xong việc thì xóa sạch bằng một lệnh.

## Bẫy thường gặp trong production

### Mật khẩu nằm lại trong lớp cũ

```docker title="Tưởng đã xóa"
FROM python:3.13-slim
COPY .env /app/.env
RUN rm /app/.env
```

Mở container ra, thư mục `/app` trống trơn. Nhưng mỗi dòng là một lớp, và lớp thứ hai vẫn nằm nguyên trong image. Mình đã thử: `docker save` rồi giải nén từng lớp là đọc được ngay dòng `MAT_KHAU=...`. Ai tải được image là có mật khẩu. Hãy đưa bí mật vào **lúc chạy** bằng biến môi trường hoặc Secret của Kubernetes, và ghi `.env`, `.git`, `data/` vào file `.dockerignore`. Lỡ đóng gói rồi thì phải đổi mật khẩu, xóa image không cứu được những bản đã bị tải về.

### Mã thoát 137

```bash title="Xin 300 MB trong một cái thùng 100 MB"
docker run --rm --memory 100m python:3.13-slim \
  python -c "x = bytearray(300 * 1024 * 1024); print('xong')"
echo $?
# 137
```

Không có lỗi Python nào, không có dòng nhật ký nào, chương trình biến mất. Số 137 là $128 + 9$, tức bị hệ điều hành giết bằng tín hiệu số 9 vì vượt trần bộ nhớ. Trên Kubernetes nó hiện là `OOMKilled`. Dịch vụ ML rất hay dính: mỗi tiến trình `uvicorn` nạp một bản mô hình riêng, bốn tiến trình là bốn lần bộ nhớ.

### Hỏi "còn sống không" mà lại hỏi cả cơ sở dữ liệu

Có đội viết địa chỉ `/song` kiểm tra luôn kết nối tới cơ sở dữ liệu cho chắc. Một hôm cơ sở dữ liệu chậm 30 giây. Mọi pod đều trả lời "không sống", Kubernetes tắt và bật lại *tất cả* cùng lúc, và trục trặc nhỏ thành sập toàn bộ. **Liveness** chỉ nên hỏi "tiến trình có bị treo không". Chuyện phụ thuộc bên ngoài để cho **readiness**: tạm ngừng nhận khách, không tự sát.

### Nhãn `latest`

`goi-y:latest` hôm nay và hôm qua là hai thứ khác nhau. Ba pod kéo về ba lúc khác nhau có thể chạy ba bản khác nhau, và bạn không biết phải quay về đâu khi có sự cố. Luôn đặt số hiệu bản rõ ràng, tốt nhất là mã commit của Git.

### Ghi file vào trong thùng

Pod chết là mọi file nó ghi ra biến mất: ảnh khách tải lên, nhật ký, cả file SQLite. Hãy coi pod như giấy nháp. Dữ liệu cần giữ thì để ở cơ sở dữ liệu, kho file (S3, Cloud Storage) hoặc ổ đĩa gắn ngoài (volume).

### Quên tắt máy

Máy có GPU tốn từ khoảng nửa đô tới vài chục đô một giờ, tùy loại. Với loại một đô, bật chiều thứ Sáu mà sáng thứ Hai mới nhớ ra là mất hơn sáu mươi đô cho một cái máy ngồi chơi. Việc đầu tiên khi mở tài khoản đám mây: đặt **cảnh báo ngân sách**. Việc thứ hai: đặt giờ tự tắt cho máy thử nghiệm.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "thu-tu-lop",
    "prompt": "Mỗi lần sửa một chữ trong code, `docker build` lại tải 2 GB PyTorch. Nguyên nhân?",
    "options": [
      { "text": "Docker không có bộ nhớ đệm nên lần nào cũng làm lại từ đầu", "explanation": "Docker có giữ các lớp đã làm, vấn đề là lớp cài đặt bị coi là đã đổi." },
      { "text": "`COPY . .` đứng trước `RUN pip install`", "explanation": "Đúng. Sửa code làm lớp chép đổi, và mọi lớp sau nó phải làm lại. Hãy chép riêng `requirements.txt` rồi cài trước.", "correct": true },
      { "text": "Mạng công ty chặn bộ nhớ đệm của pip", "explanation": "Cờ `--no-cache-dir` hay mạng không quyết định lớp có được dùng lại hay không." },
      { "text": "Image gốc `python:slim` quá nhỏ nên không đủ chỗ giữ PyTorch", "explanation": "Kích thước image gốc không liên quan tới việc dùng lại lớp." }
    ]
  },
  {
    "id": "ready-live",
    "prompt": "Mô hình nạp mất 40 giây. Bạn chỉ khai `livenessProbe` hỏi `/gia`, mỗi 10 giây hỏi một lần, ba lần trượt thì khởi động lại. Chuyện gì xảy ra?",
    "options": [
      { "text": "Khách phải chờ 40 giây ở lượt đầu rồi mọi thứ bình thường", "explanation": "Pod không sống được tới giây thứ 40." },
      { "text": "Pod chạy bình thường vì liveness chỉ để theo dõi", "explanation": "Liveness trượt là pod bị tắt và bật lại, không phải chỉ để xem." },
      { "text": "Pod bị khởi động lại mãi, không bao giờ nạp xong", "explanation": "Đúng. Sau khoảng 30 giây nó bị giết rồi nạp lại từ đầu. Hãy dùng readiness cho việc nạp, hoặc thêm `startupProbe` để cho nó thời gian.", "correct": true },
      { "text": "Kubernetes tự thêm bản sao cho tới khi đủ nhanh", "explanation": "Số bản sao do Deployment hoặc HPA quyết định, không do probe." }
    ]
  },
  {
    "id": "doc-lap-may",
    "prompt": "Ba bản sao, mỗi bản sống 99% thời gian, công thức (2) hứa 99,9999%. Tháng rồi dịch vụ vẫn chết hai tiếng. Giải thích hợp lý nhất?",
    "options": [
      { "text": "Cả ba nằm trên cùng một máy, hoặc cùng chết vì một lỗi chung", "explanation": "Đúng. Công thức chỉ đúng khi các bản sao chết độc lập. Cùng máy, cùng cơ sở dữ liệu, cùng một bản code lỗi thì chúng chết cùng nhau.", "correct": true },
      { "text": "Ba bản là chưa đủ, phải chạy ít nhất mười bản", "explanation": "Mười bản trên cùng một máy vẫn chết cùng lúc." },
      { "text": "Công thức sai, phải là $a^n$", "explanation": "$a^n$ là xác suất tất cả cùng sống, trong khi ta chỉ cần ít nhất một." },
      { "text": "Kubernetes chỉ gửi khách tới một trong ba bản sao", "explanation": "Service chia khách cho mọi bản đang sẵn sàng." }
    ]
  },
  {
    "id": "hpa-nham",
    "prompt": "HPA nhắm 95% CPU cho \"đỡ phí tiền\". Mỗi pod mất 90 giây để sẵn sàng. Giờ cao điểm nào khách cũng bị lỗi vài phút đầu. Nên làm gì trước?",
    "options": [
      { "text": "Bỏ HPA, chạy cố định 3 bản cho ổn định", "explanation": "Lúc cao điểm vẫn thiếu, chỉ là thiếu suốt thay vì vài phút đầu." },
      { "text": "Tăng limits bộ nhớ của mỗi pod", "explanation": "Vấn đề nằm ở CPU và thời gian chờ, không phải bộ nhớ." },
      { "text": "Cho HPA kiểm tra mỗi giây thay vì mỗi 15 giây", "explanation": "Biết sớm hơn vài giây, nhưng vẫn phải đợi 90 giây cho pod mới." },
      { "text": "Hạ mức nhắm xuống 60 tới 70% và rút ngắn thời gian nạp", "explanation": "Đúng. Phải có sẵn khoảng trống đủ gánh phần tăng thêm trong lúc chờ pod mới.", "correct": true }
    ]
  }
]
```

### Bài tập

Bạn thuê các máy có 16 GB bộ nhớ và 4 lõi. Cần xếp: 3 pod phục vụ (mỗi pod 4 GB, 1 lõi), 4 pod xử lý dữ liệu (9 GB, 0,5 lõi), 5 pod nhỏ (2 GB, 0,25 lõi). Hãy viết hàm xếp theo kiểu "vừa đâu nhét đó". Thử hai thứ tự: pod to trước, và pod nhỏ trước. Mỗi cách cần mấy máy?

````solution title="Lời giải"
```python
def xep(pod: list[tuple[str, float, float]], ram: float, loi: float
        ) -> list[list[str]]:
    """Nhét mỗi pod vào máy đầu tiên còn chỗ ở CẢ hai loại tài nguyên."""
    may: list[dict] = []
    for ten, r, c in pod:
        for m in may:
            if m["ram"] + r <= ram and m["loi"] + c <= loi:
                break
        else:  # không máy nào vừa thì thuê thêm
            m = {"ram": 0.0, "loi": 0.0, "pod": []}
            may.append(m)
        m["ram"] += r
        m["loi"] += c
        m["pod"].append(ten)
    return [m["pod"] for m in may]


pod = ([("phục-vụ", 4, 1.0)] * 3 + [("dữ-liệu", 9, 0.5)] * 4
       + [("nhỏ", 2, 0.25)] * 5)
for ten, dao in (("to trước", True), ("nhỏ trước", False)):
    thu_tu = sorted(pod, key=lambda p: p[1], reverse=dao)
    may = xep(thu_tu, 16, 4)
    print(f"{ten}: {len(may)} máy")
    for m in may:
        print("   ", {t: m.count(t) for t in dict.fromkeys(m)})
```

```output
to trước: 4 máy
    {'dữ-liệu': 1, 'phục-vụ': 1, 'nhỏ': 1}
    {'dữ-liệu': 1, 'phục-vụ': 1, 'nhỏ': 1}
    {'dữ-liệu': 1, 'phục-vụ': 1, 'nhỏ': 1}
    {'dữ-liệu': 1, 'nhỏ': 2}
nhỏ trước: 6 máy
    {'nhỏ': 5, 'phục-vụ': 1}
    {'phục-vụ': 2}
    {'dữ-liệu': 1}
    {'dữ-liệu': 1}
    {'dữ-liệu': 1}
    {'dữ-liệu': 1}
```

Cùng một đống đồ, 4 máy so với 6 máy. Pod nhỏ vào trước thì chiếm hết chỗ của máy đầu, rồi bốn pod to mỗi đứa phải ngồi riêng một máy. Xếp đồ to trước rồi lấy đồ nhỏ lấp chỗ trống là mẹo cũ như chuyện xếp cốp xe, và nó đủ tốt cho hầu hết trường hợp. Tìm cách xếp *tối ưu* thì khó hơn nhiều: bài toán này tên là bin packing, thuộc loại chưa ai biết cách giải nhanh cho mọi trường hợp.
````

Luyện thêm có chấm tự động: [lớp nào phải xây lại](/practice/lop-image), [số bản sao của HPA](/practice/so-ban-sao-hpa) và [xếp pod lên máy](/practice/xep-pod). Tiếp theo, khi một GPU không đủ để huấn luyện: [huấn luyện phân tán](/lesson/huan-luyen-phan-tan).
