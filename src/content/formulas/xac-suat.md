---
title: Xác suất
description: Cách đếm, cách cộng, nhân và lật ngược xác suất, cùng các phân phối gặp hằng ngày.
---

## Quy tắc cơ bản

### Xác suất có điều kiện

$$
P(A \mid B) = \frac{P(A \cap B)}{P(B)}, \quad P(B) > 0
$$

Xác suất của $A$ khi đã biết $B$ xảy ra: chỉ xét những trường hợp có $B$, rồi đếm xem trong đó bao nhiêu phần có $A$.

### Công thức Bayes

$$
P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}
$$

Đổi chiều điều kiện: từ "bệnh thì xét nghiệm dương tính" sang "dương tính thì có bệnh". Dùng khi biết tỉ lệ ban đầu $P(A)$ và độ tin cậy của bằng chứng $P(B \mid A)$.
