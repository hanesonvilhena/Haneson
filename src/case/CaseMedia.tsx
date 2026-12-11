import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { caseMedia, caseVideos } from './caseContent'

export function CaseVideo({ kind, className = '' }: { kind: keyof typeof caseVideos; className?: string }) {
  const media = caseVideos[kind]
  const frame = useRef<HTMLDivElement>(null), video = useRef<HTMLVideoElement>(null)
  const toggle = useRef<() => void>(() => {})
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const node = video.current, box = frame.current
    if (!node || !box) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false, manuallyPaused = false, userStarted = false
    const load = () => { if (!node.getAttribute('src')) { node.src = caseMedia(media.file); node.load() } }
    const sync = () => {
      if (visible && !document.hidden && !manuallyPaused && (!reduced.matches || userStarted)) {
        load(); void node.play().catch(() => {})
      } else node.pause()
    }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() }, { rootMargin: '-18% 0px -18%', threshold: .35 })
    observer.observe(box)
    toggle.current = () => {
      if (node.paused) { manuallyPaused = false; userStarted = true; load(); void node.play().catch(() => {}) }
      else { manuallyPaused = true; node.pause() }
    }
    document.addEventListener('visibilitychange', sync); reduced.addEventListener('change', sync)
    return () => { observer.disconnect(); node.pause(); document.removeEventListener('visibilitychange', sync); reduced.removeEventListener('change', sync) }
  }, [media.file])
  return <div className={`ci-phone ${className}`} ref={frame}>
    <span className="ci-speaker" aria-hidden="true"/>
    <video ref={video} width={480} height={media.height} poster={caseMedia(media.poster)} preload="none" muted playsInline loop aria-label={media.label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)}/>
    {!failed && <button className="ci-play" type="button" onClick={() => toggle.current()} aria-label={`${playing ? 'Pausar' : 'Reproduzir'} vídeo: ${media.label}`}>{playing ? <Pause size={13}/> : <Play size={13}/>}</button>}
    {failed && <p className="ci-video-error" role="status">Vídeo indisponível. A captura e a descrição do projeto continuam disponíveis.</p>}
    <span className="ci-home-indicator" aria-hidden="true"/>
  </div>
}

