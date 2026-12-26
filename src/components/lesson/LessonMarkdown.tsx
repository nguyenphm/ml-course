import type { Root } from 'mdast'
import { memo, type ComponentProps } from 'react'
import Markdown, { type Components, type Options } from 'react-markdown'
import { Link } from 'react-router-dom'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import type { Processor } from 'unified'
import { parseQuiz } from '../../lib/content/quiz'
import { parseVideo } from '../../lib/content/video'
import { SITE_URL } from '../../lib/site'
import { ScrollArea } from '../ScrollArea'
import { CodeBlock } from './CodeBlock'
import { CollapsibleSolution } from './CollapsibleSolution'
import { Figure } from './Figure'
import { InlineMath } from './InlineMath'
import { InteractiveQuiz } from './InteractiveQuiz'
import { MathBlock } from './MathBlock'
import { SchemaPanel } from './SchemaPanel'
import { VideoEmbed } from './VideoEmbed'
import { VisualizerSlot } from './VisualizerSlot'
import { remarkLessonBlocks, type LessonBlock } from './lessonBlocks'
import { remarkInlineMath } from './remarkInlineMath'

interface LessonMarkdownProps {
  slug: string
  /** Markdown, hoặc cây mà readLesson đã đọc sẵn. */
  markdown: string | Root
  /** Tiền tố cho id tiêu đề, để tiêu đề trong lời giải không trùng với tiêu đề của bài. */
  idPrefix?: string
}

function ContentError({ what, error }: { what: string; error: unknown }) {
  return (
    <p role="alert" className="rounded-md border border-bad p-4 font-sans text-sm">
      Không đọc được khối {what}. {error instanceof Error ? error.message : String(error)}
    </p>
  )
}

function Block({ slug, block }: { slug: string; block: LessonBlock }) {
  switch (block.kind) {
    case 'code':
      return <CodeBlock {...block} scope={slug} />
    case 'math':
      return <MathBlock expression={block.expression} />
    case 'visualizer':
      return <VisualizerSlot visualizerId={block.id} />
    case 'schema':
      return <SchemaPanel names={block.tables} />
    case 'solution':
      return (
        <CollapsibleSolution title={block.title}>
          <LessonMarkdown slug={slug} markdown={block.markdown} idPrefix="loi-giai-" />
        </CollapsibleSolution>
      )
    case 'video':
      try {
        return <VideoEmbed {...parseVideo(block.json)} />
      } catch (error) {
        return <ContentError what="video" error={error} />
      }
    case 'quiz':
      try {
        return <InteractiveQuiz storageKey={`${slug}/${block.id}`} questions={parseQuiz(block.json)} />
      } catch (error) {
        return <ContentError what="quiz" error={error} />
      }
  }
}

/** Notebook lưu địa chỉ đầy đủ của trang để mở được ở nơi khác. Mở ngay tại đây thì dùng lại đường dẫn nội bộ. */
const local = (url: string) => (url.startsWith(SITE_URL) ? `/${url.slice(SITE_URL.length).replace(/^#\//, '')}` : url)

function Anchor({ href: address = '', children }: ComponentProps<'a'>) {
  const href = local(address)
  // HashRouter dùng phần sau dấu # cho route, nên link tới một mục phải đi qua ?muc=.
  if (href.startsWith('#')) {
    return (
      <Link className="link" to={{ search: `?muc=${href.slice(1)}` }}>
        {children}
      </Link>
    )
  }
  if (href.startsWith('/')) {
    return (
      <Link className="link" to={href}>
        {children}
      </Link>
    )
  }
  return (
    <a className="link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

/** Đặt cây đã đọc sẵn vào chỗ của bước đọc Markdown. */
function remarkFromTree(this: Processor, tree: Root) {
  this.parser = () => tree
}

export const LessonMarkdown = memo(function LessonMarkdown({ slug, markdown, idPrefix }: LessonMarkdownProps) {
  const components = {
    a: Anchor,
    table: ({ children }: ComponentProps<'table'>) => (
      <ScrollArea label="Bảng" className="table-scroll">
        <table>{children}</table>
      </ScrollArea>
    ),
    img: ({ src: address = '', alt = '' }: ComponentProps<'img'>) => {
      const src = local(address)
      // "/images/..." trỏ vào thư mục public, phải thêm base path của GitHub Pages.
      return <Figure src={src.startsWith('/') ? import.meta.env.BASE_URL + src.slice(1) : src} alt={alt} />
    },
    'inline-math': InlineMath,
    'lesson-block': ({ block }: { block: string }) => <Block slug={slug} block={JSON.parse(block) as LessonBlock} />,
  } as Components
  const ready = typeof markdown !== 'string'
  const plugins: Options['remarkPlugins'] = ready
    ? [[remarkFromTree, markdown]]
    : [remarkGfm, remarkMath, remarkInlineMath, [remarkLessonBlocks, { idPrefix }]]

  return (
    <div className="prose">
      <Markdown remarkPlugins={plugins} components={components}>
        {ready ? '' : markdown}
      </Markdown>
    </div>
  )
})
