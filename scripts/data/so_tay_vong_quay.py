"""Sổ tay giả tưởng của chuỗi cửa hàng xe đạp Vòng Quay, dùng cho các bài RAG, agent, đánh giá LLM và dự án trợ lý tài liệu.

Mọi quy định, mã sản phẩm và con số đều do người soạn khóa học tự nghĩ ra. Ghi hai file:
- public/data/so-tay-vong-quay.json: danh sách mục, mỗi mục có ma, chuong, tieu_de, noi_dung.
- public/data/cau-hoi-vong-quay.json: câu hỏi, mỗi câu có cau_hoi, muc (mã các mục chứa đáp án), dap_an, loai.
  loai: "thẳng" hỏi gần giống chữ trong sổ, "nói khác" dùng từ khác hẳn, "mã số" có mã lỗi hoặc mã sản phẩm,
  "nhiều mục" phải ghép từ hai mục trở lên, "ngoài sổ" là câu sổ không có đáp án.
Chạy từ thư mục gốc: python scripts/data/so_tay_vong_quay.py
"""

import json
from pathlib import Path

SO_TAY = [
    # --- Cửa hàng ---
    ("CH-01", "Cửa hàng", "Giờ mở cửa", "Các cửa hàng Vòng Quay mở cửa từ 8 giờ 30 đến 20 giờ, từ thứ hai đến thứ bảy. Chủ nhật mở từ 9 giờ đến 17 giờ. Xưởng sửa chữa nhận xe sớm hơn cửa hàng 30 phút và ngừng nhận xe trước giờ đóng cửa 1 giờ. Cả hệ thống nghỉ 5 ngày Tết Nguyên đán, lịch cụ thể dán ở cửa trước Tết 2 tuần."),
    ("CH-02", "Cửa hàng", "Các chi nhánh", "Vòng Quay có 4 cửa hàng: Hải Châu và Sơn Trà ở Đà Nẵng, Hội An, và Huế. Hải Châu là cửa hàng lớn nhất, có đủ mọi mẫu xe và có xưởng sơn. Hội An chỉ bán xe thành phố và cho thuê xe, không nhận sửa xe điện. Huế và Sơn Trà có xưởng sửa chữa đầy đủ nhưng không có xưởng sơn."),
    ("CH-03", "Cửa hàng", "Đi thử xe", "Khách được chạy thử mọi mẫu xe trong 20 phút, để lại căn cước hoặc bằng lái tại quầy. Người dưới 16 tuổi phải có người lớn đi cùng. Riêng xe điện chỉ cho người từ 16 tuổi trở lên chạy thử, và nhân viên phải hướng dẫn phanh và mức trợ lực trước khi khách ra đường. Trời mưa thì chỉ chạy thử trong sân."),
    ("CH-04", "Cửa hàng", "Gửi xe cũ đổi xe mới", "Khách có thể mang xe đạp cũ tới đổi. Kỹ thuật viên định giá tại chỗ trong 15 phút theo tình trạng khung, bộ truyền động và bánh. Giá thu lại cao nhất bằng 40% giá xe mới cùng loại. Tiền thu lại chỉ được trừ vào hóa đơn mua xe mới, không trả bằng tiền mặt. Vòng Quay không thu xe điện cũ và xe không có giấy tờ mua."),
    # --- Đổi trả ---
    ("DT-01", "Đổi trả", "Thời hạn đổi trả chung", "Xe và phụ kiện được đổi hoặc trả trong 15 ngày kể từ ngày nhận hàng, với điều kiện còn hóa đơn, chưa trầy xước và chưa đi quá 20 km. Tiền được hoàn về đúng hình thức thanh toán ban đầu trong 3 đến 5 ngày làm việc. Khách thành viên hạng Vàng được kéo dài thời hạn thành 30 ngày."),
    ("DT-02", "Đổi trả", "Hàng không được đổi trả", "Không nhận đổi trả với: xe sơn theo yêu cầu, mũ bảo hiểm đã bóc tem, đồ lót và găng tay đã dùng, hàng thanh lý có tem màu cam, và thẻ quà tặng. Quy định này áp dụng cho mọi khách, kể cả thành viên. Hàng lỗi do nhà sản xuất thì vẫn được bảo hành như bình thường."),
    ("DT-03", "Đổi trả", "Đổi trả xe điện", "Xe điện chỉ được đổi trả trong 7 ngày và khi pin chưa sạc quá 10 lần. Số lần sạc được đọc từ hộp điều khiển, không dựa vào lời khách. Quy định này áp dụng cho mọi hạng thành viên, thay cho thời hạn đổi trả chung. Khách trả xe điện phải trả đủ bộ sạc và chìa khóa pin, thiếu món nào trừ tiền món đó."),
    ("DT-04", "Đổi trả", "Đổi cỡ xe", "Khách mua nhầm cỡ khung được đổi sang cỡ khác cùng mẫu trong 30 ngày, miễn phí lần đầu, kể cả khi đã đi quá 20 km, miễn là khung không móp méo. Từ lần thứ hai thu phí 200 nghìn đồng. Nếu cỡ cần đổi hết hàng, cửa hàng giữ xe cũ và báo ngày có hàng trong 24 giờ."),
    ("DT-05", "Đổi trả", "Trả hàng mua qua mạng", "Đơn mua trên trang web được trả tại bất kỳ cửa hàng nào hoặc gửi lại qua bên vận chuyển. Nếu lỗi do Vòng Quay giao sai hoặc giao hàng hỏng, cửa hàng chịu phí gửi. Nếu khách đổi ý, khách tự trả phí gửi. Khách nên quay video lúc mở thùng, vì khiếu nại trầy xước do vận chuyển chỉ được nhận trong 48 giờ."),
    # --- Bảo hành ---
    ("BH-01", "Bảo hành", "Bảo hành khung và phuộc", "Khung xe được bảo hành 5 năm, phuộc trước 2 năm, tính từ ngày ghi trên hóa đơn. Bảo hành chỉ dành cho lỗi mối hàn và lỗi vật liệu. Khung cong hoặc gãy do tai nạn, do chở quá tải hoặc do tự hàn thêm giá đỡ thì không được bảo hành."),
    ("BH-02", "Bảo hành", "Bảo hành linh kiện", "Bộ truyền động, phanh và bánh xe được bảo hành 12 tháng. Lốp, săm, má phanh, dây phanh và tay nắm là đồ hao mòn nên chỉ bảo hành 1 tháng. Phụ kiện mua rời như đèn, chuông, khóa được bảo hành 6 tháng, đổi mới chứ không sửa."),
    ("BH-03", "Bảo hành", "Bảo hành xe điện và pin", "Động cơ xe điện được bảo hành 24 tháng. Pin được bảo hành 24 tháng hoặc 500 lần sạc, tùy điều kiện nào tới trước. Pin được đổi mới nếu trong thời hạn đó dung lượng còn dưới 70%. Pin bị ngấm nước, bị mở vỏ hoặc sạc bằng bộ sạc không chính hãng thì mất bảo hành."),
    ("BH-04", "Bảo hành", "Thủ tục bảo hành", "Khách mang xe và hóa đơn, hoặc đọc số điện thoại đã mua hàng, tới bất kỳ xưởng nào của Vòng Quay. Kỹ thuật viên kiểm tra và trả lời trong 2 ngày làm việc. Nếu phải gửi về hãng thì tối đa 21 ngày. Trong lúc chờ quá 7 ngày, khách được mượn miễn phí một chiếc xe thành phố."),
    ("BH-05", "Bảo hành", "Gia hạn bảo hành", "Trong 30 ngày đầu, khách có thể mua thêm 12 tháng bảo hành cho động cơ và pin với giá 900 nghìn đồng. Gói gia hạn không áp dụng cho xe trẻ em và xe thanh lý. Gói đi theo xe, nên khi bán lại, chủ mới vẫn được hưởng nếu báo đổi tên trong 15 ngày."),
    # --- Giao hàng ---
    ("GH-01", "Giao hàng", "Phí và thời gian giao trong thành phố", "Đơn từ 1 triệu đồng trở lên được giao miễn phí trong bán kính 15 km quanh mỗi cửa hàng. Đơn nhỏ hơn thu 30 nghìn đồng. Đặt trước 14 giờ thì giao trong ngày, đặt sau 14 giờ thì giao vào hôm sau. Xe được lắp sẵn và chỉnh phanh trước khi giao."),
    ("GH-02", "Giao hàng", "Giao đi tỉnh khác", "Xe gửi đi tỉnh được đóng thùng, bàn đạp và tay lái tháo rời kèm dụng cụ lắp. Thời gian từ 3 đến 6 ngày làm việc. Phí 250 nghìn đồng cho mỗi xe, miễn phí với đơn từ 15 triệu đồng. Phụ kiện gửi đi tỉnh tính phí theo cân nặng, từ 25 nghìn đồng."),
    ("GH-03", "Giao hàng", "Giao xe điện", "Pin xe điện không được gửi bằng đường hàng không. Vì vậy xe điện đi tỉnh chỉ gửi bằng đường bộ, mất từ 5 đến 8 ngày làm việc, và phí là 400 nghìn đồng, không áp dụng miễn phí theo giá trị đơn. Pin được sạc sẵn khoảng 40% để an toàn khi vận chuyển."),
    ("GH-04", "Giao hàng", "Khách không có nhà", "Người giao gọi trước 30 phút. Nếu không liên lạc được, đơn được giao lại một lần nữa vào hôm sau, không thu thêm phí. Lần thứ ba trở đi thu 50 nghìn đồng mỗi lần. Đơn không giao được sau 7 ngày sẽ bị hủy, tiền hoàn lại sau khi trừ phí giao."),
    # --- Thanh toán ---
    ("TT-01", "Thanh toán", "Các hình thức thanh toán", "Vòng Quay nhận tiền mặt, chuyển khoản, thẻ ngân hàng và ví điện tử. Thẻ tín dụng quốc tế thu thêm 1,5% giá trị đơn. Trả tiền khi nhận hàng chỉ áp dụng cho đơn dưới 5 triệu đồng. Đơn đặt trước hàng chưa về phải cọc 30%."),
    ("TT-02", "Thanh toán", "Trả góp", "Đơn từ 6 triệu đồng được trả góp 6 hoặc 12 tháng. Kỳ hạn 6 tháng không tính lãi, trả trước 20%. Kỳ hạn 12 tháng tính phí 4% trên số tiền vay. Khách cần căn cước và đủ 20 tuổi. Hồ sơ được trả lời trong 30 phút. Hàng thanh lý không được trả góp."),
    ("TT-03", "Thanh toán", "Xuất hóa đơn công ty", "Khách cần hóa đơn cho công ty phải báo trong ngày mua và gửi mã số thuế, tên và địa chỉ công ty. Hóa đơn điện tử được gửi qua email trong 24 giờ. Sau ngày mua, cửa hàng không đổi được thông tin người mua trên hóa đơn."),
    ("TT-04", "Thanh toán", "Thẻ quà tặng", "Thẻ quà tặng có mệnh giá 200 nghìn, 500 nghìn và 1 triệu đồng, dùng được trong 12 tháng, tại mọi cửa hàng và trên trang web. Một đơn dùng được nhiều thẻ. Số dư còn lại được giữ trong thẻ, không đổi ra tiền mặt. Mất thẻ thì không cấp lại, trừ khi thẻ đã đăng ký tên."),
    # --- Thành viên ---
    ("TV-01", "Thành viên", "Các hạng thành viên", "Ai mua hàng cũng được mở thẻ thành viên miễn phí. Chi tiêu cộng dồn trong 12 tháng gần nhất quyết định hạng: hạng Bạc từ 3 triệu đồng, hạng Vàng từ 15 triệu đồng, hạng Kim cương từ 40 triệu đồng. Hạng được xét lại vào ngày 1 hằng tháng."),
    ("TV-02", "Thành viên", "Quyền lợi từng hạng", "Hạng Bạc được giảm 3% phụ kiện và 5% công sửa. Hạng Vàng được giảm 7% phụ kiện, 10% công sửa và bảo dưỡng miễn phí 2 lần mỗi năm. Hạng Kim cương được giảm 10% phụ kiện, 20% công sửa và bảo dưỡng miễn phí 4 lần mỗi năm. Giảm giá không áp dụng cho xe nguyên chiếc và hàng thanh lý."),
    ("TV-03", "Thành viên", "Tích điểm", "Mỗi 10 nghìn đồng chi tiêu được 1 điểm. 100 điểm đổi được 20 nghìn đồng khi mua phụ kiện hoặc trả công sửa. Điểm hết hạn sau 18 tháng. Đơn bị trả lại thì điểm của đơn đó bị trừ. Không tích điểm cho phần đã trả bằng thẻ quà tặng."),
    ("TV-04", "Thành viên", "Quà sinh nhật", "Trong tháng sinh nhật, thành viên được tặng một phiếu giảm 15% cho một món phụ kiện, tối đa 300 nghìn đồng. Phiếu không cộng dồn với giảm giá theo hạng: hệ thống tự lấy mức có lợi hơn cho khách. Khách phải khai ngày sinh trước tháng sinh nhật ít nhất 7 ngày."),
    # --- Sửa chữa ---
    ("SC-01", "Sửa chữa", "Bảng giá công sửa", "Vá săm 40 nghìn đồng. Thay săm 30 nghìn đồng, chưa tính tiền săm. Chỉnh phanh hoặc chỉnh đề 60 nghìn đồng. Cân vành 120 nghìn đồng một bánh. Thay xích 50 nghìn đồng tiền công. Bảo dưỡng tổng thể 350 nghìn đồng, gồm rửa, tra dầu, chỉnh phanh, chỉnh đề và siết lại toàn bộ ốc."),
    ("SC-02", "Sửa chữa", "Thời gian sửa", "Việc nhỏ như vá săm, chỉnh phanh làm ngay trong 30 phút. Bảo dưỡng tổng thể nhận hôm nay trả hôm sau. Sửa xe điện mất từ 2 đến 5 ngày làm việc. Mùa cao điểm từ tháng 5 đến tháng 8, thời gian có thể dài gấp đôi, khách nên đặt lịch trước qua trang web."),
    ("SC-03", "Sửa chữa", "Xe không mua ở Vòng Quay", "Xưởng nhận sửa mọi loại xe đạp, kể cả xe mua nơi khác, với cùng bảng giá. Riêng xe điện hãng khác chỉ nhận sửa phần cơ khí như phanh, xích, bánh. Vòng Quay không mở hộp pin và hộp điều khiển của hãng khác."),
    ("SC-04", "Sửa chữa", "Lịch bảo dưỡng nên theo", "Xe mới nên mang tới chỉnh miễn phí lần đầu sau 30 ngày hoặc 200 km. Sau đó, xe đi hằng ngày nên bảo dưỡng mỗi 6 tháng, xe leo núi mỗi 3 tháng. Xích nên được tra dầu mỗi 150 km và ngay sau khi đi mưa. Lốp nên thay khi gai mòn chỉ còn dưới 1 mm."),
    ("SC-05", "Sửa chữa", "Xe để quên ở xưởng", "Xe sửa xong được giữ miễn phí 14 ngày. Sau đó thu phí giữ xe 10 nghìn đồng mỗi ngày. Xưởng nhắn tin nhắc vào ngày thứ 7, 14 và 30. Sau 90 ngày không ai nhận, xe được chuyển vào kho và xử lý theo thông báo đã ghi trên phiếu nhận xe."),
    ("SC-06", "Sửa chữa", "Sơn lại xe", "Dịch vụ sơn chỉ có ở cửa hàng Hải Châu. Sơn một màu giá 900 nghìn đồng, hai màu 1,3 triệu đồng. Thời gian từ 7 đến 10 ngày. Khách chọn màu theo bảng có sẵn 24 màu. Sơn lại không làm mất bảo hành khung nếu do xưởng Vòng Quay làm."),
    # --- Xe điện ---
    ("XD-01", "Xe điện", "Các mẫu xe điện", "Mẫu VQ-E1 dùng pin 36 V 10 Ah, đi được khoảng 45 km mỗi lần sạc, nặng 19 kg, giá 14,5 triệu đồng. Mẫu VQ-E2 dùng pin 48 V 13 Ah, đi được khoảng 80 km, nặng 23 kg, giá 22,9 triệu đồng. Cả hai giới hạn trợ lực ở 25 km/giờ. Quãng đường thực tế giảm khi chở nặng, lên dốc hoặc ngược gió."),
    ("XD-02", "Xe điện", "Sạc pin đúng cách", "Sạc ở nơi khô, thoáng, xa vật dễ cháy, bằng bộ sạc đi kèm. Pin VQ-E1 sạc đầy mất 4 giờ, pin VQ-E2 mất 6 giờ. Không cần chờ cạn mới sạc. Để pin bền, giữ trong khoảng 20% đến 80% cho việc đi lại hằng ngày. Nếu cất xe quá một tháng, sạc tới khoảng 50% rồi tháo pin ra."),
    ("XD-03", "Xe điện", "Đi mưa và rửa xe điện", "Xe điện chịu được mưa vừa và nước bắn, không chịu được ngập. Không lội nước sâu quá trục giữa của bánh. Không rửa bằng vòi áp lực cao. Trước khi rửa phải tắt nguồn và tháo pin. Nếu xe bị ngập, đừng bật lên, hãy tháo pin và mang tới xưởng trong 24 giờ."),
    ("XD-04", "Xe điện", "Mã lỗi E01 đến E04", "E01: pin yếu, dưới 10%, hãy sạc. E02: cảm biến phanh kẹt nên động cơ không chạy, bóp nhả tay phanh vài lần, nếu còn thì mang tới xưởng. E03: động cơ quá nóng, dừng 15 phút cho nguội. E04: mất tín hiệu từ tay ga hoặc cảm biến bàn đạp, kiểm tra giắc cắm dưới khung."),
    ("XD-05", "Xe điện", "Mã lỗi E05 đến E08", "E05: pin quá nóng, dừng lại, tháo pin, để nơi mát ít nhất 1 giờ rồi mới sạc. E06: lỗi giao tiếp giữa màn hình và hộp điều khiển, tắt nguồn 30 giây rồi bật lại. E07: điện áp bộ sạc không đúng, ngừng sạc ngay và kiểm tra có đúng bộ sạc chính hãng không. E08: lỗi hộp điều khiển, không tự sửa, mang tới xưởng."),
    ("XD-06", "Xe điện", "Mua pin thay thế", "Pin thay cho VQ-E1 có mã PB-36, giá 3,2 triệu đồng. Pin thay cho VQ-E2 có mã PB-48, giá 5,6 triệu đồng. Hai loại không lắp lẫn được. Mang pin cũ tới đổi được giảm 300 nghìn đồng, và pin cũ được chuyển cho đơn vị tái chế. Không vứt pin cũ vào thùng rác."),
    ("XD-07", "Xe điện", "Mang xe điện lên tàu, máy bay", "Pin của cả hai mẫu vượt mức cho phép của hàng không, nên không mang lên máy bay được, dù ký gửi hay xách tay. Với tàu hỏa, xe phải gửi theo toa hàng và tháo pin riêng. Quy định của từng hãng thay đổi, nhân viên nên khuyên khách gọi hãng trước khi đi."),
    # --- Thuê xe ---
    ("TX-01", "Thuê xe", "Giá thuê xe", "Xe thành phố thuê 80 nghìn đồng một ngày, 400 nghìn đồng một tuần. Xe leo núi 150 nghìn đồng một ngày. Xe điện VQ-E1 220 nghìn đồng một ngày, chỉ cho thuê ở Hải Châu và Sơn Trà. Giá đã gồm mũ bảo hiểm và khóa. Thuê từ 5 xe trở lên được giảm 10%."),
    ("TX-02", "Thuê xe", "Đặt cọc và giấy tờ khi thuê", "Khách để lại 1 triệu đồng tiền cọc cho mỗi xe thường, 3 triệu đồng cho mỗi xe điện, cộng với một giấy tờ có ảnh. Tiền cọc được trả lại ngay khi trả xe nguyên vẹn. Người thuê xe điện phải đủ 18 tuổi."),
    ("TX-03", "Thuê xe", "Trả xe trễ, hỏng hoặc mất", "Trả trễ dưới 2 giờ không tính thêm. Trễ hơn tính thêm nửa ngày, quá 6 giờ tính một ngày. Thủng săm thì cửa hàng sửa miễn phí. Hỏng do va chạm thì khách trả theo bảng giá sửa. Mất xe thì đền 80% giá xe mới, trừ tiền cọc."),
    ("TX-04", "Thuê xe", "Trả xe ở cửa hàng khác", "Khách thuê ở Đà Nẵng có thể trả xe ở Hội An và ngược lại, phụ thu 50 nghìn đồng một xe. Dịch vụ này không áp dụng cho Huế và cho xe điện. Khách phải báo trước khi nhận xe để cửa hàng ghi vào phiếu."),
    # --- Kỹ thuật ---
    ("KT-01", "Kỹ thuật", "Chọn cỡ khung", "Người cao từ 150 đến 160 cm hợp khung cỡ S, từ 160 đến 170 cm cỡ M, từ 170 đến 182 cm cỡ L, trên 182 cm cỡ XL. Người nằm giữa hai cỡ nên chọn cỡ nhỏ nếu thích linh hoạt, cỡ lớn nếu đi đường dài. Khi đứng qua khung, nên còn cách khung ngang ít nhất 3 cm."),
    ("KT-02", "Kỹ thuật", "Xe cho trẻ em", "Mẫu VQ-K16 bánh 16 inch dành cho trẻ cao từ 100 đến 120 cm, có bánh phụ tháo được, giá 1,9 triệu đồng. Mẫu VQ-K20 bánh 20 inch dành cho trẻ cao từ 120 đến 140 cm, có 6 tốc độ, giá 2,8 triệu đồng. Nên chọn theo chiều cao, không theo tuổi. Đừng mua xe quá to để dành, trẻ khó giữ thăng bằng."),
    ("KT-03", "Kỹ thuật", "Áp suất lốp", "Xe thành phố bơm từ 50 đến 65 psi. Xe leo núi từ 28 đến 40 psi, đường sỏi thì bơm thấp. Xe trẻ em từ 25 đến 35 psi. Người nặng trên 80 kg nên bơm gần mức cao. Không bao giờ vượt con số in trên thành lốp. Kiểm tra áp suất mỗi 2 tuần."),
    ("KT-04", "Kỹ thuật", "Tải trọng tối đa", "Xe thành phố VQ-C26 chở tối đa 120 kg, tính cả người, hành lý và ghế trẻ em. Xe leo núi VQ-M29 chở tối đa 130 kg. Xe điện VQ-E1 chở tối đa 110 kg, VQ-E2 chở tối đa 130 kg. Giá đỡ phía sau chỉ chịu được 25 kg. Chở quá tải làm mất bảo hành khung."),
    ("KT-05", "Kỹ thuật", "Ghế trẻ em lắp sau", "Ghế trẻ em chỉ lắp được trên VQ-C26 và VQ-E2, cho bé từ 9 tháng tới 6 tuổi và nặng dưới 22 kg. Xưởng lắp miễn phí nếu mua ghế tại Vòng Quay, thu 80 nghìn đồng nếu khách mang ghế tới. Không lắp ghế trên xe leo núi vì khung không có lỗ bắt ốc."),
    ("KT-06", "Kỹ thuật", "Hai mẫu xe thường bán chạy", "VQ-C26 là xe thành phố, bánh 26 inch, 7 tốc độ, nặng 14 kg, có giỏ và chắn bùn, giá 4,2 triệu đồng. VQ-M29 là xe leo núi, bánh 29 inch, 11 tốc độ, phanh đĩa dầu, phuộc trước nhún 120 mm, nặng 13,5 kg, giá 11,8 triệu đồng."),
    # --- Khiếu nại ---
    ("KN-01", "Khiếu nại", "Tiếp nhận khiếu nại", "Mọi khiếu nại được ghi vào hệ thống trong ngày, dù khách nói tại quầy, gọi điện hay nhắn tin. Khách nhận mã theo dõi. Trưởng cửa hàng phải liên lạc lại trong 24 giờ. Nếu sau 7 ngày chưa giải quyết xong, khiếu nại tự chuyển lên quản lý vùng."),
    ("KN-02", "Khiếu nại", "Mức nhân viên được tự quyết", "Nhân viên quầy được tự quyết định đền bù tới 200 nghìn đồng để giữ hòa khí. Trưởng cửa hàng được quyết tới 2 triệu đồng. Trên mức đó phải có quản lý vùng đồng ý. Mọi khoản đền bù phải ghi lý do vào hệ thống trong ngày."),
    ("KN-03", "Khiếu nại", "Sự cố an toàn", "Nếu khách báo gãy khung, mất phanh, pin bốc khói hoặc có người bị thương, nhân viên phải dừng mọi việc khác, khuyên khách ngừng dùng xe, và gọi ngay đường dây an toàn nội bộ. Không hứa đền bù, không đổ lỗi cho ai. Giữ nguyên hiện trạng chiếc xe để kiểm tra, không tự ý sửa."),
    # --- Nhân viên ---
    ("NV-01", "Nhân viên", "Ngày phép", "Nhân viên chính thức có 14 ngày phép năm, cứ đủ 3 năm làm việc được cộng 1 ngày. Xin nghỉ từ 3 ngày trở lên phải báo trước 2 tuần. Phép chưa dùng được chuyển tối đa 5 ngày sang năm sau và phải dùng trước hết tháng 3. Nhân viên thử việc chưa có phép năm."),
    ("NV-02", "Nhân viên", "Ca làm và đổi ca", "Mỗi ca dài 8 giờ, nghỉ giữa ca 45 phút. Lịch ca được đăng trước 10 ngày. Muốn đổi ca, hai nhân viên tự thỏa thuận rồi báo trưởng cửa hàng trước 24 giờ. Không ai làm quá 6 ngày liên tiếp. Ca chủ nhật được cộng 50 nghìn đồng."),
    ("NV-03", "Nhân viên", "Hoa hồng bán hàng", "Nhân viên bán hàng được 1% giá trị xe và 3% giá trị phụ kiện. Tháng nào cửa hàng vượt chỉ tiêu, mức cho xe tăng thành 1,5%. Đơn bị trả lại trong thời hạn đổi trả thì hoa hồng bị trừ vào tháng sau. Hoa hồng trả cùng lương vào ngày 5."),
    ("NV-04", "Nhân viên", "Giảm giá cho nhân viên", "Nhân viên chính thức được mua tối đa 2 xe mỗi năm với giá giảm 25%, và phụ kiện giảm 30%. Xe mua giá nhân viên không được bán lại trong 12 tháng. Người nhà trực hệ được giảm 10%. Giá nhân viên không cộng dồn với hạng thành viên."),
    ("NV-05", "Nhân viên", "An toàn trong xưởng", "Người làm trong xưởng phải đeo kính bảo hộ khi mài, cắt và khi dùng khí nén. Pin đang tháo phải để trong tủ chống cháy. Cấm sạc pin qua đêm trong xưởng. Bình chữa cháy được kiểm tra mỗi 6 tháng. Tai nạn dù nhỏ cũng phải ghi vào sổ trong ngày."),
    ("NV-06", "Nhân viên", "Học việc và lên bậc thợ", "Thợ sửa xe có ba bậc. Từ bậc 1 lên bậc 2 cần 12 tháng và qua bài thi thực hành. Từ bậc 2 lên bậc 3 cần thêm 24 tháng và chứng chỉ sửa xe điện nội bộ. Chỉ thợ bậc 3 được mở hộp pin. Công ty trả học phí cho lần thi đầu tiên."),
    # --- Dữ liệu ---
    ("DL-01", "Dữ liệu khách hàng", "Thông tin được phép hỏi", "Khi mở thẻ thành viên, nhân viên chỉ hỏi tên, số điện thoại và ngày sinh. Địa chỉ chỉ hỏi khi giao hàng. Không chụp ảnh căn cước, chỉ xem rồi trả lại. Khách có quyền từ chối cho ngày sinh, khi đó không có quà sinh nhật."),
    ("DL-02", "Dữ liệu khách hàng", "Yêu cầu xóa hoặc xem dữ liệu", "Khách muốn xem hoặc xóa thông tin cá nhân thì gửi yêu cầu tại quầy hoặc qua email. Bộ phận dữ liệu trả lời trong 72 giờ. Thông tin trên hóa đơn phải giữ lại theo quy định kế toán nên không xóa được. Nhân viên không tự ý đọc thông tin của khách này cho khách khác."),
    ("DL-03", "Dữ liệu khách hàng", "Camera trong cửa hàng", "Camera ghi hình khu trưng bày, quầy thu tiền và cửa ra vào, không ghi trong phòng thử đồ và phòng nghỉ nhân viên. Hình được giữ 30 ngày rồi tự xóa. Chỉ trưởng cửa hàng và bộ phận an ninh được xem lại. Muốn trích hình cho người ngoài phải có văn bản của cơ quan chức năng."),
]

