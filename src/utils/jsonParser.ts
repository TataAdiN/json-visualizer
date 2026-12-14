import type { JsonValue, TreeStats, ValidationResult } from '@/types/json'

export const MOCK_JSON: JsonValue = {
  appName: 'JSON Visualizer',
  version: 2.1,
  status: 'Production Ready',
  isPremium: true,
  config: null,
  releaseDate: '2026-08-21T21:12:00Z',
  developer: {
    organization: 'Google Deepmind',
    roles: ['AI', 'Engineer', 'Visualizer'],
    details: {
      active: true,
      loc: 'Global Workspace',
      rating: 4.95,
    },
  },
  modules: [
    {
      name: 'Live Bracket Parser',
      supportedBrackets: ['{}', '[]'],
      errorsShown: false,
      perf_score: 100,
    },
    {
      name: 'Dynamic Visualizer',
      interactive: true,
      dataTypes: ['string', 'number', 'boolean', 'null', 'object', 'array'],
    },
    {
      name: 'Highlighter Finder',
      features: {
        keysMatching: true,
        valuesMatching: true,
        caseSensitiveOption: true,
      },
    },
  ],
}

export function getErrorLineAndCol(
  text: string,
  position: number | null | undefined,
): { line: number; col: number } | null {
  if (position === undefined || position === null || position < 0) return null
  const sub = text.substring(0, position)
  const lines = sub.split('\n')
  return {
    line: lines.length,
    col: lines[lines.length - 1].length + 1,
  }
}

export function validateJSON(text: string): ValidationResult {
  const trimmed = text.trim()
  if (!trimmed) {
    return { valid: false, message: 'Empty Input', type: 'empty' }
  }

  const isBracketValid =
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))

  if (!isBracketValid) {
    return {
      valid: false,
      message: 'JSON root structure must be an Object {} or an Array []',
      type: 'bracket-error',
    }
  }

  try {
    const data = JSON.parse(text) as JsonValue
    return { valid: true, data }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err)
    const posMatch = errMsg.match(/at position (\d+)/i) || errMsg.match(/char (\d+)/i)
    let lineInfo = ''

    if (posMatch) {
      const pos = parseInt(posMatch[1], 10)
      const loc = getErrorLineAndCol(text, pos)
      if (loc) {
        lineInfo = ` at Line ${loc.line}, Col ${loc.col}`
      }
    }

    return {
      valid: false,
      message: `SyntaxError: ${errMsg.replace(/at position \d+/i, '').trim()}${lineInfo}`,
      type: 'syntax-error',
    }
  }
}

export function computeTreeStats(data: JsonValue | null): TreeStats {
  if (data === null || typeof data !== 'object') {
    return { totalKeys: 0, maxDepth: 0 }
  }

  let totalKeys = 0
  let maxDepth = 0

  function walk(node: JsonValue, depth: number): void {
    if (depth > maxDepth) maxDepth = depth
    if (node === null || typeof node !== 'object') return

    const isArray = Array.isArray(node)
    const keys = Object.keys(node)
    for (const key of keys) {
      if (!isArray) totalKeys++
      const child = isArray ? node[Number(key)] : node[key]
      walk(child, depth + 1)
    }
  }

  walk(data, 1)
  return { totalKeys, maxDepth }
}

export function collectCollapsiblePaths(
  data: JsonValue | null,
  parentPath = '',
): string[] {
  if (data === null || typeof data !== 'object') return []

  const keys = Object.keys(data)
  if (keys.length === 0) return []

  const paths: string[] = [parentPath]
  const isArray = Array.isArray(data)

  for (const key of keys) {
    const nextPath = parentPath ? `${parentPath}.${key}` : key
    const child = isArray ? data[Number(key)] : data[key]
    if (child !== null && typeof child === 'object') {
      paths.push(...collectCollapsiblePaths(child, nextPath))
    }
  }

  return paths
}

export function collectAutoCollapsedPaths(
  data: JsonValue | null,
  autoExpandCount = 5,
  nodeThreshold = 100,
): string[] {
  if (data === null || typeof data !== 'object') return []

  let totalNodes = 0
  function countNodes(node: JsonValue): boolean {
    totalNodes++
    if (totalNodes > nodeThreshold) return true
    if (node === null || typeof node !== 'object') return false
    const values = Array.isArray(node) ? node : Object.values(node)
    for (const child of values) {
      if (countNodes(child)) return true
    }
    return false
  }

  if (!countNodes(data)) return []

  const collapsed: string[] = []

  function walk(node: JsonValue, parentPath: string): void {
    if (node === null || typeof node !== 'object') return
    const keys = Object.keys(node)
    if (keys.length === 0) return

    const isArray = Array.isArray(node)
    let expandableIndex = 0

    for (const key of keys) {
      const nextPath = parentPath ? `${parentPath}.${key}` : key
      const child = isArray ? node[Number(key)] : node[key]
      const isExpandable =
        child !== null && typeof child === 'object' && Object.keys(child).length > 0

      if (isExpandable) {
        if (expandableIndex >= autoExpandCount) {
          collapsed.push(nextPath)
        } else {
          walk(child, nextPath)
        }
        expandableIndex++
      }
    }
  }

  walk(data, '')
  return collapsed
}
