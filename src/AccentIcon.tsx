import type { CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'

export type IconTone = 'web' | 'location' | 'social' | 'ads' | 'analytics' | 'contact' | 'trust'

/** Decorative, locally rendered icons. Text labels remain the source of meaning. */
export default function AccentIcon({ icon: Icon, tone = 'web', size = 36, className = '', image, plain = false }: {
  icon?: LucideIcon; tone?: IconTone; size?: number; className?: string; image?: string; plain?: boolean
}) {
  return <span className={`accent-icon${plain ? ' accent-icon-plain' : ''} ${className}`} data-tone={tone}
    style={{ '--accent-size': `${size}px` } as CSSProperties} aria-hidden="true">
    <span className="accent-icon-art">{image ? <img src={import.meta.env.BASE_URL + 'assets/' + encodeURIComponent(image)} width={size} height={size} alt="" decoding="async"/> : Icon && <Icon size={22} strokeWidth={1.8}/>}</span>
  </span>
}
