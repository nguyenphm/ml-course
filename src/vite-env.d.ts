/// <reference types="vite/client" />
declare module '@fontsource/*'
declare module '@fontsource-variable/*'

declare module 'virtual:content-index' {
  const index: import('../scripts/content-index.ts').ContentIndex
  export default index
}

declare module 'virtual:content-counts' {
  const counts: import('../scripts/content-index.ts').ContentCounts
  export default counts
}
