# PHASE 3: VIẾT NỘI DUNG CHUYÊN SÂU CHO [THAY BẰNG: Module 0 / Module 1 / Module 2 / Module 3 / Module 4 / Module 5]

## BỐI CẢNH
Đọc `PROGRESS.md`, `src/data/curriculum.json` và kiểm tra cấu trúc các component trong `src/components/lesson/`.
Trong phiên này, bạn **CHỈ viết nội dung đầy đủ cho toàn bộ các bài học thuộc [THAY BẰNG: Module X]** theo đúng danh sách trong `curriculum.json`. Không chỉnh sửa các module khác.

## TIÊU CHUẨN CHẤT LƯỢNG NỘI DUNG (NGHIÊM CẤM LÀM ẨU)
- **Độ sâu học thuật:** Viết bằng Tiếng Việt mạch lạc, chính xác như sách giáo khoa kỹ thuật hiện đại (giữ nguyên thuật ngữ chuyên ngành tiếng Anh kèm giải thích khi xuất hiện lần đầu). Độ dài tối thiểu **1.000–1.500 từ/bài**.
- **Anti-Placeholder:** Nghiêm cấm viết tóm tắt hời hợt hoặc để bất kỳ chuỗi nào như `TODO`, `Coming soon`, `TBD`, `... // tự hoàn thiện`.
- **Cấu trúc bắt buộc cho MỌI bài học trong Module này (đủ 6 phần):**
  1. **Trực giác (Intuition):** Bài toán thực tế đặt vấn đề trước khi vào công thức.
  2. **Toán học chặt chẽ (Mathematical Foundation):** Dùng cú pháp KaTeX chuẩn (`$...$` và `$$...$$`). Giải thích rõ ý nghĩa từng ký hiệu và **kích thước (shape)** của mọi vector/ma trận/tensor.
  3. **Trực quan hóa & Tài liệu Video:**
     - Gắn đúng `visualizerId` từ Phase 2 cho các bài có visualizer tương ứng, kèm hướng dẫn ngắn "Thử làm gì với visualizer này?" (2–3 thí nghiệm nhỏ).
     - Gắn mục video học thuật tham khảo (3Blue1Brown, StatQuest, Andrej Karpathy, Stanford CS229/CS231n...). **BẮT BUỘC:** Không tự bịa đặt YouTube Video ID trong trí nhớ. Nếu môi trường có internet, hãy verify ID qua `https://www.youtube.com/oembed`; nếu không thể verify, hãy dùng chế độ `searchQuery` an toàn trong `VideoEmbed.tsx` thay vì điền bừa một ID có nguy cơ chết link.
  4. **Code thực hành (`CodeBlock`):** Code Python sạch, đầy đủ `import`, type hint, chú thích từng dòng, ưu tiên cài đặt từ đầu bằng NumPy thuần trước rồi đối chiếu với PyTorch/scikit-learn. Đảm bảo đoạn code chạy thật không lỗi cú pháp hay lệch shape và cung cấp `expectedOutput` chính xác.
  5. **Bẫy thường gặp trong Production (Production Pitfalls):** Ít nhất 2 lỗi thực chiến cụ thể (ví dụ: log-sum-exp trick tránh overflow, data leakage khi fit scaler trên toàn tập dữ liệu, broadcasting sai ngầm...).
  6. **Kiểm tra hiểu bài (`InteractiveQuiz` + Mini Coding Exercise):**
     - Tối thiểu **3 câu trắc nghiệm mang tính tư duy/chẩn đoán** (không hỏi định nghĩa học vẹt), có giải thích rõ tại sao đáp án đúng và tại sao các đáp án nhiễu lại sai.
     - 1 bài tập coding ngắn kèm lời giải chuẩn trong `CollapsibleSolution`.

## KIỂM TRA NHANH TRƯỚC KHI KẾT THÚC MODULE
1. Chạy `npx tsc --noEmit` -> 0 lỗi.
2. Kiểm tra nhanh tất cả công thức KaTeX trong các file bài học vừa viết bằng Node script (`katex.renderToString(..., { throwOnError: true })`) để chắc chắn 0 lỗi syntax LaTeX.
3. Nếu môi trường có Python, chạy thử các snippet NumPy/Python vừa viết để chắc chắn không có bug runtime.
4. Cập nhật tiến độ `[Module X = DONE]` trong `PROGRESS.md` và dừng lại.
