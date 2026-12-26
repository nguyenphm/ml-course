"""Bộ 40 bài toán đố tiếng Việt tự soạn, ghi vào public/data/toan-do.csv.

Cột: cau (số thứ tự), de_bai, dap_so (số nguyên, tính bằng biểu thức viết cạnh đề để không sai số học).
Chạy từ thư mục gốc: python scripts/data/toan_do.py
"""

import csv
from pathlib import Path

DE = [
    ("Quán bán 45 ly trà đá, mỗi ly 3 nghìn đồng, và 20 tô phở, mỗi tô 40 nghìn đồng. Quán thu bao nhiêu nghìn đồng?", "45*3 + 20*40"),
    ("Lan có 50 nghìn đồng. Lan mua 3 quyển vở giá 12 nghìn đồng mỗi quyển. Lan còn lại bao nhiêu nghìn đồng?", "50 - 3*12"),
    ("Một xe buýt có 28 khách. Đến trạm, 9 người xuống và 14 người lên. Đến trạm sau, một phần ba số khách trên xe xuống. Trên xe còn bao nhiêu khách?", "(28-9+14)*2//3"),
    ("Mẹ mua 2 kg cam giá 35 nghìn đồng mỗi kg và 3 kg xoài giá 28 nghìn đồng mỗi kg. Mẹ đưa 200 nghìn đồng. Người bán trả lại bao nhiêu nghìn đồng?", "200 - 2*35 - 3*28"),
    ("Một lớp có 36 học sinh, trong đó số nữ gấp đôi số nam. Lớp có bao nhiêu học sinh nữ?", "36//3*2"),
    ("Hùng đọc một quyển sách 240 trang. Ngày đầu đọc 35 trang, ngày thứ hai đọc gấp đôi ngày đầu. Còn bao nhiêu trang chưa đọc?", "240 - 35 - 70"),
    ("Một cửa hàng giảm giá 20% cho chiếc áo giá 350 nghìn đồng. Mua 2 chiếc phải trả bao nhiêu nghìn đồng?", "350*80//100*2"),
    ("Bể nước chứa 600 lít. Vòi A chảy 12 lít mỗi phút, vòi B chảy 8 lít mỗi phút. Mở cả hai vòi vào bể đang có sẵn 100 lít thì sau bao nhiêu phút bể đầy?", "(600-100)//(12+8)"),
    ("Năm nay mẹ 34 tuổi, con 6 tuổi. Sau bao nhiêu năm nữa thì tuổi mẹ gấp 3 lần tuổi con?", "(34-3*6)//2"),
    ("Một người đi xe máy 40 km/giờ trong 2 giờ, sau đó đi 30 km/giờ trong 3 giờ. Người đó đi được tất cả bao nhiêu km?", "40*2 + 30*3"),
    ("Quán có 8 bàn, mỗi bàn 4 ghế. Chủ quán mua thêm 3 bàn, mỗi bàn 6 ghế, và bỏ đi 5 ghế hỏng. Quán còn bao nhiêu ghế?", "8*4 + 3*6 - 5"),
    ("Có 5 hộp bánh, mỗi hộp 12 cái. Chia đều cho 15 em nhỏ thì mỗi em được mấy cái?", "5*12//15"),
    ("Tổng của hai số là 58, hiệu của chúng là 14. Số lớn là bao nhiêu?", "(58+14)//2"),
    ("Một công nhân làm 8 giờ mỗi ngày, mỗi giờ 45 nghìn đồng. Làm thêm giờ được trả gấp rưỡi. Ngày nào làm 10 giờ thì được bao nhiêu nghìn đồng?", "8*45 + 2*45*3//2"),
    ("Mỗi gói mì giá 4 nghìn đồng. Mua 10 gói được tặng 1 gói. Cần 33 gói thì phải trả ít nhất bao nhiêu nghìn đồng?", "30*4"),
    ("Khu vườn hình chữ nhật dài 25 m, rộng 16 m. Rào xung quanh và chừa một cổng rộng 3 m. Cần bao nhiêu mét rào?", "2*(25+16) - 3"),
    ("Một đàn có gà và thỏ, đếm được 20 cái đầu và 56 cái chân. Có bao nhiêu con thỏ?", "(56-2*20)//2"),
    ("Minh tiết kiệm 15 nghìn đồng mỗi tuần. Minh đã có 80 nghìn đồng và muốn mua đôi giày giá 260 nghìn đồng. Cần bao nhiêu tuần nữa?", "(260-80)//15"),
    ("Tàu chạy từ 7 giờ 45 phút đến 11 giờ 20 phút. Tàu chạy tất cả bao nhiêu phút?", "(11*60+20) - (7*60+45)"),
    ("Một cuộn vải dài 60 m. May một bộ áo dài hết 4 m, may một cái khăn hết 2 m. May 9 bộ áo dài thì phần vải còn lại may được bao nhiêu khăn?", "(60-9*4)//2"),
    ("Lớp học có 5 tổ, mỗi tổ 8 bạn. Có 25% số bạn vắng mặt. Có bao nhiêu bạn đi học?", "5*8*75//100"),
    ("Cô giáo mua 6 hộp bút, mỗi hộp 24 cái. Cô phát cho 32 học sinh, mỗi em 4 cái. Cô còn lại bao nhiêu cái bút?", "6*24 - 32*4"),
    ("Một thùng có 48 chai nước. Ngày thứ nhất bán một nửa, ngày thứ hai bán 1/3 số còn lại. Trong thùng còn bao nhiêu chai?", "48//2*2//3"),
    ("Taxi tính 15 nghìn đồng cho km đầu tiên và 12 nghìn đồng cho mỗi km tiếp theo. Đi 9 km hết bao nhiêu nghìn đồng?", "15 + 8*12"),
    ("Nam cao hơn Bình 7 cm. Bình thấp hơn Cường 4 cm. Cường cao 162 cm. Nam cao bao nhiêu cm?", "162 - 4 + 7"),
    ("Bốn người bạn đi ăn hết 520 nghìn đồng và để lại thêm 10% cho nhân viên. Chia đều thì mỗi người trả bao nhiêu nghìn đồng?", "520*110//100//4"),
    ("Một trang trại có 120 con vịt. Bán 45 con, sau đó mua thêm số vịt bằng 2 lần số còn lại. Trang trại có tất cả bao nhiêu con vịt?", "(120-45)*3"),
    ("Máy in được 18 trang mỗi phút. In 3 bản của một tập tài liệu 84 trang hết bao nhiêu phút?", "3*84//18"),
    ("Hoa có số kẹo gấp 3 lần Mai. Hoa cho Mai 10 cái thì hai bạn có số kẹo bằng nhau. Lúc đầu Hoa có bao nhiêu cái kẹo?", "3*10"),
    ("Một bể cá hình hộp dài 50 cm, rộng 30 cm, mực nước cao 20 cm. Trong bể có bao nhiêu lít nước?", "50*30*20//1000"),
    ("Xe tải chở 35 bao gạo, mỗi bao 50 kg, và 20 bao ngô, mỗi bao 40 kg. Xe chỉ được chở tối đa 3000 kg. Xe còn chở thêm được bao nhiêu kg?", "3000 - 35*50 - 20*40"),
    ("Bà bán 3 chục trứng gà giá 35 nghìn đồng một chục và 2 chục trứng vịt giá 40 nghìn đồng một chục. Tiền vốn là 140 nghìn đồng. Bà lãi bao nhiêu nghìn đồng?", "3*35 + 2*40 - 140"),
    ("Hai xe cùng xuất phát từ hai thành phố cách nhau 300 km và chạy ngược chiều để gặp nhau, vận tốc 55 km/giờ và 45 km/giờ. Sau bao nhiêu giờ thì gặp nhau?", "300//(55+45)"),
    ("Một nhà hàng nhập 50 kg thịt. Mỗi ngày dùng 7 kg. Sau 4 ngày nhập thêm 20 kg. Sau 6 ngày kể từ lần nhập đầu, nhà hàng còn bao nhiêu kg thịt?", "50 - 7*6 + 20"),
    ("Trung bình cộng của 3 số là 24. Hai số là 19 và 30. Số còn lại là bao nhiêu?", "24*3 - 19 - 30"),
    ("Một cuốn sách có 96 trang. An đọc 1/4 cuốn sách vào thứ bảy và 40 trang vào chủ nhật. Phần còn lại chia đều cho 4 ngày thì mỗi ngày đọc bao nhiêu trang?", "(96 - 24 - 40)//4"),
    ("Giá xăng là 24 nghìn đồng một lít. Xe máy đi 100 km hết 2 lít. Đi 350 km thì tốn bao nhiêu nghìn đồng tiền xăng?", "350*2//100*24"),
    ("Có 100 ghế xếp thành các hàng, mỗi hàng 12 ghế. Hàng cuối cùng không đủ 12 ghế thì có bao nhiêu ghế?", "100 % 12"),
    ("Cửa hàng bán 3 cái bánh giá 25 nghìn đồng, mua lẻ thì 10 nghìn đồng một cái. Mua 11 cái theo cách rẻ nhất hết bao nhiêu nghìn đồng?", "3*25 + 2*10"),
    ("Tuần trước quán bán 200 suất, tuần này tăng 15%, tuần sau dự kiến giảm 10% so với tuần này. Tuần sau quán dự kiến bán bao nhiêu suất?", "200*115//100*90//100"),
]


def main() -> None:
    path = Path(__file__).parents[2] / "public/data/toan-do.csv"
    with path.open("w", encoding="utf-8", newline="") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["cau", "de_bai", "dap_so"])
        for i, (question, expression) in enumerate(DE, 1):
            out.writerow([i, question, eval(expression)])
    print(path.name, len(DE), "bài")


if __name__ == "__main__":
    main()