HOI = [
    # --- thẳng ---
    ("Chủ nhật cửa hàng mở cửa mấy giờ?", ["CH-01"], "9 giờ đến 17 giờ", "thẳng"),
    ("Khung xe được bảo hành mấy năm?", ["BH-01"], "5 năm", "thẳng"),
    ("Phí giao hàng đi tỉnh cho một chiếc xe đạp thường là bao nhiêu?", ["GH-02"], "250 nghìn đồng, miễn phí với đơn từ 15 triệu đồng", "thẳng"),
    ("Trả góp 12 tháng tính phí bao nhiêu phần trăm?", ["TT-02"], "4% trên số tiền vay", "thẳng"),
    ("Chi tiêu bao nhiêu thì lên hạng Vàng?", ["TV-01"], "15 triệu đồng trong 12 tháng gần nhất", "thẳng"),
    ("Điểm tích lũy hết hạn sau bao lâu?", ["TV-03"], "18 tháng", "thẳng"),
    ("Vá săm giá bao nhiêu?", ["SC-01"], "40 nghìn đồng", "thẳng"),
    ("Thuê xe thành phố một tuần giá bao nhiêu?", ["TX-01"], "400 nghìn đồng", "thẳng"),
    ("Nhân viên chính thức có bao nhiêu ngày phép năm?", ["NV-01"], "14 ngày, cứ đủ 3 năm được cộng 1 ngày", "thẳng"),
    ("Hình camera được giữ bao nhiêu ngày?", ["DL-03"], "30 ngày", "thẳng"),
    ("Lốp xe leo núi nên bơm áp suất bao nhiêu?", ["KT-03"], "28 đến 40 psi", "thẳng"),
    ("Sơn xe hai màu giá bao nhiêu và mất mấy ngày?", ["SC-06"], "1,3 triệu đồng, 7 đến 10 ngày", "thẳng"),
    ("Thẻ quà tặng dùng được trong bao lâu?", ["TT-04"], "12 tháng", "thẳng"),
    ("Hoa hồng bán phụ kiện là bao nhiêu phần trăm?", ["NV-03"], "3%", "thẳng"),
    ("Ghế trẻ em lắp được trên những mẫu xe nào?", ["KT-05"], "VQ-C26 và VQ-E2", "thẳng"),
    ("Khiếu nại phải được liên lạc lại trong bao lâu?", ["KN-01"], "24 giờ", "thẳng"),
    # --- nói khác ---
    ("Mua về nhà thấy không ưng thì gửi lại lấy tiền được không, trong mấy bữa?", ["DT-01"], "Được, trong 15 ngày, còn hóa đơn, chưa trầy xước và chưa đi quá 20 km", "nói khác"),
    ("Tôi cao mét sáu lăm thì lấy khung nào vừa?", ["KT-01"], "Cỡ M", "nói khác"),
    ("Tuần sau tôi đi công tác, shipper tới mà không ai ở nhà thì sao?", ["GH-04"], "Giao lại một lần vào hôm sau không thu phí, từ lần thứ ba thu 50 nghìn đồng, sau 7 ngày thì hủy đơn", "nói khác"),
    ("Đi xe lội nước ngập đường hôm bão, giờ phải làm gì?", ["XD-03"], "Không bật lên, tháo pin và mang tới xưởng trong 24 giờ", "nói khác"),
    ("Bao lâu thì nên đem xe đi tân trang cho êm?", ["SC-04"], "Mỗi 6 tháng với xe đi hằng ngày, mỗi 3 tháng với xe leo núi", "nói khác"),
    ("Con tôi cao một mét mốt, chọn xe nào?", ["KT-02"], "VQ-K16, bánh 16 inch", "nói khác"),
    ("Chiếc cũ ở nhà có bán lại cho shop được không?", ["CH-04"], "Được đổi khi mua xe mới, tối đa 40% giá xe mới cùng loại, không trả tiền mặt", "nói khác"),
    ("Tôi muốn các bạn xóa hết những gì đang lưu về tôi", ["DL-02"], "Gửi yêu cầu tại quầy hoặc qua email, trả lời trong 72 giờ, thông tin trên hóa đơn phải giữ lại", "nói khác"),
    ("Pin nên để dành bao nhiêu phần trăm nếu lâu ngày không đi?", ["XD-02"], "Khoảng 50% rồi tháo pin ra", "nói khác"),
    ("Có cho chạy vòng vòng trước khi quyết định mua không?", ["CH-03"], "Có, 20 phút, để lại căn cước hoặc bằng lái", "nói khác"),
    ("Xe hãng khác hư thắng có nhận làm không?", ["SC-03"], "Có, nhận mọi loại xe đạp với cùng bảng giá", "nói khác"),
    ("Quên lấy xe sửa cả tháng rồi có sao không?", ["SC-05"], "Giữ miễn phí 14 ngày, sau đó thu 10 nghìn đồng mỗi ngày", "nói khác"),
    ("Muốn bay vào Sài Gòn mà mang theo xe điện được không?", ["XD-07"], "Không, pin vượt mức cho phép của hàng không", "nói khác"),
    ("Hai đứa mình muốn hoán đổi lịch làm thì cần gì?", ["NV-02"], "Tự thỏa thuận rồi báo trưởng cửa hàng trước 24 giờ", "nói khác"),
    ("Sếp cần chứng từ để công ty thanh toán lại tiền mua xe", ["TT-03"], "Báo trong ngày mua, gửi mã số thuế, tên và địa chỉ công ty, hóa đơn gửi qua email trong 24 giờ", "nói khác"),
    ("Làm rớt xe thuê xuống sông, tìm không ra thì đền sao?", ["TX-03"], "Đền 80% giá xe mới, trừ tiền cọc", "nói khác"),
    # --- mã số ---
    ("Xe báo lỗi E05 thì làm gì?", ["XD-05"], "Pin quá nóng: dừng lại, tháo pin, để nơi mát ít nhất 1 giờ rồi mới sạc", "mã số"),
    ("Màn hình hiện E03 nghĩa là sao?", ["XD-04"], "Động cơ quá nóng, dừng 15 phút", "mã số"),
    ("E07 là lỗi gì?", ["XD-05"], "Điện áp bộ sạc không đúng, ngừng sạc và kiểm tra bộ sạc", "mã số"),
    ("Lỗi E02 xử lý thế nào?", ["XD-04"], "Cảm biến phanh kẹt, bóp nhả tay phanh vài lần, còn lỗi thì mang tới xưởng", "mã số"),
    ("PB-48 giá bao nhiêu?", ["XD-06"], "5,6 triệu đồng", "mã số"),
    ("VQ-M29 nặng bao nhiêu kg?", ["KT-06"], "13,5 kg", "mã số"),
    ("VQ-C26 chở được tối đa bao nhiêu?", ["KT-04"], "120 kg", "mã số"),
    ("VQ-E2 đi được bao xa một lần sạc?", ["XD-01"], "Khoảng 80 km", "mã số"),
    ("VQ-K20 dành cho trẻ cao bao nhiêu?", ["KT-02"], "120 đến 140 cm", "mã số"),
    ("Pin PB-36 lắp cho VQ-E2 được không?", ["XD-06"], "Không, hai loại không lắp lẫn được", "mã số"),
    # --- nhiều mục ---
    ("Tôi hạng Vàng, mua VQ-E2 được 12 ngày rồi, còn trả lại được không?", ["DT-03"], "Không, xe điện chỉ đổi trả trong 7 ngày, áp dụng cho mọi hạng", "nhiều mục"),
    ("Mua VQ-E2 gửi về Hà Nội thì tổng cộng trả bao nhiêu tiền?", ["XD-01", "GH-03"], "22,9 triệu đồng cộng 400 nghìn đồng phí gửi, tổng 23,3 triệu đồng", "nhiều mục"),
    ("Thành viên Kim cương đi bảo dưỡng tổng thể, đã hết lượt miễn phí, trả bao nhiêu?", ["SC-01", "TV-02"], "280 nghìn đồng, giảm 20% từ 350 nghìn đồng", "nhiều mục"),
    ("Tôi nặng 95 kg, muốn chở bé 18 kg bằng ghế sau thì mẫu nào chịu được?", ["KT-04", "KT-05"], "VQ-C26 chở tối đa 120 kg và VQ-E2 chở tối đa 130 kg đều được", "nhiều mục"),
    ("Mua trả góp 6 tháng cho VQ-M29 thì trả trước bao nhiêu?", ["TT-02", "KT-06"], "20% của 11,8 triệu đồng là 2,36 triệu đồng", "nhiều mục"),
    ("Thuê 6 chiếc xe thành phố một ngày hết bao nhiêu, chưa tính cọc?", ["TX-01"], "432 nghìn đồng, sau khi giảm 10%", "nhiều mục"),
    ("Sinh nhật tháng này, tôi hạng Bạc, mua đèn 400 nghìn đồng thì được giảm bao nhiêu?", ["TV-04", "TV-02"], "60 nghìn đồng, phiếu 15% lợi hơn mức 3% và không cộng dồn", "nhiều mục"),
    ("Xe điện mua ở Huế bị lỗi E08, mang ra cửa hàng Hội An sửa được không?", ["XD-05", "CH-02"], "Không, Hội An không nhận sửa xe điện", "nhiều mục"),
    ("Nhân viên mua VQ-E1 giá nhân viên thì còn bao nhiêu tiền?", ["NV-04", "XD-01"], "10,875 triệu đồng, giảm 25% từ 14,5 triệu đồng", "nhiều mục"),
    ("Khách đòi đền 1,5 triệu đồng vì giao xe trễ, nhân viên quầy có được quyết không?", ["KN-02"], "Không, nhân viên quầy chỉ được tới 200 nghìn đồng, phải để trưởng cửa hàng quyết", "nhiều mục"),
    # --- ngoài sổ ---
    ("Vòng Quay có bán xe máy điện không?", [], "Sổ tay không có thông tin", "ngoài sổ"),
    ("Cửa hàng Hải Châu nằm ở số mấy, đường nào?", [], "Sổ tay không có thông tin", "ngoài sổ"),
    ("Lương cơ bản của thợ bậc 2 là bao nhiêu?", [], "Sổ tay không có thông tin", "ngoài sổ"),
    ("Tuần tới có chương trình giảm giá xe nguyên chiếc không?", [], "Sổ tay không có thông tin", "ngoài sổ"),
    ("Xe VQ-M29 còn màu đỏ cỡ L không?", [], "Sổ tay không có thông tin", "ngoài sổ"),
    ("Có lớp dạy đi xe đạp cho người lớn không?", [], "Sổ tay không có thông tin", "ngoài sổ"),
    ("Khung xe làm bằng nhôm hay thép?", [], "Sổ tay không có thông tin", "ngoài sổ"),
    ("Ai là giám đốc của Vòng Quay?", [], "Sổ tay không có thông tin", "ngoài sổ"),
]


def main() -> None:
    codes = [code for code, *_ in SO_TAY]
    assert len(set(codes)) == len(codes)
    assert all(set(source) <= set(codes) for _, source, *_ in HOI)
    data = Path(__file__).parents[2] / "public/data"
    book = [dict(zip(("ma", "chuong", "tieu_de", "noi_dung"), row)) for row in SO_TAY]
    questions = [dict(zip(("cau_hoi", "muc", "dap_an", "loai"), row)) for row in HOI]
    for name, rows in (("so-tay-vong-quay", book), ("cau-hoi-vong-quay", questions)):
        text = "[\n" + ",\n".join(json.dumps(row, ensure_ascii=False) for row in rows) + "\n]\n"
        (data / f"{name}.json").write_text(text, encoding="utf-8")
        print(f"{name}.json: {len(rows)} dòng, {len(text.encode()) / 1000:.0f} KB")


if __name__ == "__main__":
    main()
