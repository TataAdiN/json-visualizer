<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { JsonValue } from '@/types/json'
import { useTheme } from '@/composables/useTheme'
import { useToast } from '@/composables/useToast'
import { useJsonEditor } from '@/composables/useJsonEditor'
import { useTreeState } from '@/composables/useTreeState'
import { useJsonSearch } from '@/composables/useJsonSearch'
import AppHeader from '@/components/AppHeader.vue'
import JsonEditorPanel from '@/components/JsonEditorPanel.vue'
import JsonTreePanel from '@/components/JsonTreePanel.vue'
import AppFooter from '@/components/AppFooter.vue'
import AppToast from '@/components/AppToast.vue'

const { theme, toggleTheme } = useTheme()
const { showToast } = useToast()
const {
  rawInput,
  parsedData,
  validation,
  stats,
  handleInput,
  formatInput,
  minifyInput,
  loadExample,
  clearInput,
  loadFromFile,
} = useJsonEditor()

const {
  autoExpandCount,
  autoExpandOnView,
  isCollapsed,
  toggleNode,
  expandNode,
  expandPaths,
  expandAll,
  collapseAll,
  initForData,
} = useTreeState()

const treePanelRef = ref<InstanceType<typeof JsonTreePanel> | null>(null)
const treeContainerRef = computed(() => treePanelRef.value?.treeContainerRef ?? null)

const {
  searchOptions,
  totalMatches,
  currentMatchIndex,
  isSearching,
  pinnedIndexByPath,
  nextMatch,
  prevMatch,
  resetSearch,
} = useJsonSearch(treeContainerRef, parsedData, expandPaths)

watch([parsedData, autoExpandCount], ([next]) => {
  initForData(next)
  if (!next) resetSearch()
})

async function handleCopyNode(value: JsonValue): Promise<void> {
  const textToCopy =
    typeof value === 'object' && value !== null ? JSON.stringify(value, null, 2) : String(value)

  try {
    await navigator.clipboard.writeText(textToCopy)
    showToast('Copied', 'Sub-tree JSON copied to clipboard!', 'success')
  } catch (err) {
    showToast('Error', `Clipboard error: ${String(err)}`, 'danger')
  }
}
</script>

<template>
  <div class="decor-circle decor-1"></div>
  <div class="decor-circle decor-2"></div>

  <div class="container-fluid min-vh-100 d-flex flex-column py-3 px-md-4 main-layout">
    <AppHeader
      :theme="theme"
      :has-data="Boolean(parsedData)"
      @expand-all="expandAll"
      @collapse-all="collapseAll(parsedData)"
      @toggle-theme="toggleTheme"
    />

    <div class="row flex-grow-1 g-4 mb-3 align-items-stretch">
      <JsonEditorPanel
        :raw-input="rawInput"
        :validation="validation"
        @update:raw-input="handleInput"
        @format="formatInput"
        @minify="minifyInput"
        @load-example="loadExample"
        @clear="clearInput"
        @drop-file="loadFromFile"
      />

      <JsonTreePanel
        ref="treePanelRef"
        :parsed-data="parsedData"
        :stats="stats"
        :search-options="searchOptions"
        :total-matches="totalMatches"
        :current-match-index="currentMatchIndex"
        :is-searching="isSearching"
        :is-collapsed="isCollapsed"
        :pinned-index-by-path="pinnedIndexByPath"
        :auto-expand-count="autoExpandCount"
        :auto-expand-on-view="autoExpandOnView"
        @update:auto-expand-count="autoExpandCount = $event"
        @update:auto-expand-on-view="autoExpandOnView = $event"
        @load-example="loadExample"
        @toggle-node="toggleNode"
        @expand-node="expandNode"
        @copy-node="handleCopyNode"
        @prev-match="prevMatch"
        @next-match="nextMatch"
      />
    </div>

    <AppFooter />
  </div>

  <AppToast />
</template>
