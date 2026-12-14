<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { JsonValue, SearchOptions } from '@/types/json'
import HighlightedText from '@/components/HighlightedText.vue'
import { useIntersectionObserver } from '@/composables/useIntersectionObserver'

const CHUNK_SIZE = 100

const props = defineProps<{
  nodeKey: string | null
  value: JsonValue
  pathKey: string
  isLast: boolean
  searchOptions: SearchOptions
  isCollapsed: (pathKey: string) => boolean
  pinnedIndexByPath: Record<string, number>
  autoExpandOnView: boolean
}>()

const emit = defineEmits<{
  toggle: [pathKey: string]
  expand: [pathKey: string]
  copy: [value: JsonValue]
}>()

const isObject = computed(() => typeof props.value === 'object' && props.value !== null)
const isArray = computed(() => Array.isArray(props.value))

const entries = computed<Array<{ key: string | null; pathKey: string; val: JsonValue }>>(() => {
  if (!isObject.value || props.value === null) return []
  const obj = props.value as Record<string, JsonValue> | JsonValue[]
  const keys = Object.keys(obj)
  return keys.map((k) => ({
    key: isArray.value ? null : k,
    pathKey: props.pathKey ? `${props.pathKey}.${k}` : k,
    val: isArray.value ? (obj as JsonValue[])[Number(k)] : (obj as Record<string, JsonValue>)[k],
  }))
})

const primitiveMeta = computed(() => {
  if (props.value === null) {
    return { text: 'null', typeClass: 'null', valueClass: 'json-value-null' }
  }
  if (typeof props.value === 'string') {
    return { text: `"${props.value}"`, typeClass: 'string', valueClass: 'json-value-string' }
  }
  if (typeof props.value === 'number') {
    return { text: String(props.value), typeClass: 'number', valueClass: 'json-value-number' }
  }
  return { text: String(props.value), typeClass: 'boolean', valueClass: 'json-value-boolean' }
})

const visibleCount = ref(CHUNK_SIZE)
watch(
  () => props.value,
  () => {
    visibleCount.value = CHUNK_SIZE
  },
)

const collapsed = computed(() => props.isCollapsed(props.pathKey))
const visibleEntries = computed(() => entries.value.slice(0, visibleCount.value))
const remainingCount = computed(() => Math.max(0, entries.value.length - visibleCount.value))

const pinnedEntry = computed(() => {
  const idx = props.pinnedIndexByPath[props.pathKey]
  if (idx === undefined || idx < visibleCount.value || idx >= entries.value.length) {
    return null
  }
  return { entry: entries.value[idx], index: idx }
})

const nodeRef = ref<HTMLElement | null>(null)
const shouldAutoExpand = computed(() => props.autoExpandOnView && collapsed.value)
useIntersectionObserver(nodeRef, () => emit('expand', props.pathKey), shouldAutoExpand, {
  rootMargin: '0px',
  threshold: 0.4,
})

const loadMoreRef = ref<HTMLElement | null>(null)
const canAutoLoad = computed(
  () => !collapsed.value && remainingCount.value > 0 && !props.searchOptions.query.trim(),
)

function loadMore(): void {
  if (remainingCount.value <= 0) return
  visibleCount.value = Math.min(entries.value.length, visibleCount.value + CHUNK_SIZE)
}

useIntersectionObserver(loadMoreRef, loadMore, canAutoLoad, { rootMargin: '120px' })

const bracketOpen = computed(() => (isArray.value ? '[' : '{'))
const bracketClose = computed(() => (isArray.value ? ']' : '}'))
const containerType = computed(() => (isArray.value ? 'array' : 'object'))
const collapsedLabel = computed(() =>
  isArray.value ? `[ Array(${entries.value.length}) ]` : `{ Object(${entries.value.length}) }`,
)
</script>

