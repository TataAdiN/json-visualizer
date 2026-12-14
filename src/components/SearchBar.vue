<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import type { SearchOptions } from '@/types/json'

const props = defineProps<{
  disabled: boolean
  isSearching: boolean
  searchOptions: SearchOptions
  totalMatches: number
  currentMatchIndex: number
}>()

const emit = defineEmits<{
  prev: []
  next: []
}>()

const isFilterOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)

function focusSearch(): void {
  inputRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  inputRef.value?.focus({ preventScroll: true })
  inputRef.value?.select()
}

defineExpose({
  focusSearch,
})

function handleKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Enter') return
  event.preventDefault()
  if (props.totalMatches === 0) return
  if (event.shiftKey) {
    emit('prev')
  } else {
    emit('next')
  }
}

function handleDocumentClick(event: MouseEvent): void {
  if (!isFilterOpen.value) return
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    isFilterOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', handleDocumentClick))
onUnmounted(() => document.removeEventListener('click', handleDocumentClick))
</script>

<template>
  <div class="search-panel p-2 rounded-3 border d-flex align-items-center gap-2">
    <div class="position-relative flex-grow-1">
      <span class="search-icon d-inline-flex align-items-center justify-content-center">
        <span
          v-if="isSearching"
          class="spinner-border spinner-border-sm text-primary"
          role="status"
          aria-label="Searching"
        ></span>
        <i v-else class="bi bi-search text-muted"></i>
      </span>
      <input
        ref="inputRef"
        v-model="searchOptions.query"
        type="text"
        class="form-control search-field ps-5"
        placeholder="Find keys, values, or types..."
        :disabled="disabled"
        @keydown="handleKeydown"
      />
    </div>

    <div class="d-flex align-items-center gap-1 search-navigation">
      <span
        v-if="isSearching"
        class="badge bg-secondary-custom text-muted px-2 py-1.5 font-monospace rounded-3"
      >
        Searching...
      </span>
      <span
        v-else-if="totalMatches > 0"
        class="badge bg-secondary-custom text-body px-2 py-1.5 font-monospace rounded-3"
      >
        {{ currentMatchIndex + 1 }}/{{ totalMatches }}
      </span>
      <span
        v-else-if="searchOptions.query.trim()"
        class="badge bg-secondary-custom text-muted px-2 py-1.5 font-monospace rounded-3"
      >
        0/0
      </span>
      <button
        type="button"
        class="btn btn-icon-nav rounded-3"
        title="Previous match"
        :disabled="disabled || totalMatches === 0"
        @click="emit('prev')"
      >
        <i class="bi bi-chevron-up"></i>
      </button>
      <button
        type="button"
        class="btn btn-icon-nav rounded-3"
        title="Next match"
        :disabled="disabled || totalMatches === 0"
        @click="emit('next')"
      >
        <i class="bi bi-chevron-down"></i>
      </button>
    </div>

    <div ref="dropdownRef" class="dropdown">
      <button
        type="button"
        class="btn btn-secondary-custom btn-sm dropdown-toggle rounded-3 border-0 py-2 px-3"
        :disabled="disabled"
        :aria-expanded="isFilterOpen"
        @click="isFilterOpen = !isFilterOpen"
      >
        <i class="bi bi-funnel"></i>
        <span class="d-none d-sm-inline ms-1">Filter</span>
      </button>

      <ul
        class="dropdown-menu dropdown-menu-end rounded-3 shadow-lg border p-2"
        :class="{ show: isFilterOpen }"
      >
        <li>
          <label class="dropdown-item rounded-2 d-flex align-items-center gap-2 py-2">
            <input
              v-model="searchOptions.searchKeys"
              type="checkbox"
              class="form-check-input mt-0"
            />
            <span>Search Keys</span>
          </label>
        </li>
        <li>
          <label class="dropdown-item rounded-2 d-flex align-items-center gap-2 py-2">
            <input
              v-model="searchOptions.searchValues"
              type="checkbox"
              class="form-check-input mt-0"
            />
            <span>Search Values</span>
          </label>
        </li>
        <li><hr class="dropdown-divider" /></li>
        <li>
          <label class="dropdown-item rounded-2 d-flex align-items-center gap-2 py-2">
            <input
              v-model="searchOptions.caseSensitive"
              type="checkbox"
              class="form-check-input mt-0"
            />
            <span>Case Sensitive</span>
          </label>
        </li>
      </ul>
    </div>
  </div>
</template>
