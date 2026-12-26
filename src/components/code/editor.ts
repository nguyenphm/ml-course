// Phần nặng của trình soạn code (CodeMirror), tải riêng khi người học bắt đầu sửa code.
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { python } from '@codemirror/lang-python'
import { sql, SQLite } from '@codemirror/lang-sql'
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search'
import { Annotation, EditorState } from '@codemirror/state'
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import tables from '../../data/database.json'

export interface EditorOptions {
  parent: HTMLElement
  text: string
  label: string
  language: 'python' | 'sql'
  onChange: (text: string) => void
  /** Ctrl+Enter và Shift+Enter. `advance`: phím Shift+Enter, notebook dùng để nhảy sang ô kế tiếp. */
  onRun?: (advance: boolean) => void
}

export interface EditorHandle {
  setText: (text: string) => void
  focus: (at?: { x: number; y: number }) => void
  destroy: () => void
}

/** Cùng bảng màu với code tĩnh do shiki tô; biến CSS khai báo trong src/styles/index.css. */
const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.operatorKeyword, tags.controlKeyword, tags.moduleKeyword, tags.definitionKeyword], color: 'var(--code-keyword)' },
  { tag: [tags.operator, tags.compareOperator, tags.arithmeticOperator], color: 'var(--code-keyword)' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--code-string)' },
  { tag: [tags.number, tags.bool, tags.null, tags.self, tags.standard(tags.variableName)], color: 'var(--code-constant)' },
  { tag: [tags.function(tags.variableName), tags.function(tags.definition(tags.variableName)), tags.function(tags.propertyName), tags.className, tags.definition(tags.className)], color: 'var(--code-function)' },
  { tag: [tags.comment, tags.meta], color: 'var(--code-comment)' },
])

const theme = EditorView.theme({
  '&': { background: 'transparent', color: 'var(--text)', fontSize: '0.875rem' },
  // Viền focus do .code-editor trong index.css vẽ, để ô nhập tạm lúc chờ tải cũng có.
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.65', fontVariantLigatures: 'none' },
  '.cm-content': { padding: '0.75rem 0', caretColor: 'var(--accent)' },
  '.cm-line': { padding: '0 1rem 0 0.5rem' },
  // Cột số dòng đứng yên khi cuộn ngang, nên phải có nền để code không lộ ra phía dưới.
  '.cm-gutters': { background: 'var(--surface)', color: 'var(--muted)', border: 'none', paddingLeft: '0.25rem' },
  '.cm-activeLine': { background: 'color-mix(in oklab, var(--raised) 45%, transparent)' },
  '.cm-activeLineGutter': { background: 'transparent', color: 'var(--text)' },
  '.cm-cursor': { borderLeftColor: 'var(--accent)', borderLeftWidth: '2px' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': {
    background: 'color-mix(in oklab, var(--accent) 28%, transparent)',
  },
  '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': { background: 'var(--raised)', outline: '1px solid var(--control)' },
  '.cm-selectionMatch': { background: 'color-mix(in oklab, var(--accent) 16%, transparent)' },
  '.cm-panels, .cm-tooltip': { background: 'var(--raised)', color: 'var(--text)', border: '1px solid var(--line)' },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': { background: 'var(--accent)', color: 'var(--on-accent)' },
  '.cm-panel input, .cm-panel button': { font: 'inherit' },
})

/** Gõ vài chữ là có gợi ý tên bảng và tên cột của cơ sở dữ liệu mẫu. */
const sqlSupport = () =>
  sql({ dialect: SQLite, upperCaseKeywords: true, schema: Object.fromEntries(tables.map(({ name, columns }) => [name, columns.map((column) => column.name)])) })

const PHRASES = {
  Find: 'Tìm', Replace: 'Thay bằng', next: 'tiếp', previous: 'trước', all: 'tất cả', replace: 'thay', 'replace all': 'thay hết',
  'match case': 'phân biệt hoa thường', 'by word': 'theo từ', regexp: 'regex', close: 'đóng', Completions: 'Gợi ý',
}

/** Đánh dấu thay đổi do trang đưa vào, để không báo ngược lại như thể người học vừa gõ. */
const external = Annotation.define<boolean>()

export function createEditor({ parent, text, label, language, onChange, onRun }: EditorOptions): EditorHandle {
  // Các bản đã báo ra ngoài mà trang chưa trả lại. Gõ nhanh thì bản cũ quay về khi khung đã có chữ mới hơn;
  // ghi đè bản cũ đó vào khung sẽ làm mất chữ vừa gõ.
  let sent: string[] = []
  const run = (advance: boolean) => () => {
    onRun?.(advance)
    return onRun !== undefined
  }
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: text,
      extensions: [
        keymap.of([
          { key: 'Mod-Enter', run: run(false) },
          { key: 'Shift-Enter', run: run(true) },
          ...closeBracketsKeymap,
          ...completionKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          ...searchKeymap,
          // Phím Tab thụt dòng; bấm Esc rồi Tab để rời khung soạn bằng bàn phím.
          indentWithTab,
        ]),
        lineNumbers(),
        history(),
        drawSelection(),
        indentUnit.of('    '),
        EditorState.tabSize.of(4),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        highlightActiveLine(),
        highlightActiveLineGutter(),
        highlightSelectionMatches(),
        search({ top: true }),
        language === 'sql' ? sqlSupport() : python(),
        syntaxHighlighting(colors),
        theme,
        EditorState.phrases.of(PHRASES),
        EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
        EditorView.updateListener.of((update) => {
          if (!update.docChanged || update.transactions.some((transaction) => transaction.annotation(external))) return
          const next = update.state.doc.toString()
          sent.push(next)
          onChange(next)
        }),
      ],
    }),
  })
  return {
    setText: (next) => {
      const echo = sent.lastIndexOf(next)
      if (echo >= 0) {
        sent = sent.slice(echo + 1)
        return
      }
      sent = []
      if (next === view.state.doc.toString()) return
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: next }, annotations: external.of(true) })
    },
    focus: (at) => {
      view.focus()
      const position = at && view.posAtCoords(at)
      if (position !== null && position !== undefined) view.dispatch({ selection: { anchor: position } })
    },
    destroy: () => view.destroy(),
  }
}
