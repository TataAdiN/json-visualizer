import { computed, onUnmounted, ref, shallowRef } from 'vue'
import type { JsonValue, TreeStats, ValidationResult } from '@/types/json'
import { computeTreeStats, MOCK_JSON, validateJSON } from '@/utils/jsonParser'
import { useToast } from '@/composables/useToast'

const DEBOUNCE_MS = 350

export function useJsonEditor() {
  const { showToast } = useToast()

  const rawInput = ref('')
  const parsedData = shallowRef<JsonValue | null>(null)
  const validation = ref<ValidationResult>({
    valid: false,
    message: 'Empty Input',
    type: 'empty',
  })

  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  const stats = computed<TreeStats>(() => computeTreeStats(parsedData.value))

  function applyValidation(showSuccessToast = false): void {
    const result = validateJSON(rawInput.value)
    validation.value = result

    if (result.valid) {
      parsedData.value = result.data
      if (showSuccessToast) {
        showToast('Parsed', 'JSON visualizer updated successfully!', 'success')
      }
    } else {
      parsedData.value = null
    }
  }

  function handleInput(value: string): void {
    rawInput.value = value
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      applyValidation(false)
    }, DEBOUNCE_MS)
  }

  function formatInput(): void {
    const trimmed = rawInput.value.trim()
    if (!trimmed) {
      showToast('Info', 'Nothing to format.', 'info')
      return
    }

    const result = validateJSON(rawInput.value)
    if (result.valid) {
      rawInput.value = JSON.stringify(result.data, null, 2)
      applyValidation(true)
    } else {
      showToast('Format Error', result.message, 'danger')
    }
  }

  function minifyInput(): void {
    const trimmed = rawInput.value.trim()
    if (!trimmed) {
      showToast('Info', 'Nothing to minify.', 'info')
      return
    }

    const result = validateJSON(rawInput.value)
    if (result.valid) {
      rawInput.value = JSON.stringify(result.data)
      applyValidation(true)
    } else {
      showToast('Minify Error', result.message, 'danger')
    }
  }

  function loadExample(): void {
    rawInput.value = JSON.stringify(MOCK_JSON, null, 2)
    applyValidation(true)
  }

  function clearInput(): void {
    if (debounceTimer) clearTimeout(debounceTimer)
    rawInput.value = ''
    applyValidation(false)
    showToast('Cleared', 'Input cleared successfully.', 'info')
  }

  function loadFromFile(file: File): void {
    const isJson = file.name.endsWith('.json') || file.type === 'application/json'
    if (!isJson) {
      showToast('Unsupported File', 'Please upload a valid JSON file.', 'danger')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        rawInput.value = event.target.result
        applyValidation(true)
      }
    }
    reader.readAsText(file)
  }

  onUnmounted(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
  })

  return {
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
  }
}
