<script setup lang="ts">
import { computed } from 'vue'
import { useToast } from '@/composables/useToast'

const { toast, hideToast } = useToast()

const toastClasses = computed(() => {
  if (toast.type === 'success') return 'bg-success text-white'
  if (toast.type === 'danger') return 'bg-danger text-white'
  return ''
})

const iconClasses = computed(() => {
  if (toast.type === 'success') return 'bi-check-circle-fill text-white'
  if (toast.type === 'danger') return 'bi-exclamation-triangle-fill text-white'
  return 'bi-info-circle-fill text-primary'
})
</script>

<template>
  <div class="toast-container position-fixed bottom-0 end-0 p-3">
    <div
      id="toast-notification"
      class="toast align-items-center border-0 rounded-3 shadow-lg fade"
      :class="[toastClasses, { show: toast.visible }]"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div class="d-flex">
        <div class="toast-body d-flex align-items-center gap-2 fw-medium">
          <i class="bi" :class="iconClasses"></i>
          <span>{{ toast.message }}</span>
        </div>
        <button
          type="button"
          class="btn-close me-2 m-auto btn-close-white"
          aria-label="Close"
          @click="hideToast"
        ></button>
      </div>
    </div>
  </div>
</template>