<template>
  <!-- Primitive Node -->
  <div v-if="!isObject" class="json-node" :data-node-type="primitiveMeta.typeClass">
    <template v-if="nodeKey !== null">
      <span class="json-key" :data-match-path="pathKey" data-match-target="key">
        "<HighlightedText
          :text="nodeKey"
          :query="searchOptions.query"
          :case-sensitive="searchOptions.caseSensitive"
          :enabled="searchOptions.searchKeys"
        />"
      </span>
      <span>: </span>
    </template>

    <span :class="primitiveMeta.valueClass" :data-match-path="pathKey" data-match-target="value">
      <HighlightedText
        :text="primitiveMeta.text"
        :query="searchOptions.query"
        :case-sensitive="searchOptions.caseSensitive"
        :enabled="searchOptions.searchValues"
      />
    </span>

    <span v-if="!isLast" class="json-bracket">,</span>
    <span class="json-type-badge">{{ primitiveMeta.typeClass }}</span>
    <button
      type="button"
      class="btn-copy-node btn-scale"
      title="Copy value"
      @click="emit('copy', value)"
    >
      <i class="bi bi-copy"></i>
    </button>
  </div>

  <!-- Empty Object / Array -->
  <div v-else-if="entries.length === 0" class="json-node">
    <template v-if="nodeKey !== null">
      <span class="json-key" :data-match-path="pathKey" data-match-target="key">
        "<HighlightedText
          :text="nodeKey"
          :query="searchOptions.query"
          :case-sensitive="searchOptions.caseSensitive"
          :enabled="searchOptions.searchKeys"
        />"
      </span>
      <span>: </span>
    </template>

    <span class="json-bracket">{{ bracketOpen }}{{ bracketClose }}</span>
    <span v-if="!isLast" class="json-bracket">,</span>
    <span class="json-type-badge">{{ containerType }}(0)</span>
    <button
      type="button"
      class="btn-copy-node btn-scale"
      title="Copy sub-tree JSON"
      @click="emit('copy', value)"
    >
      <i class="bi bi-copy"></i>
    </button>
  </div>

  <!-- Collapsible Object / Array -->
  <div
    v-else
    ref="nodeRef"
    class="json-node json-node-collapsible"
    :class="{ collapsed }"
    :data-node-path="pathKey"
  >
    <span class="json-toggle-icon" @click="emit('toggle', pathKey)">
      <i class="bi bi-caret-down-fill"></i>
    </span>

    <div class="json-node-header d-inline">
      <template v-if="nodeKey !== null">
        <span class="json-key" :data-match-path="pathKey" data-match-target="key">
          "<HighlightedText
            :text="nodeKey"
            :query="searchOptions.query"
            :case-sensitive="searchOptions.caseSensitive"
            :enabled="searchOptions.searchKeys"
          />"
        </span>
        <span>: </span>
      </template>

      <span class="json-bracket">{{ bracketOpen }}</span>
      <span class="json-type-badge">{{ containerType }}({{ entries.length }})</span>
      <button
        type="button"
        class="btn-copy-node btn-scale"
        title="Copy sub-tree JSON"
        @click="emit('copy', value)"
      >
        <i class="bi bi-copy"></i>
      </button>
    </div>

    <div v-if="!collapsed" class="json-node-children">
      <JsonTreeNode
        v-for="(entry, idx) in visibleEntries"
        :key="entry.pathKey"
        :node-key="entry.key"
        :value="entry.val"
        :path-key="entry.pathKey"
        :is-last="idx === entries.length - 1"
        :search-options="searchOptions"
        :is-collapsed="isCollapsed"
        :pinned-index-by-path="pinnedIndexByPath"
        :auto-expand-on-view="autoExpandOnView"
        @toggle="emit('toggle', $event)"
        @expand="emit('expand', $event)"
        @copy="emit('copy', $event)"
      />

      <div
        v-if="remainingCount > 0"
        ref="loadMoreRef"
        class="json-node d-flex align-items-center gap-2 py-1"
      >
        <button
          type="button"
          class="btn btn-secondary-custom btn-sm rounded-3 py-0 px-2"
          style="font-size: 12px"
          @click="loadMore"
        >
          Show {{ Math.min(CHUNK_SIZE, remainingCount) }} more
        </button>
        <button
          type="button"
          class="btn btn-outline-custom btn-sm rounded-3 py-0 px-2"
          style="font-size: 12px"
          @click="visibleCount = entries.length"
        >
          Show all ({{ remainingCount }} remaining)
        </button>
      </div>

      <template v-if="pinnedEntry">
        <div class="json-node d-flex align-items-center gap-2 py-1 mt-1">
          <span class="badge bg-gradient-accent text-white rounded-3 px-2 py-1" style="font-size: 11px">
            <i class="bi bi-bullseye me-1"></i>
            Matched item #{{ pinnedEntry.index }}
          </span>
        </div>
        <JsonTreeNode
          :key="`pinned-${pinnedEntry.entry.pathKey}`"
          :node-key="pinnedEntry.entry.key"
          :value="pinnedEntry.entry.val"
          :path-key="pinnedEntry.entry.pathKey"
          :is-last="pinnedEntry.index === entries.length - 1"
          :search-options="searchOptions"
          :is-collapsed="isCollapsed"
          :pinned-index-by-path="pinnedIndexByPath"
          :auto-expand-on-view="autoExpandOnView"
          @toggle="emit('toggle', $event)"
          @expand="emit('expand', $event)"
          @copy="emit('copy', $event)"
        />
      </template>
    </div>

    <span class="json-collapsed-text" title="Expand node" @click="emit('expand', pathKey)">
      {{ collapsedLabel }}
    </span>
    <span class="json-bracket">{{ bracketClose }}</span>
    <span v-if="!isLast" class="json-bracket">,</span>
  </div>
</template>
