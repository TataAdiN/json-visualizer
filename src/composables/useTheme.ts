import { onMounted, ref } from 'vue'
import type { ThemeMode } from '@/types/json'

const STORAGE_KEY = 'theme'

const theme = ref<ThemeMode>('dark')

function applyTheme(mode: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', mode)
}

export function useTheme() {
  function initTheme(): void {
    const saved = localStorage.getItem(STORAGE_KEY)
    const initial: ThemeMode = saved === 'light' ? 'light' : 'dark'
    theme.value = initial
    applyTheme(initial)
  }

  function toggleTheme(): void {
    const next: ThemeMode = theme.value === 'dark' ? 'light' : 'dark'
    theme.value = next
    localStorage.setItem(STORAGE_KEY, next)
    applyTheme(next)
  }

  onMounted(initTheme)

  return {
    theme,
    toggleTheme,
  }
}
