---
title: Machine learning cổ điển
description: Hàm loss, độ đo, cây, k-NN, SVM, phân cụm và giảm chiều. Đủ dùng cho hầu hết bài toán dữ liệu bảng.
---

## Hồi quy

### Hồi quy tuyến tính

$$
\hat{\mathbf{y}} = \mathbf{X}\mathbf{w} + b, \qquad \hat{\mathbf{w}} = (\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\mathbf{y}
$$

$\mathbf{X}$: $(n \times d)$, $\mathbf{w}$: $(d,)$. Công thức bên phải coi cột toàn số 1 đã nằm trong $\mathbf{X}$. [Bài học](/lesson/hoi-quy-tuyen-tinh).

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

$\mathbf{z}_i$: $(K,)$ là logit của mẫu $i$. Mô hình chưa học gì có loss khoảng $\log K$.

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
