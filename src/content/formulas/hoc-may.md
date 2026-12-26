---
title: Machine learning cổ điển
description: Hàm loss, độ đo, cây, k-NN, SVM, phân cụm và giảm chiều. Đủ dùng cho hầu hết bài toán dữ liệu bảng.
---

## Hồi quy

### Hồi quy tuyến tính

$$
\hat{\mathbf{y}} = \mathbf{X}\mathbf{w} + b, \qquad \hat{\mathbf{w}} = (\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\mathbf{y}
$$

$\mathbf{X}$: $(n \times d)$, $\mathbf{w}$: $(d)$. Công thức bên phải coi cột toàn số 1 đã nằm trong $\mathbf{X}$. [Bài học](/lesson/hoi-quy-tuyen-tinh).

### MSE, RMSE và MAE

$$
\text{MSE} = \frac{1}{n}\sum_i (y_i - \hat{y}_i)^2, \quad \text{RMSE} = \sqrt{\text{MSE}}, \quad \text{MAE} = \frac{1}{n}\sum_i \lvert y_i - \hat{y}_i \rvert
$$

RMSE và MAE cùng đơn vị với $y$ nên dễ báo cáo. MSE phạt nặng lỗi lớn, MAE bớt nhạy với giá trị ngoại lai.

### Huber

$$
\ell_\delta(e) = \begin{cases} \frac{1}{2}e^2 & \lvert e \rvert \le \delta \\ \delta\left(\lvert e \rvert - \frac{\delta}{2}\right) & \lvert e \rvert > \delta \end{cases}
$$

Lỗi nhỏ thì phạt như MSE, lỗi lớn thì phạt như MAE. Dung hòa được cả hai.

### Hệ số xác định

$$
R^2 = 1 - \frac{\sum_i (y_i - \hat{y}_i)^2}{\sum_i (y_i - \bar{y})^2}
$$

Tốt hơn việc luôn đoán trung bình bao nhiêu phần. Bằng 1 là hoàn hảo, có thể âm nếu tệ hơn cả đoán trung bình.

### MAPE

$$
\text{MAPE} = \frac{100\%}{n}\sum_i \left\lvert \frac{y_i - \hat{y}_i}{y_i} \right\rvert
$$

Sai bao nhiêu phần trăm. Hỏng khi $y_i$ gần 0, và thiên vị những mô hình đoán thấp.

### Ridge

$$
\min_{\mathbf{w}} \lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert^2 + \lambda\lVert \mathbf{w} \rVert_2^2 \;\Rightarrow\; \hat{\mathbf{w}} = (\mathbf{X}^\top\mathbf{X} + \lambda\mathbf{I})^{-1}\mathbf{X}^\top\mathbf{y}
$$

Kéo mọi trọng số về gần 0. Luôn có nghiệm duy nhất khi $\lambda > 0$, kể cả khi đặc trưng trùng nhau.

### Lasso và elastic net

$$
\min_{\mathbf{w}} \lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert^2 + \lambda_1\lVert \mathbf{w} \rVert_1 + \lambda_2\lVert \mathbf{w} \rVert_2^2
$$

Phạt $L_1$ đưa nhiều trọng số về đúng 0, tức là tự chọn đặc trưng. Lasso là khi $\lambda_2 = 0$.

### Sai số chuẩn của hệ số

$$
\operatorname{se}(\hat{w}_j) = \hat{\sigma} \sqrt{\bigl[(\mathbf{X}^\top \mathbf{X})^{-1}\bigr]_{jj}}, \qquad \hat{\sigma}^2 = \frac{\lVert \mathbf{y} - \hat{\mathbf{y}} \rVert^2}{n - d - 1}
$$

Hệ số dao động bao nhiêu nếu lấy bộ dữ liệu khác. Hệ số chia cho sai số chuẩn mà quá 2 thì khá chắc là khác 0. Hai cột gần trùng nhau làm con số này phình to. [Luyện tập](/practice/sai-so-he-so).

### Đòn bẩy và bỏ một mẫu

$$
h_i = \mathbf{x}_i^\top (\mathbf{X}^\top\mathbf{X})^{-1} \mathbf{x}_i, \qquad y_i - \hat{y}_{(i)} = \frac{y_i - \hat{y}_i}{1 - h_i}
$$

$\hat{y}_{(i)}$ là dự đoán cho mẫu $i$ của mô hình chưa thấy nó. Chỉ cần học một lần là có đủ $n$ sai số kiểm định chéo. [Luyện tập](/practice/bo-tung-diem).

### Pinball loss

$$
\ell_\tau(y, \hat{y}) = \max\bigl(\tau (y - \hat{y}),\ (\tau - 1)(y - \hat{y})\bigr)
$$

Loss để đoán phân vị $\tau$. Với $\tau = 0{,}9$, đoán thiếu bị phạt nặng gấp 9 lần đoán dư. $\tau = 0{,}5$ là một nửa MAE. [Luyện tập](/practice/pinball-loss).

### Hồi quy Poisson

$$
\hat{\lambda} = e^{\mathbf{x}^\top \mathbf{w} + b}, \qquad \mathcal{L} = \hat{\lambda} - y \log \hat{\lambda}
$$

Cho dữ liệu đếm. Hệ số $w_j = 0{,}1$ nghĩa là tăng $x_j$ thêm 1 thì số đếm trung bình nhân với $e^{0{,}1} \approx 1{,}105$. [Luyện tập](/practice/hoi-quy-poisson).

### Hệ số phóng đại phương sai (VIF)

$$
\text{VIF}_j = \frac{1}{1 - R_j^2}
$$

$R_j^2$ là hệ số xác định khi đoán cột $j$ từ các cột còn lại. Cho biết phương sai của hệ số $j$ bị thổi lên mấy lần vì các cột trùng ý nhau. Trên 10 là đáng lo. [Luyện tập](/practice/cot-nao-thua).

### Đường sống sót Kaplan–Meier

$$
\hat{S}(t) = \prod_{t_i \le t} \left(1 - \frac{d_i}{n_i}\right)
$$

Phần khách còn ở lại sau thời gian $t$. $d_i$: số người bỏ đi ở mốc $t_i$, $n_i$: số người còn theo dõi được ngay trước mốc đó. Dùng được cả khi nhiều người chưa bỏ đi. [Luyện tập](/practice/khach-con-o-lai).

### Hồi quy Cox

$$
\lambda(t \mid \mathbf{x}) = \lambda_0(t)\, e^{\mathbf{x}^\top \mathbf{w}}
$$

Tốc độ bỏ đi của mỗi người bằng tốc độ nền $\lambda_0(t)$ nhân với một hệ số riêng. $e^{w_j}$ đọc là: tăng đặc trưng $j$ thêm 1 thì tốc độ gấp bấy nhiêu lần. [Bài học](/lesson/hoi-quy-mo-rong).

## Phân loại

### Hồi quy logistic

$$
P(y = 1 \mid \mathbf{x}) = \sigma(\mathbf{w}^\top\mathbf{x} + b), \qquad \log\frac{p}{1-p} = \mathbf{w}^\top\mathbf{x} + b
$$

Đặc trưng $j$ tăng 1 đơn vị thì odds nhân $e^{w_j}$. [Bài học](/lesson/hoi-quy-logistic-va-cross-entropy).

### Binary cross-entropy

$$
\mathcal{L} = -\frac{1}{n}\sum_{i=1}^{n}\left[y_i\log p_i + (1 - y_i)\log(1 - p_i)\right]
$$

Loss cho phân loại hai lớp. Trong code hãy truyền logit vào hàm có sẵn, đừng tự lấy log của xác suất.

### Cross-entropy nhiều lớp

$$
\mathcal{L} = -\frac{1}{n}\sum_{i=1}^{n}\log\operatorname{softmax}(\mathbf{z}_i)_{y_i}
$$

$\mathbf{z}_i$: $(K)$ là logit của mẫu $i$. Mô hình chưa học gì có loss khoảng $\log K$.

### Hinge loss

$$
\mathcal{L} = \frac{1}{n}\sum_i \max(0,\ 1 - y_i f(\mathbf{x}_i)), \qquad y_i \in \{-1, +1\}
$$

Loss của SVM: đoán đúng với khoảng cách đủ xa thì không phạt nữa.

### Focal loss

$$
\mathcal{L} = -(1 - p_y)^\gamma\log p_y
$$

Giảm trọng số của những mẫu đã đoán đúng dễ dàng. Dùng khi lớp nền áp đảo, thường $\gamma = 2$.

## Độ đo phân loại

### Accuracy, precision và recall

$$
\text{Acc} = \frac{TP + TN}{n}, \qquad \text{Precision} = \frac{TP}{TP + FP}, \qquad \text{Recall} = \frac{TP}{TP + FN}
$$

Precision: trong những cái đã báo, bao nhiêu cái đúng. Recall: trong những cái có thật, bắt được bao nhiêu.

### F1 và F-beta

$$
F_1 = \frac{2PR}{P + R}, \qquad F_\beta = \frac{(1 + \beta^2)PR}{\beta^2 P + R}
$$

Trung bình điều hòa nên thấp ngay khi một trong hai thấp. $\beta > 1$ thì coi trọng recall hơn.

### TPR và FPR

$$
\text{TPR} = \frac{TP}{TP + FN}, \qquad \text{FPR} = \frac{FP}{FP + TN}
$$

Hai trục của đường ROC khi quét qua mọi ngưỡng. TPR chính là recall.

### ROC-AUC

$$
\text{AUC} = P(s^+ > s^-) + \frac{1}{2}P(s^+ = s^-)
$$

Lấy ngẫu nhiên một mẫu dương và một mẫu âm, khả năng mẫu dương được điểm cao hơn. 0,5 là đoán bừa.

### Average precision

$$
\text{AP} = \sum_k (R_k - R_{k-1})\,P_k
$$

Diện tích dưới đường precision–recall. Dùng thay ROC-AUC khi lớp dương rất hiếm.

### Hệ số Matthews

$$
\text{MCC} = \frac{TP \cdot TN - FP \cdot FN}{\sqrt{(TP+FP)(TP+FN)(TN+FP)(TN+FN)}}
$$

Tương quan giữa dự đoán và nhãn, nằm trong $[-1, 1]$. Dùng cả bốn ô nên khó bị đánh lừa bởi mất cân bằng lớp.

### Brier và ECE

$$
\text{Brier} = \frac{1}{n}\sum_i (p_i - y_i)^2, \qquad \text{ECE} = \sum_{m} \frac{n_m}{n}\left\lvert \text{acc}_m - \text{conf}_m \right\rvert
$$

Đo xem xác suất có đáng tin không: trong những lần nói 80%, có đúng khoảng 80% không.

### Ngưỡng theo chi phí

$$
t^* = \frac{C_{FP}}{C_{FP} + C_{FN}}
$$

Báo dương khi xác suất vượt $t^*$, với xác suất đã hiệu chỉnh. Hai loại sai tốn như nhau thì mới là 0,5.

### Macro, weighted và micro

$$
F_{\text{macro}} = \frac{1}{K} \sum_c F_c, \qquad F_{\text{weighted}} = \sum_c \frac{n_c}{n} F_c, \qquad F_{\text{micro}} = \frac{2 \sum_c TP_c}{\sum_c (2 TP_c + FP_c + FN_c)}
$$

Macro coi mọi loại như nhau, weighted theo số mẫu. Mỗi mẫu có đúng một nhãn thì micro bằng accuracy. [Luyện tập](/practice/trung-binh-f1).

### Precision khi tỉ lệ nền đổi

$$
\text{precision} = \frac{\text{TPR} \cdot \pi}{\text{TPR} \cdot \pi + \text{FPR} \cdot (1 - \pi)}
$$

$\pi$ là tỉ lệ dương tính ngoài đời. Mô hình giữ nguyên, đem sang chỗ có $\pi$ nhỏ hơn thì precision vẫn tụt.

## Cây và ensemble

### Gini và entropy của một nút

$$
\text{Gini} = 1 - \sum_k p_k^2, \qquad H = -\sum_k p_k\log_2 p_k
$$

Độ lẫn lộn trong nút. Bằng 0 khi cả nút cùng một lớp. [Bài học](/lesson/cay-quyet-dinh-va-ensemble).

### Độ giảm khi chia nút

$$
\Delta = I(\text{parent}) - \frac{n_L}{n}I(L) - \frac{n_R}{n}I(R)
$$

Cây thử mọi câu hỏi và chọn câu có $\Delta$ lớn nhất. $I$ là Gini, entropy, hoặc phương sai với bài hồi quy.

### Phương sai của trung bình nhiều cây

$$
\operatorname{Var} = \rho\sigma^2 + \frac{1 - \rho}{B}\sigma^2
$$

$B$ cây, tương quan $\rho$. Thêm cây chỉ giảm số hạng sau, nên random forest phải làm các cây khác nhau.

### Gradient boosting

$$
F_m(\mathbf{x}) = F_{m-1}(\mathbf{x}) + \eta\,h_m(\mathbf{x}), \qquad h_m \approx -\frac{\partial\mathcal{L}}{\partial F_{m-1}}
$$

Cây sau học phần sai của các cây trước. Với MSE, gradient âm chính là phần dư.

### Lá và điểm chia của XGBoost

$$
w^* = -\frac{G}{H + \lambda}, \qquad \text{Gain} = \frac{1}{2}\left[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda}\right] - \gamma
$$

