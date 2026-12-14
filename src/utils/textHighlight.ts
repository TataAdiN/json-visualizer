import type { HighlightSegment } from '@/types/json'

export function splitHighlightSegments(
  text: string,
  query: string,
  caseSensitive: boolean,
): HighlightSegment[] {
  const trimmed = query.trim()
  if (!trimmed) {
    return [{ text, isMatch: false }]
  }

  const escaped = trimmed.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')
  const regex = new RegExp(`(${escaped})`, caseSensitive ? 'g' : 'gi')
  const parts = text.split(regex)

  if (parts.length === 1) {
    return [{ text, isMatch: false }]
  }

  const target = caseSensitive ? trimmed : trimmed.toLowerCase()
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      isMatch: (caseSensitive ? part : part.toLowerCase()) === target,
    }))
}
