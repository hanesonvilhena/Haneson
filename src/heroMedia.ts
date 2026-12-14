const widths = [480, 640, 800, 960, 1280, 1600, 1920, 2720]
export const heroImageSizes = '(max-width: 360px) calc(100vw + 10px), (max-width: 900px) calc(100vw + 12px), (max-width: 1540px) 61vw, 960px'
export const heroImageSources = Object.fromEntries(['avif', 'webp'].map(format => [format,
  widths.map(width => `${import.meta.env.BASE_URL}assets/hero-fast-20261214-${width}.${format} ${width}w`).join(', '),
])) as Record<'avif' | 'webp', string>
