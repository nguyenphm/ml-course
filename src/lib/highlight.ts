import type { HighlighterCore } from 'shiki/core'

let highlighter: Promise<HighlighterCore> | undefined

// Chỉ đóng gói các ngôn ngữ mà bài học dùng, tải khi có khối code đầu tiên.
function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ])
    return createHighlighterCore({
      themes: [import('shiki/themes/github-dark-default.mjs'), import('shiki/themes/github-light-default.mjs')],
      langs: [
        import('shiki/langs/python.mjs'),
        import('shiki/langs/bash.mjs'),
        import('shiki/langs/json.mjs'),
        import('shiki/langs/yaml.mjs'),
        import('shiki/langs/sql.mjs'),
        import('shiki/langs/docker.mjs'),
      ],
      engine: createJavaScriptRegexEngine(),
    })
  })()
  return highlighter
}

/** Trả về HTML đã tô màu, hoặc null nếu ngôn ngữ không được hỗ trợ. */
export async function highlight(code: string, language: string): Promise<string | null> {
  const shiki = await getHighlighter()
  if (!shiki.getLoadedLanguages().includes(language)) return null
  return shiki.codeToHtml(code, {
    lang: language,
    themes: { dark: 'github-dark-default', light: 'github-light-default' },
    defaultColor: false,
    // Màu tên hàm của theme sáng hơi nhạt trên nền khối code (4.46:1), tăng lên để đạt 4.5:1.
    colorReplacements: { 'github-light-default': { '#8250df': '#7a47d6' } },
  })
}
