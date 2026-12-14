import type { JsonValue, SearchMatch, SearchMatchAncestor, SearchOptions } from '@/types/json'

const YIELD_EVERY_NODES = 2500

function countOccurrences(text: string, needle: string, caseSensitive: boolean): number {
  const haystack = caseSensitive ? text : text.toLowerCase()
  let count = 0
  let pos = 0
  while (true) {
    const idx = haystack.indexOf(needle, pos)
    if (idx === -1) break
    count++
    pos = idx + needle.length
  }
  return count
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

interface StackFrame {
  node: JsonValue
  nodeKey: string | null
  pathKey: string
  ancestors: SearchMatchAncestor[]
}

export async function findSearchMatchesAsync(
  data: JsonValue | null,
  options: SearchOptions,
  isCancelled: () => boolean,
): Promise<SearchMatch[]> {
  const query = options.query.trim()
  if (!data || !query || (!options.searchKeys && !options.searchValues)) {
    return []
  }

  const needle = options.caseSensitive ? query : query.toLowerCase()
  const matches: SearchMatch[] = []
  let processed = 0

  const stack: StackFrame[] = [
    {
      node: data,
      nodeKey: null,
      pathKey: '',
      ancestors: [],
    },
  ]

  while (stack.length > 0) {
    if (isCancelled()) return []

    const frame = stack.pop()!
    const { node, nodeKey, pathKey, ancestors } = frame
    processed++

    if (processed % YIELD_EVERY_NODES === 0) {
      await yieldToMain()
      if (isCancelled()) return []
    }

    if (nodeKey !== null && options.searchKeys) {
      const keyHits = countOccurrences(nodeKey, needle, options.caseSensitive)
      for (let i = 0; i < keyHits; i++) {
        matches.push({ pathKey, target: 'key', occurrenceIndex: i, ancestors })
      }
    }

    const isObj = node !== null && typeof node === 'object'
    if (!isObj) {
      if (options.searchValues) {
        const valText = typeof node === 'string' ? `"${node}"` : String(node)
        const valHits = countOccurrences(valText, needle, options.caseSensitive)
        for (let i = 0; i < valHits; i++) {
          matches.push({ pathKey, target: 'value', occurrenceIndex: i, ancestors })
        }
      }
      continue
    }

    const isArray = Array.isArray(node)
    const keys = Object.keys(node)
    // Push in reverse so DFS visits children in natural top-to-bottom order
    for (let i = keys.length - 1; i >= 0; i--) {
      const k = keys[i]
      const childPath = pathKey ? `${pathKey}.${k}` : k
      const child = isArray ? node[Number(k)] : node[k]
      const nextAncestors: SearchMatchAncestor[] = [
        ...ancestors,
        { parentPath: pathKey, childPath, indexInParent: i },
      ]
      stack.push({
        node: child,
        nodeKey: isArray ? null : k,
        pathKey: childPath,
        ancestors: nextAncestors,
      })
    }
  }

  return matches
}
