import { useEffect, useRef } from 'react'
const symbols={light:'impulseia-symbol-light.webp',dark:'impulseia-symbol-dark.webp'}

/** A readable chapter marker; only its decorative reflection moves, once in view. */
export default function SectionLabel({ children, className = '', tone = 'light', as: Tag = 'p' }: {
  children: string
  className?: string
  tone?: 'light' | 'dark'
  as?: 'p' | 'span'
}) {
  const label = useRef<HTMLParagraphElement & HTMLSpanElement>(null)
  useEffect(() => {
    const node = label.current
    if (!node || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        node.dataset.labelSeen = 'true'
        observer.disconnect()
      }
    }, { rootMargin: '-90px 0px -5%', threshold: .5 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return <Tag ref={label} className={`${className} section-label`} data-label-tone={tone}>
    <img className="section-label-orbit" src={import.meta.env.BASE_URL + 'assets/brand/'+symbols[tone]} width={160} height={114} alt="" aria-hidden="true" loading="lazy" decoding="async"/>
    <span>{children}</span>
    <i className="section-label-reflection" aria-hidden="true"/>
  </Tag>
}
