import { useEffect, type RefObject } from 'react'
import { caseInfo, type CaseEvent } from './caseContent'

export function trackCase(event: CaseEvent, section = 'case-itaipu') {
  const target = window as Window & { dataLayer?: Record<string, unknown>[] }
  target.dataLayer ??= []
  // GTM remains the only sender to analytics. No direct gtag/fbq or duplicate container.
  target.dataLayer.push({ event, case_id: caseInfo.id, section_id: section, tracking_scope: 'case', event_id: crypto.randomUUID(), tracking_version: '1' })
}

export function useCaseTracking(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = root.current
    if (!page) return
    // This set outlives React's effect replay, but resets on an actual new page visit.
    const seen = new Set((page.dataset.caseSeen ?? '').split(',').filter(Boolean))
    const once = (event: CaseEvent, section?: string) => {
      if (document.hidden || seen.has(event)) return
      seen.add(event); page.dataset.caseSeen = [...seen].join(',')
      trackCase(event, section)
    }
    const pageView = () => once('view_case_itaipu')
    pageView()
    document.addEventListener('visibilitychange', pageView)
    const viewObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !document.hidden) {
          const marker = entry.target as HTMLElement
          once(marker.dataset.caseView as CaseEvent, marker.closest('section')?.id)
          viewObserver.unobserve(marker)
        }
      })
    }, { threshold: .6, rootMargin: '-82px 0px 0px' })
    page.querySelectorAll('[data-case-view]').forEach(element => viewObserver.observe(element))
    // Each region extends from its depth to the end, so fast jumps cannot skip a milestone.
    const depthObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !document.hidden) once((entry.target as HTMLElement).dataset.caseDepth as CaseEvent)
      })
    })
    page.querySelectorAll('[data-case-depth]').forEach(element => depthObserver.observe(element))
    // Preserve campaign attribution when moving from the case to the institutional site.
    const query = new URLSearchParams(location.search)
    const campaign = new URLSearchParams()
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id']) {
      const value = query.get(key)
      if (value) campaign.set(key, value)
    }
    page.querySelectorAll<HTMLAnchorElement>('[data-case-home]').forEach(link => {
      const url = new URL(link.getAttribute('href')!, location.href)
      campaign.forEach((value, key) => url.searchParams.set(key, value))
      link.href = url.href
    })
    return () => { document.removeEventListener('visibilitychange', pageView); viewObserver.disconnect(); depthObserver.disconnect() }
  }, [root])
}
