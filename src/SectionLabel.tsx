/** Quiet chapter marker; the institutional logo stays in the navbar and footer. */
export default function SectionLabel({ children, className = '', tone = 'light', as: Tag = 'p' }: {
  children: string
  className?: string
  tone?: 'light' | 'dark'
  as?: 'p' | 'span'
}) {
  return <Tag className={`${className} section-label`} data-label-tone={tone}>
    <span>{children}</span>
  </Tag>
}
