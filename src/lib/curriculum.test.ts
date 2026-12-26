import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findLesson, isExtra, lessonEntries, mainEntries } from './curriculum.ts'

test('lộ trình chính tự đủ: không bài nào đòi học trước một bài đào sâu', () => {
  for (const { lesson } of mainEntries)
    for (const slug of lesson.prerequisites) {
      const before = findLesson(slug)
      assert.ok(before && !isExtra(before.lesson), `${lesson.slug} cần ${slug}`)
    }
})

test('dự án và bài ngoài các chặng Chuyên đề không bao giờ là bài đào sâu', () => {
  const main = new Set(mainEntries.map(({ lesson }) => lesson.slug))
  for (const { lesson } of lessonEntries)
    if (lesson.kind === 'project' || !lesson.group?.startsWith('Chuyên đề')) assert.ok(main.has(lesson.slug), lesson.slug)
  assert.ok(main.size < lessonEntries.length)
})
