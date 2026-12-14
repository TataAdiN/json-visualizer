<script setup lang="ts">
import { computed, ref } from 'vue'
import type { JsonValue, SearchOptions, TreeStats } from '@/types/json'
import { EXPAND_COUNT_OPTIONS } from '@/composables/useTreeState'
import { useScrollPosition } from '@/composables/useScrollPosition'
import SearchBar from '@/components/SearchBar.vue'
import JsonTreeNode from '@/components/JsonTreeNode.vue'
import FloatingTreeNav from '@/components/FloatingTreeNav.vue'

const props = defineProps<{
  parsedData: JsonValue | null
  stats: TreeStats
  searchOptions: SearchOptions
  totalMatches: number
  currentMatchIndex: number
  isSearching: boolean
  isCollapsed: (pathKey: string) => boolean
  pinnedIndexByPath: Record<string, number>
  autoExpandCount: number
  autoExpandOnView: boolean
}>()

const emit = defineEmits<{
  loadExample: []
  toggleNode: [pathKey: string]
  expandNode: [pathKey: string]
  copyNode: [value: JsonValue]
  prevMatch: []
  nextMatch: []
  'update:autoExpandCount': [value: number]
  'update:autoExpandOnView': [value: boolean]
}>()

const treeContainerRef = ref<HTMLElement | null>(null)
const visualizerContentRef = ref<HTMLElement | null>(null)

const { isScrolled, scrollToTop } = useScrollPosition(visualizerContentRef)

const showFloatingNav = computed(
  () => Boolean(props.parsedData) && (isScrolled.value || props.totalMatches > 0),
)

defineExpose({
  treeContainerRef,
})
</script>

<template>
  <section class="col-lg-7 d-flex flex-column h-100">
    <div class="card glassmorphic rounded-4 p-4 border-0 flex-grow-1 d-flex flex-column h-100">
      <div class="d-flex flex-column gap-3 mb-3">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h2 class="h5 fw-semibold mb-0 d-flex align-items-center gap-2 text-panel-title">
            <i class="bi bi-diagram-3 text-success"></i> Interactive Tree Visualizer
          </h2>

          <div class="d-flex align-items-center flex-wrap gap-2">
            <span v-if="parsedData" class="text-muted small">
              <span>{{ stats.totalKeys }}</span> keys | <span>{{ stats.maxDepth }}</span> depth
            </span>

            <div class="d-flex align-items-center gap-2">
              <label
                class="d-flex align-items-center gap-1 small text-muted mb-0"
                title="Number of sibling items auto-expanded on large JSON"
              >
                <span>Expand</span>
                <select
                  :value="autoExpandCount"
                  class="form-select form-select-sm btn-secondary-custom rounded-3 py-0 px-2"
                  style="width: auto; font-size: 12px"
                  @change="emit('update:autoExpandCount', Number(($event.target as HTMLSelectElement).value))"
                >
                  <option v-for="count in EXPAND_COUNT_OPTIONS" :key="count" :value="count">
                    {{ count }}
                  </option>
                </select>
              </label>

              <label
                class="d-flex align-items-center gap-1 small text-muted mb-0"
                title="Automatically expand collapsed nodes when scrolled into view"
                style="cursor: pointer"
              >
                <input
                  :checked="autoExpandOnView"
                  type="checkbox"
                  class="form-check-input mt-0"
                  @change="emit('update:autoExpandOnView', ($event.target as HTMLInputElement).checked)"
                />
                <span>Auto-expand</span>
              </label>
            </div>
          </div>
        </div>

        <SearchBar
          :disabled="!parsedData"
          :is-searching="isSearching"
          :search-options="searchOptions"
          :total-matches="totalMatches"
          :current-match-index="currentMatchIndex"
          @prev="emit('prevMatch')"
          @next="emit('nextMatch')"
        />
      </div>

      <div ref="visualizerContentRef" class="visualizer-content flex-grow-1 position-relative rounded-3 overflow-auto">
        <div
          v-if="!parsedData"
          class="empty-state-view d-flex flex-column align-items-center justify-content-center h-100 text-center p-4"
        >
          <div
            class="empty-icon-wrapper mb-3 rounded-circle d-flex align-items-center justify-content-center bg-gradient-accent-soft"
          >
            <i class="bi bi-code-square fs-1 text-primary"></i>
          </div>
          <h3 class="h5 fw-bold mb-2">No JSON Parsed Yet</h3>
          <p class="text-muted text-center max-w-350 mx-auto mb-3">
            Input your JSON on the left panel and click <strong>Format</strong> or click
            <strong>Example</strong> to generate an interactive tree instantly.
          </p>
          <button
            type="button"
            class="btn btn-outline-custom rounded-3 px-3 py-2"
            @click="emit('loadExample')"
          >
            <i class="bi bi-magic"></i> Load Example Data
          </button>
        </div>

        <div v-else ref="treeContainerRef" class="tree-container p-3">
          <JsonTreeNode
            :node-key="null"
            :value="parsedData"
            path-key=""
            :is-last="true"
            :search-options="searchOptions"
            :is-collapsed="isCollapsed"
            :pinned-index-by-path="pinnedIndexByPath"
            :auto-expand-on-view="autoExpandOnView"
            @toggle="emit('toggleNode', $event)"
            @expand="emit('expandNode', $event)"
            @copy="emit('copyNode', $event)"
          />
        </div>
      </div>
    </div>

    <FloatingTreeNav
      :visible="showFloatingNav"
      :search-options="searchOptions"
      :is-searching="isSearching"
      :total-matches="totalMatches"
      :current-match-index="currentMatchIndex"
      @prev="emit('prevMatch')"
      @next="emit('nextMatch')"
      @scroll-top="scrollToTop"
    />
  </section>
</template>
