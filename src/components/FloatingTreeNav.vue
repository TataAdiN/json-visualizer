<script setup lang="ts">
import { nextTick, ref } from 'vue'
import type { SearchOptions } from '@/types/json'

const props = defineProps<{
  visible: boolean
  searchOptions: SearchOptions
  isSearching: boolean
  totalMatches: number
  currentMatchIndex: number
}>()

const emit = defineEmits<{
  prev: []
  next: []
  scrollTop: []
}>()

const isSearchOpen = ref(false)
const searchInputRef = ref<HTMLInputElement | null>(null)

async function toggleSearch(): Promise<void> {
  isSearchOpen.value = !isSearchOpen.value
  if (isSearchOpen.value) {
    await nextTick()
    searchInputRef.value?.focus()
    searchInputRef.value?.select()
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    isSearchOpen.value = false
    return
  }
  if (event.key !== 'Enter') return
  event.preventDefault()
  if (props.totalMatches === 0) return
  if (event.shiftKey) {
    emit('prev')
  } else {
    emit('next')
  }
}
</script>

<template>
  <Transition name="floating-nav">
    <div
      v-if="visible"
      class="floating-tree-nav rounded-pill px-3 py-2 d-flex align-items-center gap-2"
      role="region"
      aria-label="Tree quick navigation"
    >
      <div v-if="isSearchOpen" class="floating-search-wrap d-flex align-items-center gap-1 rounded-pill px-3 py-1">
        <span
          v-if="isSearching"
          class="spinner-border spinner-border-sm text-primary"
          role="status"
          aria-label="Searching"
        ></span>
        <i v-else class="bi bi-search text-primary"></i>

        <input
          ref="searchInputRef"
          v-model="searchOptions.query"
          type="text"
          class="form-control form-control-sm floating-search-input"
          placeholder="Search JSON..."
          @keydown="handleKeydown"
        />

        <button
          v-if="searchOptions.query"
          type="button"
          class="btn btn-sm p-0 text-muted border-0 bg-transparent"
          title="Clear search"
          aria-label="Clear search"
          @click="searchOptions.query = ''"
        >
          <i class="bi bi-x-circle-fill"></i>
        </button>
      </div>

      <template v-if="isSearching && !isSearchOpen">
        <span class="badge bg-gradient-accent text-white px-3 py-2 font-monospace rounded-pill d-flex align-items-center gap-2">
          <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          <span>Searching...</span>
        </span>
      </template>

      <template v-else-if="totalMatches > 0">
        <span class="badge bg-gradient-accent text-white px-3 py-2 font-monospace rounded-pill fs-6">
          {{ currentMatchIndex + 1 }} / {{ totalMatches }}
        </span>

        <button
          type="button"
          class="btn floating-nav-btn rounded-circle btn-scale"
          title="Previous match"
          aria-label="Previous match"
          @click="emit('prev')"
        >
          <i class="bi bi-chevron-up fs-5"></i>
        </button>

        <button
          type="button"
          class="btn floating-nav-btn rounded-circle btn-scale"
          title="Next match"
          aria-label="Next match"
          @click="emit('next')"
        >
          <i class="bi bi-chevron-down fs-5"></i>
        </button>

        <div class="divider mx-1"></div>
      </template>

      <span
        v-else-if="isSearchOpen && searchOptions.query.trim()"
        class="badge bg-secondary-custom text-muted px-2 py-2 font-monospace rounded-pill"
      >
        0 / 0
      </span>

      <button
        type="button"
        class="btn floating-nav-pill-btn rounded-pill px-3 py-2 d-flex align-items-center gap-2 fw-medium btn-scale"
        :class="{ active: isSearchOpen }"
        :title="isSearchOpen ? 'Close search' : 'Open floating search'"
        :aria-label="isSearchOpen ? 'Close search' : 'Open floating search'"
        @click="toggleSearch"
      >
        <i class="bi" :class="isSearchOpen ? 'bi-x-lg' : 'bi-search'"></i>
        <span class="d-none d-sm-inline">{{ isSearchOpen ? 'Close' : 'Search' }}</span>
      </button>

      <button
        type="button"
        class="btn btn-gradient-accent text-white rounded-pill px-3 py-2 d-flex align-items-center gap-2 fw-semibold btn-scale"
        title="Back to top"
        aria-label="Back to top"
        @click="emit('scrollTop')"
      >
        <i class="bi bi-arrow-up"></i>
        <span class="d-none d-sm-inline">Top</span>
      </button>
    </div>
  </Transition>
</template>
