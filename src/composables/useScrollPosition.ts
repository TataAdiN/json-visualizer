import { onMounted, onUnmounted, ref, watch, type Ref } from 'vue'

export function useScrollPosition(
  containerRef: Ref<HTMLElement | null>,
  threshold = 180,
) {
  const isScrolled = ref(false)

  function updateScrollState(): void {
    const winScrolled = window.scrollY > threshold
    const elScrolled = (containerRef.value?.scrollTop ?? 0) > threshold
    isScrolled.value = winScrolled || elScrolled
  }

  function scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    containerRef.value?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  let currentEl: HTMLElement | null = null

  watch(
    containerRef,
    (el) => {
      currentEl?.removeEventListener('scroll', updateScrollState)
      currentEl = el
      currentEl?.addEventListener('scroll', updateScrollState, { passive: true })
      updateScrollState()
    },
    { immediate: true },
  )

  onMounted(() => {
    window.addEventListener('scroll', updateScrollState, { passive: true })
    updateScrollState()
  })

  onUnmounted(() => {
    window.removeEventListener('scroll', updateScrollState)
    currentEl?.removeEventListener('scroll', updateScrollState)
  })

  return {
    isScrolled,
    scrollToTop,
  }
}
