import { ref } from 'vue'
import type { JsonValue } from '@/types/json'
import { collectAutoCollapsedPaths, collectCollapsiblePaths } from '@/utils/jsonParser'

export const EXPAND_COUNT_OPTIONS = [5, 10, 15, 20] as const

export function useTreeState() {
  const collapsedPaths = ref<Set<string>>(new Set())
  const autoExpandCount = ref<number>(5)
  const autoExpandOnView = ref<boolean>(false)

  function isCollapsed(pathKey: string): boolean {
    return collapsedPaths.value.has(pathKey)
  }

  function toggleNode(pathKey: string): void {
    const next = new Set(collapsedPaths.value)
    if (next.has(pathKey)) {
      next.delete(pathKey)
    } else {
      next.add(pathKey)
    }
    collapsedPaths.value = next
  }

  function expandNode(pathKey: string): void {
    if (!collapsedPaths.value.has(pathKey)) return
    const next = new Set(collapsedPaths.value)
    next.delete(pathKey)
    collapsedPaths.value = next
  }

  function expandPaths(pathKeys: string[]): void {
    if (pathKeys.length === 0) return
    const next = new Set(collapsedPaths.value)
    let changed = false
    for (const key of pathKeys) {
      if (next.delete(key)) {
        changed = true
      }
    }
    if (changed) {
      collapsedPaths.value = next
    }
  }

  function expandAll(): void {
    if (collapsedPaths.value.size === 0) return
    collapsedPaths.value = new Set()
  }

  function collapseAll(data: JsonValue | null): void {
    if (!data) return
    collapsedPaths.value = new Set(collectCollapsiblePaths(data))
  }

  function initForData(data: JsonValue | null): void {
    if (!data) {
      collapsedPaths.value = new Set()
      return
    }
    collapsedPaths.value = new Set(collectAutoCollapsedPaths(data, autoExpandCount.value))
  }

  return {
    collapsedPaths,
    autoExpandCount,
    autoExpandOnView,
    isCollapsed,
    toggleNode,
    expandNode,
    expandPaths,
    expandAll,
    collapseAll,
    initForData,
  }
}
