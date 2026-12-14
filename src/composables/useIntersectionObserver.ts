import { onUnmounted, watch, type Ref } from 'vue'

export function useIntersectionObserver(
  targetRef: Ref<HTMLElement | null>,
  onIntersect: () => void,
  enabled: Ref<boolean>,
  options: IntersectionObserverInit = { rootMargin: '0px', threshold: 0.25 },
): void {
  let observer: IntersectionObserver | null = null

  function cleanup(): void {
    observer?.disconnect()
    observer = null
  }

  watch(
    [targetRef, enabled],
    ([el, isEnabled]) => {
      cleanup()
      if (!el || !isEnabled || typeof IntersectionObserver === 'undefined') return

      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onIntersect()
        }
      }, options)
      observer.observe(el)
    },
    { immediate: true },
  )

  onUnmounted(cleanup)
}