$G$, $H$ là tổng đạo hàm bậc nhất và bậc hai của loss trong nút. Gain âm thì không chia.

### Mã hóa có thứ tự của CatBoost

$$
\tilde{x}_i = \frac{\sum_{j \prec i} [x_j = x_i]\, y_j + a\, \mu}{\sum_{j \prec i} [x_j = x_i] + a}
$$

$j \prec i$ là những mẫu đứng trước mẫu $i$ trong một thứ tự ngẫu nhiên. Nhãn của chính nó không bao giờ lọt vào, nên không rò rỉ. $\mu$ là trung bình chung, $a$ là độ làm mềm.

### Chồng mô hình

$$
\hat{y}(\mathbf{x}) = g\bigl(f_1(\mathbf{x}), \dots, f_M(\mathbf{x})\bigr)
$$

$g$ là một mô hình đơn giản, học trên dự đoán **ngoài nếp** của $f_1, \dots, f_M$. Học trên dự đoán trong nếp là học tin vào kẻ học vẹt. [Luyện tập](/practice/du-doan-ngoai-nep).

### AdaBoost

$$
\alpha_t = \tfrac{1}{2} \log \frac{1 - \epsilon_t}{\epsilon_t}, \qquad w_i \leftarrow \frac{w_i\, e^{-\alpha_t y_i h_t(\mathbf{x}_i)}}{Z_t}
$$

