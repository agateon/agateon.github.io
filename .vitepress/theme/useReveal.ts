import { onMounted, onUnmounted } from 'vue'

/**
 * Lightweight, SSR-safe scroll reveal observer.
 * Adds `is-visible` to elements marked with `[data-reveal]` as they enter the viewport.
 * Respects `prefers-reduced-motion: reduce` and guarantees immediate visibility fallback.
 */
export function useReveal(selector = '[data-reveal]') {
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(selector))
    if (!els.length) return

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced || typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer?.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
    )

    els.forEach((el) => observer?.observe(el))
  })

  onUnmounted(() => {
    observer?.disconnect()
    observer = null
  })
}
