import { mergeDrafts, parseDrafts, replaceDrafts, useDrafts, type Drafts } from './drafts'
import { mergeNotebooks, parseNotebooks, replaceNotebooks, useNotebooks, type Notebooks } from './notebooks'
import { mergeProgress, parseProgress, replaceProgress, useProgress, type Progress } from './progress'
import { isRecord } from './store'

/** Mọi dữ liệu học tập trong trình duyệt, gộp vào một file để sao lưu hoặc chuyển máy. */
export interface Backup extends Progress {
  drafts: Drafts
  notebooks: Notebooks
}

export const useBackup = (): Backup => ({ ...useProgress(), drafts: useDrafts(), notebooks: useNotebooks() })

export const toFile = (backup: Backup) => ({ app: 'ml-course', version: 1, exportedAt: new Date().toISOString(), ...backup })

/** File xuất từ bản cũ không có bản nháp và notebook, lúc đó coi như rỗng. */
export function parseFile(text: string): Backup | null {
  try {
    const value: unknown = JSON.parse(text)
    if (!isRecord(value) || value.app !== 'ml-course' || value.version !== 1) return null
    const progress = parseProgress(value)
    const drafts = parseDrafts(value.drafts ?? {})
    const notebooks = parseNotebooks(value.notebooks ?? {})
    return progress && drafts && notebooks ? { ...progress, drafts, notebooks } : null
  } catch {
    return null
  }
}

export function restoreBackup({ drafts, notebooks, ...progress }: Backup, how: 'merge' | 'replace') {
  if (how === 'merge') {
    mergeProgress(progress)
    mergeDrafts(drafts)
    mergeNotebooks(notebooks)
  } else {
    replaceProgress(progress)
    replaceDrafts(drafts)
    replaceNotebooks(notebooks)
  }
}