$\epsilon_t$ là tỉ lệ sai có trọng số của cây thứ $t$, nhãn là $\pm 1$, $Z_t$ để tổng trọng số bằng 1. Mẫu bị đoán sai thì nặng thêm ở vòng sau.

## Giải thích mô hình

### Permutation importance

$$
I_j = \mathcal{L}_{\pi(j)} - \mathcal{L}
$$

$\mathcal{L}_{\pi(j)}$ là loss trên tập kiểm tra sau khi xáo trộn cột $j$. Loss tăng càng nhiều thì mô hình càng dựa vào cột đó. Hai cột giống nhau thì cả hai đều có vẻ vô dụng, vì cột kia đỡ thay. [Luyện tập](/practice/do-quan-trong-hoan-vi).

### Giá trị Shapley

$$
\phi_j = \sum_{S \subseteq F \setminus \{j\}} \frac{\lvert S \rvert!\, (\lvert F \rvert - \lvert S \rvert - 1)!}{\lvert F \rvert!} \bigl[v(S \cup \{j\}) - v(S)\bigr]
$$

Phần đóng góp trung bình của cột $j$ qua mọi thứ tự ghép cột. Cộng mọi $\phi_j$ thì ra dự đoán trừ mức trung bình. [Luyện tập](/practice/gia-tri-shapley).

