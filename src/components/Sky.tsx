import { useEffect, useRef } from 'react'

/**
 * Canvas WebGL plein écran (ciel + réseau du hero). Three.js est chargé à part,
 * une fois la page prête et le navigateur au repos, pour ne pas retarder l'affichage.
 */
export function Sky({ anchorId, onReady }: { anchorId: string; onReady: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const readyRef = useRef(onReady)
  readyRef.current = onReady

  useEffect(() => {
    let disposed = false
    let dispose: (() => void) | undefined
    const start = async () => {
      const anchor = document.getElementById(anchorId)
      if (!anchor || !ref.current || disposed) return
      try {
        const { createScene } = await import('../three/scene')
        if (disposed || !ref.current) return
        const s = createScene({ canvas: ref.current, anchor, compact: window.innerWidth < 760 })
        dispose = s.dispose
        ref.current.dataset.ready = ''
        readyRef.current()
      } catch {
        /* WebGL indisponible : la version statique reste affichée */
      }
    }
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200))
    const id = idle(start, { timeout: 1200 })
    return () => {
      disposed = true
      window.cancelIdleCallback?.(id as number)
      dispose?.()
    }
  }, [anchorId])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none',
        opacity: 0,
        transition: 'opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      data-sky
    />
  )
}
