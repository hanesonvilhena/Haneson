import { PricingSection, MonthlySection } from './InvestmentSections'
import { FAQSection, FooterSection } from './EndingSections'
import RevealText from './RevealText'
import PortfolioSection from './PortfolioSection'
import BenefitsSection from './BenefitsSection'
import AboutSection from './AboutSection'
import ToolExplanations from './ToolExplanations'
import EcosystemSection from './EcosystemSection'
import ProblemSection from './ProblemSection'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { trackClick } from './analytics'
import './commercial.css'
import './compact-ending.css'


gsap.registerPlugin(ScrollTrigger)
type ScrollPositionProps = { scrollToPosition: (position: number) => void }

export function SolutionsSection() { return <ToolExplanations/> }

export default function CommercialSections(_props: ScrollPositionProps) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.hv-reveal').forEach(el => gsap.from(el, { y: 20, opacity: 0, duration: .7, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 94%', once: true } }))
      }, root)
      return () => ctx.revert()
    })
    return () => mm.revert()
  }, [])
  return <div ref={root} className="hv-commercial"><ProblemSection/><EcosystemSection/><SolutionsSection/><PortfolioSection/><BenefitsSection/><AboutSection/><PricingSection/><MonthlySection/><FAQSection/><FooterSection/></div>
}