## k-NN, naive Bayes và SVM

### k láng giềng gần nhất

$$
\hat{y} = \operatorname*{arg\,max}_{c} \sum_{i \in \mathcal{N}_k(\mathbf{x})} [y_i = c]
$$

Hỏi $k$ người giống mình nhất rồi theo số đông. Ngoặc $[y_i = c]$ bằng 1 khi đúng, bằng 0 khi sai, nên tổng chính là số phiếu. Phải chuẩn hóa đặc trưng trước. [Bài học](/lesson/knn-naive-bayes-svm).

### Naive Bayes

$$
\hat{y} = \operatorname*{arg\,max}_{c}\ \log P(c) + \sum_{j} \log P(x_j \mid c)
$$

Coi các đặc trưng độc lập trong từng lớp. Rất nhanh, là mốc so sánh tốt cho phân loại văn bản.

### Làm trơn Laplace

$$
P(x_j = v \mid c) = \frac{\text{count}(v, c) + \alpha}{\text{count}(c) + \alpha V}
$$

$V$ là số giá trị có thể. Tránh việc một từ chưa từng gặp làm cả tích bằng 0.

### SVM lề mềm

$$
\min_{\mathbf{w}, b}\ \frac{1}{2}\lVert \mathbf{w} \rVert^2 + C\sum_i \max(0,\ 1 - y_i(\mathbf{w}^\top\mathbf{x}_i + b)), \qquad \text{margin} = \frac{2}{\lVert \mathbf{w} \rVert}
$$

