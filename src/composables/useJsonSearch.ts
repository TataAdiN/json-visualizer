import { nextTick, onUnmounted, reactive, ref, shallowRef, watch, type Ref } from 'vue'
import type { JsonValue, SearchMatch, SearchOptions } from '@/types/json'
import { findSearchMatchesAsync } from '@/utils/jsonSearch'

const SEARCH_DEBOUNCE_MS = 250

export function useJsonSearch(
  containerRef: Ref<HTMLElement | null>,
  parsedData: Ref<JsonValue | null>,
  onExpandPaths: (paths: string[]) => void,
) {
  const searchOptions = reactive<SearchOptions>({
    query: '',
    searchKeys: true,
    searchValues: true,
    caseSensitive: false,
  })

  const matches = shallowRef<SearchMatch[]>([])
  const totalMatches = ref(0)
  const currentMatchIndex = ref(-1)
  const isSearching = ref(false)
  const pinnedIndexByPath = ref<Record<string, number>>({})

  let debounceTimer: ReturnType<typeof setTimeout> | null = null
  let searchRunId = 0

  function clearActiveHighlight(): void {
    const active = containerRef.value?.querySelector('mark.search-match-active')
    active?.classList.remove('search-match-active')
  }

  async function activateMatch(index: number): Promise<void> {
    const list = matches.value
    if (index < 0 || index >= list.length) {
      clearActiveHighlight()
      return
    }

    currentMatchIndex.value = index
    const match = list[index]

    const pathsToExpand: string[] = ['']
    const nextPinned: Record<string, number> = {}
    for (const anc of match.ancestors) {
      pathsToExpand.push(anc.parentPath, anc.childPath)
      nextPinned[anc.parentPath] = anc.indexInParent
    }

    pinnedIndexByPath.value = nextPinned
    onExpandPaths(pathsToExpand)

    await nextTick()
    await nextTick()
    clearActiveHighlight()

    if (!containerRef.value) return
    const escapedPath =
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(match.pathKey)
        : match.pathKey.replace(/"/g, '\\"')

    const targetEl = containerRef.value.querySelector<HTMLElement>(
      `[data-match-path="${escapedPath}"][data-match-target="${match.target}"]`,
    )
    const marks = targetEl?.querySelectorAll<HTMLElement>('mark.search-match')
    const activeMark = marks?.[match.occurrenceIndex] ?? marks?.[0]

    if (activeMark) {
      activeMark.classList.add('search-match-active')
      activeMark.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'nearest',
      })
    }
  }

  async function runSearch(runId: number): Promise<void> {
    const isCancelled = () => runId !== searchRunId
    const found = await findSearchMatchesAsync(parsedData.value, searchOptions, isCancelled)
    if (isCancelled()) return

    matches.value = found
    totalMatches.value = found.length
    isSearching.value = false

    if (found.length === 0) {
      currentMatchIndex.value = -1
      pinnedIndexByPath.value = {}
      clearActiveHighlight()
      return
    }

    // Auto-expand ancestor paths for up to the first 50 matches so founded nodes are visibly open
    const initialExpandPaths = new Set<string>([''])
    const limit = Math.min(found.length, 50)
    for (let i = 0; i < limit; i++) {
      for (const anc of found[i].ancestors) {
        initialExpandPaths.add(anc.parentPath)
        initialExpandPaths.add(anc.childPath)
      }
    }
    onExpandPaths(Array.from(initialExpandPaths))

    await activateMatch(0)
  }

  function nextMatch(): void {
    if (matches.value.length === 0) return
    const nextIdx = (currentMatchIndex.value + 1) % matches.value.length
    void activateMatch(nextIdx)
  }

  function prevMatch(): void {
    if (matches.value.length === 0) return
    const prevIdx = (currentMatchIndex.value - 1 + matches.value.length) % matches.value.length
    void activateMatch(prevIdx)
  }

  function resetSearch(): void {
    searchRunId++
    if (debounceTimer) clearTimeout(debounceTimer)
    searchOptions.query = ''
    matches.value = []
    totalMatches.value = 0
    currentMatchIndex.value = -1
    isSearching.value = false
    pinnedIndexByPath.value = {}
    clearActiveHighlight()
  }

  watch(
    () => [
      searchOptions.query,
      searchOptions.searchKeys,
      searchOptions.searchValues,
      searchOptions.caseSensitive,
      parsedData.value,
    ],
    () => {
      searchRunId++
      const runId = searchRunId
      if (debounceTimer) clearTimeout(debounceTimer)

      if (!parsedData.value || !searchOptions.query.trim()) {
        matches.value = []
        totalMatches.value = 0
        currentMatchIndex.value = -1
        isSearching.value = false
        pinnedIndexByPath.value = {}
        clearActiveHighlight()
        return
      }

      isSearching.value = true
      debounceTimer = setTimeout(() => {
        void runSearch(runId)
      }, SEARCH_DEBOUNCE_MS)
    },
  )

  onUnmounted(() => {
    searchRunId++
    if (debounceTimer) clearTimeout(debounceTimer)
  })

  return {
    searchOptions,
    totalMatches,
    currentMatchIndex,
    isSearching,
    pinnedIndexByPath,
    nextMatch,
    prevMatch,
    resetSearch,
  }
}
