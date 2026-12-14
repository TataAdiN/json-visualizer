<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ValidationResult } from '@/types/json'

const props = defineProps<{
  rawInput: string
  validation: ValidationResult
}>()

const emit = defineEmits<{
  'update:rawInput': [value: string]
  format: []
  minify: []
  loadExample: []
  clear: []
  dropFile: [file: File]
}>()

const isDragOver = ref(false)

const badgeClass = computed(() => {
  if (props.validation.valid) return 'valid'
  return props.validation.type === 'empty' ? '' : 'invalid'
})

const badgeIcon = computed(() => {
  if (props.validation.valid) return 'bi-patch-check-fill'
  return props.validation.type === 'empty'
    ? 'bi-info-circle text-muted'
    : 'bi-x-circle-fill'
})

const badgeText = computed(() =>
  props.validation.valid ? 'Valid JSON' : props.validation.message,
)

function onTextareaInput(event: Event): void {
  const target = event.target as HTMLTextAreaElement
  emit('update:rawInput', target.value)
}

function onDrop(event: DragEvent): void {
  isDragOver.value = false
  const file = event.dataTransfer?.files[0]
  if (file) {
    emit('dropFile', file)
  }
}
</script>

<template>
  <section class="col-lg-5 d-flex flex-column h-100">
    <div class="card glassmorphic rounded-4 p-4 border-0 flex-grow-1 d-flex flex-column h-100">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="h5 fw-semibold mb-0 d-flex align-items-center gap-2 text-panel-title">
          <i class="bi bi-filetype-json text-primary"></i> Raw JSON Input
        </h2>
        <div class="d-flex gap-2">
          <button
            type="button"
            class="btn btn-secondary-custom btn-sm rounded-3"
            @click="emit('loadExample')"
          >
            <i class="bi bi-lightbulb"></i> Example
          </button>
          <button
            type="button"
            class="btn btn-secondary-custom btn-sm rounded-3 text-danger-hover"
            @click="emit('clear')"
          >
            <i class="bi bi-trash"></i> Clear
          </button>
        </div>
      </div>

      <div
        class="editor-container flex-grow-1 position-relative rounded-3 mb-3"
        :class="{ 'drag-over': isDragOver }"
        @dragover.prevent="isDragOver = true"
        @dragleave="isDragOver = false"
        @drop.prevent="onDrop"
      >
        <div class="drop-zone-overlay d-flex flex-column align-items-center justify-content-center rounded-3">
          <i class="bi bi-cloud-arrow-up fs-1 mb-2 text-primary"></i>
          <p class="mb-0 fw-semibold">Drop JSON File Here</p>
          <span class="text-muted small">or paste text directly below</span>
        </div>

        <textarea
          :value="rawInput"
          class="form-control text-editor font-monospace"
          placeholder="Paste your JSON text here (supports {} or [])..."
          spellcheck="false"
          @input="onTextareaInput"
        ></textarea>
      </div>

      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div class="d-flex gap-2">
          <button
            type="button"
            class="btn btn-gradient-accent text-white rounded-3 px-3 py-2 fw-medium btn-scale"
            @click="emit('format')"
          >
            <i class="bi bi-code-slash"></i> Format
          </button>
          <button
            type="button"
            class="btn btn-outline-custom rounded-3 px-3 py-2 fw-medium btn-scale"
            @click="emit('minify')"
          >
            <i class="bi bi-file-earmark-minus"></i> Minify
          </button>
        </div>

        <div
          class="validation-status-badge d-flex align-items-center gap-2 rounded-3 px-3 py-2 border"
          :class="badgeClass"
        >
          <i class="bi" :class="badgeIcon"></i>
          <span class="small fw-semibold" :class="{ 'text-muted': !validation.valid && validation.type === 'empty' }">
            {{ badgeText }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