Tìm con đường rộng nhất ngăn hai lớp. $C$ lớn thì ít chấp nhận vi phạm, dễ khớp quá.

### Kernel RBF

$$
K(\mathbf{x}, \mathbf{x}') = \exp\left(-\gamma\lVert \mathbf{x} - \mathbf{x}' \rVert^2\right)
$$

Độ giống nhau giảm theo khoảng cách. $\gamma$ lớn thì mỗi điểm chỉ ảnh hưởng ngay quanh nó.

### LDA và QDA

$$
\delta_c(\mathbf{x}) = \mathbf{x}^\top \boldsymbol{\Sigma}^{-1} \boldsymbol{\mu}_c - \frac{1}{2} \boldsymbol{\mu}_c^\top \boldsymbol{\Sigma}^{-1} \boldsymbol{\mu}_c + \log \pi_c
$$

Chọn lớp có $\delta_c$ cao nhất. $\boldsymbol{\mu}_c$ và $\pi_c$ là trung bình và tỉ lệ của lớp $c$, $\boldsymbol{\Sigma}$ là ma trận hiệp phương sai dùng chung nên ranh giới thẳng. Mỗi lớp một $\boldsymbol{\Sigma}_c$ riêng thì thành QDA, ranh giới cong.

### SVM dạng đối ngẫu

$$
\max_{\boldsymbol{\alpha}} \sum_i \alpha_i - \tfrac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j\, K(\mathbf{x}_i, \mathbf{x}_j) \quad \text{s.t.} \quad 0 \le \alpha_i \le C, \ \sum_i \alpha_i y_i = 0
$$

Dữ liệu chỉ xuất hiện trong kernel $K$, nhờ vậy mới có kernel trick. Điểm nào có $\alpha_i > 0$ là support vector. [Giải thích](/lesson/quy-hoach-tuyen-tinh-va-doi-ngau?muc=svm-nhin-tu-phia-doi-ngau).

