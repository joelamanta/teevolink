import { useEffect, useRef } from 'react'
import { useLang } from '../../contexts/LangContext'
import { useTheme } from '../../contexts/ThemeContext'

const SRC = '/xd10/interactive-demo.html?chrome=teevolink&embed=1&v=15'

/**
 * The receiver demo stays mounted for the whole dashboard session.
 * Switching tabs only moves it on or off screen, so it does not reload.
 */
export function ReceiverScreenFrame({ active }: { active: boolean }) {
  const { lang } = useLang()
  const { theme } = useTheme()
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const el = iframeRef.current
    if (!el) return
    const post = () => {
      el.contentWindow?.postMessage({ type: 'teevolink-lang', lang }, '*')
      el.contentWindow?.postMessage({ type: 'teevolink-theme', theme }, '*')
    }
    post()
    el.addEventListener('load', post)
    return () => el.removeEventListener('load', post)
  }, [lang, theme])

  return (
    <iframe
      ref={iframeRef}
      title="Receiver screen configuration"
      src={SRC}
      inert={!active}
      aria-hidden={!active}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        border: 'none',
        display: 'block',
        background: 'var(--bg3)',
        zIndex: 0,
        transform: 'translateZ(0)',
        pointerEvents: active ? 'auto' : 'none',
      }}
    />
  )
}

/** Route marker. The frame itself lives on the dashboard so it is not unmounted. */
export default function ReceiverScreenPage() {
  return null
}
