/** Font của KaTeX và dấu hiệu trong LaTeX cho biết sẽ cần font đó. */
const FONTS: readonly (readonly [RegExp, string])[] = [
  [/\$/, '1em KaTeX_Main'],
  [/\$/, 'italic 1em KaTeX_Math'],
  [/\\(?:mathbf|boldsymbol)/, 'bold 1em KaTeX_Main'],
  [/\\boldsymbol/, 'italic bold 1em KaTeX_Math'],
  [/\\mathbb/, '1em KaTeX_AMS'],
  [/\\mathcal/, '1em KaTeX_Caligraphic'],
  [/\\(?:sum|prod|int)|\\[bB]ig/, '1em KaTeX_Size1'],
  [/\\(?:sum|prod|int)|\\[bB]ig/, '1em KaTeX_Size2'],
]

/**
 * Tải sẵn font công thức. Trình duyệt chỉ tải font khi đã vẽ tới chữ dùng nó, rồi phải tính lại bố cục cả trang khi font
 * về. Gọi ngay lúc có nội dung thì font thường về trước khi vẽ.
 */
export function loadMathFonts(markdown: string) {
  for (const [sign, font] of FONTS) {
    // Tải hỏng thì trình duyệt sẽ tự thử lại lúc vẽ.
    if (sign.test(markdown)) document.fonts.load(font).catch(() => {})
  }
}