## Phân cụm và giảm chiều

### Mục tiêu của k-means

$$
J = \sum_{k=1}^{K}\sum_{i \in C_k}\lVert \mathbf{x}_i - \boldsymbol{\mu}_k \rVert^2, \qquad \boldsymbol{\mu}_k = \frac{1}{\lvert C_k \rvert}\sum_{i \in C_k}\mathbf{x}_i
$$

Gán về tâm gần nhất rồi dời tâm về trung bình, lặp lại. $J$ không bao giờ tăng. [Bài học](/lesson/kmeans-va-pca).

### Hệ số silhouette

$$
s_i = \frac{b_i - a_i}{\max(a_i, b_i)}
$$

$a_i$: khoảng cách trung bình trong cụm của mình, $b_i$: tới cụm gần nhất khác. Gần 1 là gọn gàng, âm là nằm nhầm cụm.

### PCA

$$
\mathbf{S}\mathbf{v}_j = \lambda_j\mathbf{v}_j, \qquad \mathbf{Z} = \mathbf{X}_c\mathbf{V}_k, \qquad \text{ratio}_k = \frac{\sum_{j \le k}\lambda_j}{\sum_j \lambda_j}
$$

$\mathbf{X}_c$: $(n \times d)$ đã trừ trung bình, $\mathbf{V}_k$: $(d \times k)$. Giữ những hướng dữ liệu trải rộng nhất.

### Hai bước của EM cho hỗn hợp chuẩn

$$
r_{ik} = \frac{\pi_k\, \mathcal{N}(\mathbf{x}_i; \boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k)}{\sum_j \pi_j\, \mathcal{N}(\mathbf{x}_i; \boldsymbol{\mu}_j, \boldsymbol{\Sigma}_j)}, \qquad \boldsymbol{\mu}_k = \frac{\sum_i r_{ik}\, \mathbf{x}_i}{\sum_i r_{ik}}, \qquad \pi_k = \frac{1}{n} \sum_i r_{ik}
$$

$r_{ik}$ là phần mà cụm $k$ nhận trách nhiệm về mẫu $i$. k-means là trường hợp mỗi mẫu chỉ thuộc hẳn một cụm. [Luyện tập](/practice/mot-vong-em).

### Perplexity của t-SNE

$$
\text{perp}(P_i) = 2^{H(P_i)}, \qquad p_{j \mid i} = \frac{e^{-\lVert \mathbf{x}_i - \mathbf{x}_j \rVert^2 / 2\sigma_i^2}}{\sum_{k \ne i} e^{-\lVert \mathbf{x}_i - \mathbf{x}_k \rVert^2 / 2\sigma_i^2}}
$$

Số hàng xóm hiệu dụng của mỗi điểm. $\sigma_i$ được chỉnh để mọi điểm có cùng perplexity. [Luyện tập](/practice/perplexity-hang-xom).

### Ma trận Laplace của mạng

$$
\mathbf{L} = \mathbf{D} - \mathbf{W}, \qquad \mathbf{f}^\top \mathbf{L}\, \mathbf{f} = \frac{1}{2} \sum_{i, j} W_{ij} (f_i - f_j)^2
$$

$\mathbf{W}$ cho biết ai là bạn của ai, $\mathbf{D}$ là đường chéo chứa số bạn. Vector riêng thứ hai chỉ ra chỗ mỏng nhất của mạng, là lõi của phân cụm phổ. [Luyện tập](/practice/cat-mang-lam-doi).

## Phát hiện bất thường

### Khoảng cách Mahalanobis

$$
d(\mathbf{x}) = \sqrt{(\mathbf{x} - \boldsymbol{\mu})^\top \boldsymbol{\Sigma}^{-1} (\mathbf{x} - \boldsymbol{\mu})}
$$

