<script setup lang="ts">
import type { ThemeMode } from '@/types/json'

defineProps<{
  theme: ThemeMode
  hasData: boolean
}>()

const emit = defineEmits<{
  expandAll: []
  collapseAll: []
  toggleTheme: []
}>()
</script>

<template>
  <header class="navbar navbar-expand-lg rounded-4 p-3 mb-4 header-panel glassmorphic">
    <div class="container-fluid px-0 d-flex justify-content-between align-items-center">
      <a class="navbar-brand d-flex align-items-center gap-2 m-0" href="#">
        <div class="logo-icon bg-gradient-accent d-flex align-items-center justify-content-center rounded-3">
          <i class="bi bi-braces fs-4 text-white"></i>
        </div>
        <span class="logo-text bg-gradient-text fw-bold fs-4">JSON Visualizer</span>
      </a>

      <div class="d-flex align-items-center gap-2">
        <button
          type="button"
          class="btn btn-outline-custom btn-sm rounded-3 d-flex align-items-center gap-1"
          title="Expand All Nodes"
          :disabled="!hasData"
          @click="emit('expandAll')"
        >
          <i class="bi bi-arrows-expand"></i>
          <span class="d-none d-sm-inline">Expand All</span>
        </button>

        <button
          type="button"
          class="btn btn-outline-custom btn-sm rounded-3 d-flex align-items-center gap-1"
          title="Collapse All Nodes"
          :disabled="!hasData"
          @click="emit('collapseAll')"
        >
          <i class="bi bi-arrows-collapse"></i>
          <span class="d-none d-sm-inline">Collapse All</span>
        </button>

        <div class="divider mx-1"></div>

        <button
          type="button"
          class="btn btn-theme-toggle rounded-circle"
          aria-label="Toggle Theme"
          @click="emit('toggleTheme')"
        >
          <i v-if="theme === 'dark'" class="bi bi-moon-stars-fill fs-5"></i>
          <i v-else class="bi bi-sun-fill fs-5"></i>
        </button>
      </div>
    </div>
  </header>
</template>
