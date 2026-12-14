import { reactive } from 'vue'
import type { ToastState, ToastType } from '@/types/json'

const toast = reactive<ToastState>({
  visible: false,
  title: '',
  message: '',
  type: 'info',
})

let hideTimer: ReturnType<typeof setTimeout> | null = null

export function useToast() {
  function hideToast(): void {
    toast.visible = false
    if (hideTimer) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
  }

  function showToast(title: string, message: string, type: ToastType = 'info'): void {
    if (hideTimer) {
      clearTimeout(hideTimer)
    }

    toast.title = title
    toast.message = message
    toast.type = type
    toast.visible = true

    hideTimer = setTimeout(() => {
      toast.visible = false
      hideTimer = null
    }, 2500)
  }

  return {
    toast,
    showToast,
    hideToast,
  }
}