Khoảng cách tới tâm, đo bằng số độ lệch chuẩn theo từng hướng. Bắt được những tổ hợp lạ mà từng cột nhìn riêng thì bình thường. [Luyện tập](/practice/khoang-cach-mahalanobis).

### Điểm z bền vững

$$
z_i = \frac{0{,}6745\, (x_i - \operatorname{med}(x))}{\operatorname{med}(\lvert x - \operatorname{med}(x) \rvert)}
$$

Dùng trung vị thay cho trung bình nên không bị chính những giá trị lạ kéo lệch. Quá 3,5 thì đáng ngờ. [Luyện tập](/practice/z-ben-vung).

### Điểm của isolation forest

$$
s(\mathbf{x}) = 2^{-\mathbb{E}[h(\mathbf{x})] / c(n)}, \qquad c(n) = 2 H_{n-1} - \frac{2(n - 1)}{n}
$$

$h$ là số lần cắt để cô lập được $\mathbf{x}$, $H_{n-1}$ là số điều hòa. Càng gần 1 thì càng dễ bị tách ra, tức là càng lạ. [Luyện tập](/practice/diem-co-lap).

## Chuỗi thời gian

### Tự tương quan

$$
\rho_k = \frac{\sum_{t = k+1}^{n} (x_t - \bar{x})(x_{t-k} - \bar{x})}{\sum_{t=1}^{n} (x_t - \bar{x})^2}
$$

Hôm nay giống $k$ ngày trước tới đâu. Đỉnh ở $k = 7$ là dấu hiệu của nhịp tuần. [Luyện tập](/practice/tu-tuong-quan).

### AR và sai phân

$$
x_t = c + \sum_{i=1}^{p} \phi_i\, x_{t-i} + \varepsilon_t, \qquad \Delta x_t = x_t - x_{t-1}
$$

Mô hình tự hồi quy bậc $p$. Chuỗi có xu hướng thì lấy sai phân trước, đó là chữ I trong ARIMA. [Luyện tập](/practice/hoc-ar).

### MASE

$$
\text{MASE} = \frac{\frac{1}{h} \sum_{t} \lvert y_t - \hat{y}_t \rvert}{\frac{1}{n - m} \sum_{t=m+1}^{n} \lvert y_t - y_{t-m} \rvert}
$$

So với cách đoán lười nhất: lấy giá trị cùng kỳ trước, $m$ là độ dài mùa. Nhỏ hơn 1 mới đáng dùng. Không vỡ khi $y_t = 0$ như MAPE.

## Gợi ý

### Phân rã ma trận

$$
\hat{r}_{ui} = \mu + b_u + b_i + \mathbf{p}_u^\top \mathbf{q}_i, \qquad \mathbf{p}_u = (\mathbf{Q}_u^\top \mathbf{Q}_u + \lambda \mathbf{I})^{-1} \mathbf{Q}_u^\top \mathbf{r}_u
$$

Bên phải là nửa vòng ALS khi bỏ qua các độ lệch $b$: giữ yên $\mathbf{Q}$, giải ridge cho từng người. $\mathbf{Q}_u$ gồm các món người $u$ đã chấm. [Luyện tập](/practice/mot-vong-als).

### MMR, xếp lại cho đa dạng

$$
\operatorname*{arg\,max}_{i \notin S} \ \lambda\, \text{rel}(i) - (1 - \lambda) \max_{j \in S} \text{sim}(i, j)
$$

Chọn dần từng món, món nào giống những món đã chọn thì bị trừ điểm. Dùng được cả cho đoạn văn bản trong RAG. [Luyện tập](/practice/mmr-da-dang).

### Luật kết hợp: support, confidence, lift

$$
\text{supp}(A) = \frac{n_A}{n}, \qquad \text{conf}(A \to B) = \frac{n_{AB}}{n_A}, \qquad \text{lift}(A \to B) = \frac{\text{conf}(A \to B)}{\text{supp}(B)}
$$

