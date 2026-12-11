import { useEffect, type RefObject } from 'react'
import { caseInfo, type CaseEvent } from './caseContent'
import labels from './case-event-labels.json'

export function trackCase(event: CaseEvent, section = 'case-itaipu', properties: Record<string,string|number> = {}) {
  const target = window as Window & { dataLayer?: Record<string, unknown>[] }
  target.dataLayer ??= []
  // GTM remains the only sender to analytics. No direct gtag/fbq or duplicate container.
  target.dataLayer.push({ video_title:null, video_percent:null, ...properties, event, event_label:labels[event], case_id: caseInfo.id, section_id: section, tracking_scope: 'case', event_id: crypto.randomUUID(), tracking_version: '1' })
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
    const mediaSeen = new Set<string>()
    const mediaEvent = (event: Event) => {
      const video=event.target
      if (!(video instanceof HTMLVideoElement) || document.hidden) return
      const send=(name:CaseEvent,percent?:number)=>{
        const key=name+':'+(percent??'')
        if(mediaSeen.has(key))return
        mediaSeen.add(key)
        trackCase(name,'case-relatorios',{video_title:'relatorio_mensal_itaipu',...(percent===undefined?{}:{video_percent:percent})})
      }
      if(event.type==='play')send('case_video_start')
      if(event.type==='timeupdate'&&Number.isFinite(video.duration)&&video.duration>0){
        const percent=video.currentTime/video.duration*100
        for(const milestone of [25,50,75,90])if(percent>=milestone)send('case_video_progress',milestone)
        if(percent>=98)send('case_video_complete',100)
      }
    }
    page.addEventListener('play',mediaEvent,true)
    page.addEventListener('timeupdate',mediaEvent,true)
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
    return () => { document.removeEventListener('visibilitychange', pageView); viewObserver.disconnect(); depthObserver.disconnect();page.removeEventListener('play',mediaEvent,true);page.removeEventListener('timeupdate',mediaEvent,true) }
  }, [root])
}
