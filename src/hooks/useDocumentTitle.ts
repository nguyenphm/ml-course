import { useEffect } from 'react'
import { courseTitle } from '../lib/curriculum'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${courseTitle}` : courseTitle
  }, [title])
}