$n_{AB}$ là số hóa đơn có cả hai món. Lift bằng 1 nghĩa là hai món không liên quan, lớn hơn 1 là hay đi cùng nhau. [Luyện tập](/practice/mua-gi-kem-gi).

### Loss RankNet

$$
\mathcal{L} = \sum_{(i, j)\,:\, y_i > y_j} \log\left( 1 + e^{-(s_i - s_j)} \right)
$$

Phạt khi món được thích hơn ($y_i > y_j$) lại có điểm $s_i$ thấp hơn. LambdaRank nhân mỗi cặp với mức NDCG thay đổi khi đổi chỗ hai món. [Luyện tập](/practice/loss-ranknet).

## Chuẩn bị dữ liệu và chọn mô hình

### Chuẩn hóa

$$
x' = \frac{x - \mu_{\text{train}}}{\sigma_{\text{train}}}, \qquad x' = \frac{x - \min_{\text{train}}}{\max_{\text{train}} - \min_{\text{train}}}
$$

Luôn tính $\mu$, $\sigma$, min, max trên tập train rồi áp cho tập test. Tính trên cả hai là rò rỉ dữ liệu.

### TF-IDF

$$
\text{tfidf}(t, d) = \text{tf}(t, d)\cdot\log\frac{N}{\text{df}(t)}
$$

Từ hay gặp trong một văn bản nhưng hiếm trong cả kho thì có trọng số cao. scikit-learn cộng thêm 1 để làm trơn.

### Target encoding có làm mềm

$$
\tilde{y}_c = \frac{n_c\,\bar{y}_c + m\,\bar{y}}{n_c + m}
$$

Thay mỗi nhóm bằng trung bình nhãn của nó, kéo về trung bình chung khi nhóm ít mẫu. Phải tính theo fold để không rò rỉ.

### Phân tích bias–variance

$$
\mathbb{E}\left[(y - \hat{f}(\mathbf{x}))^2\right] = \left(\mathbb{E}[\hat{f}] - f\right)^2 + \operatorname{Var}(\hat{f}) + \sigma^2
$$

Sai số do mô hình quá đơn giản, do quá nhạy với dữ liệu, và do nhiễu không ai bỏ được.

### Kiểm định chéo k lần

$$
\text{CV} = \frac{1}{K}\sum_{k=1}^{K}\text{score}\left(\hat{f}^{(-k)},\ \mathcal{D}_k\right)
$$

Mỗi phần dữ liệu lần lượt làm tập kiểm tra. Báo cáo cả trung bình lẫn độ lệch chuẩn giữa các lần.

### Box–Cox

$$
x^{(\lambda)} = \begin{cases} \dfrac{x^{\lambda} - 1}{\lambda} & \lambda \ne 0 \\[0.9em] \log x & \lambda = 0 \end{cases}
$$

Một cái núm nối liền từ giữ nguyên, căn bậc hai, log tới nghịch đảo. Chỉ nhận số dương, có số âm thì dùng Yeo–Johnson. [Bài học](/lesson/dac-trung-va-du-lieu-bang).

### Sai số khi chọn trong M mô hình

$$
\lvert \hat{R} - R \rvert \le \sqrt{\frac{\log(2M / \delta)}{2n}}
$$

Đúng cho mọi mô hình cùng lúc, với xác suất ít nhất $1 - \delta$. $n$ là số mẫu test. 1.000 mẫu và 20 mô hình thì lệch được tới 5,8 điểm phần trăm. [Bài học](/lesson/overfitting-va-danh-gia-mo-hinh).

### Chặn theo số chiều VC

$$
R \le \hat{R}_{\mathrm{train}} + \sqrt{\frac{h \left( \log\frac{2n}{h} + 1 \right) + \log\frac{4}{\delta}}{n}}
$$

$h$ là số điểm nhiều nhất mà họ mô hình tô được theo mọi kiểu. Bộ phân loại tuyến tính với $d$ đặc trưng có $h = d + 1$. [Luyện tập](/practice/dem-kieu-to).
