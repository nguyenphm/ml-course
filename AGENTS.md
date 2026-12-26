# AGENTS.md

Hướng dẫn cho mọi AI agent làm việc trong repo này. Tech stack, cấu trúc bài học và quy chuẩn KaTeX nằm trong `CLAUDE.md`; đọc file đó trước khi viết code hoặc nội dung.

## Làm việc theo phase

Bốn phase đầu đã xong, Phase 5 nâng cấp khóa học theo nhận xét của người dùng (xem `PROGRESS.md`). Phiên nào chạy lại một phase thì chỉ làm đúng phase mà người dùng yêu cầu, rồi dừng lại. Không tự bắt đầu phase nào khi chưa được yêu cầu.

| Phase | Prompt | Phạm vi |
|---|---|---|
| 1 | `docs/prompts/phase-1-scaffold.md` | Khung dự án, layout, routing, component dùng chung, `curriculum.json` |
| 2 | `docs/prompts/phase-2-visualizers.md` | 7 visualizer và trang `/playground` |
| 3 | `docs/prompts/phase-3-module-content.md` | Nội dung một module; chạy lại 6 lần, mỗi lần một module |
| 4 | `docs/prompts/phase-4-verification.md` | `npm run verify` với 5 lớp hậu kiểm |

- Phase 5 không có prompt riêng. Số bài, tên module và cấu trúc bài trong prompt cũ đã thay đổi; khi khác nhau thì theo `CLAUDE.md`.
- Prompt trong `docs/prompts/` là bản gốc của người dùng, không sửa. Với Phase 3, thay `[THAY BẰNG: ...]` trong yêu cầu của phiên, giữ nguyên file mẫu.
- Từ Phase 2 trở đi, đọc `PROGRESS.md` trước khi làm. `PROGRESS.md` do Phase 1 tạo.
- Chỉ đánh dấu DONE khi mọi tiêu chí của phase đã chạy thật và đạt.

## Trước khi báo xong

- `npx tsc --noEmit` và `npm run lint`: 0 lỗi.
- `npm run build`: thành công.
- `npm test`: khi sửa code trong `src/lib/`.
- Sửa nội dung: `npm run check -- <slug hoặc id>` để kiểm tra KaTeX, link và chạy thật code Python, SQL (cách cài Python: `docs/content-format.md`), rồi `npm run notebooks` nếu có sửa bài học.
- Sửa code chạy Python hoặc SQL, thêm khối code hoặc bài tập: thêm `npm run check:browser -- <slug hoặc id>` để thử trong trình duyệt thật.
- Thay đổi lớn: `npm run verify` đạt cả 5 lớp.
- Lệnh nào chưa chạy được thì nói rõ, không ghi là đã đạt.

## Skill UI/UX

Skill nằm trong `.claude/skills/`. Agent không tự nạp skill thì đọc trực tiếp `SKILL.md`.

| Skill | Khi nào dùng |
|---|---|
| `frontend-design` | Đầu Phase 1: chọn hướng thẩm mỹ, bảng màu, typography |
| `ui-ux-pro-max` | Tra mẫu thiết kế, style, bảng màu, cặp font, quy tắc UX bằng script tìm kiếm |
| `emil-design-eng` | Hoàn thiện component: hover, press, drawer, tooltip, easing |
| `choreograph` | Khi nhiều phần tử chuyển động cùng lúc |
| `web-design-guidelines` | Rà soát accessibility và UX trước khi kết thúc phase |

Khi skill mâu thuẫn với nhau hoặc với dự án, thứ tự ưu tiên là: yêu cầu của người dùng, prompt của phase, `CLAUDE.md`, `frontend-design`, rồi tới các skill còn lại. Cụ thể:

- Hướng thiết kế đã chốt: tài liệu kỹ thuật kiểu Stripe Docs / Distill.pub, mặc định dark mode, 3 cột trên desktop và drawer trên mobile.
- Tiêu đề và nút tiếng Việt viết hoa chữ đầu câu, không theo Title Case của `web-design-guidelines`.
- Font phải hiển thị đủ dấu tiếng Việt.
- `ui-ux-pro-max` có thể gợi ý bố cục landing page (hero, CTA). Không áp dụng cho trang bài học.
- Không thêm GSAP hay thư viện animation chỉ vì skill gợi ý; ưu tiên CSS transition.

Script tìm kiếm chạy từ thư mục gốc, cần Python 3, không cần cài thêm gói:

```bash
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "sidebar navigation" --domain ux
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "lazy route" --stack react
```

Nguồn, commit và giấy phép của từng skill: `.claude/skills/SOURCES.md`. Đọc lại nội dung trước khi cập nhật skill từ upstream.
