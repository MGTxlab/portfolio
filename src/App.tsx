import { useEffect, useState } from 'react'
import { useI18n } from './lib/i18n'
import { initReveals, onNear, scrollToId, startSmoothScroll, watchLayout } from './lib/motion'
import { Loader, shouldShowLoader } from './components/Loader'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Journey } from './components/Journey'
import { Stats } from './components/Stats'
import { Projects } from './components/Projects'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { SignalRail } from './components/SignalRail'

export default function App() {
  const { t } = useI18n()
  const [showLoader, setShowLoader] = useState(shouldShowLoader)
  const [ready, setReady] = useState(!showLoader)
  // Rendu en deux temps : nav + hero d'abord, le reste à la frame suivante (premier affichage plus léger)
  const [rest, setRest] = useState(false)

  useEffect(() => {
    startSmoothScroll()
    let timer = 0
    const raf = requestAnimationFrame(() => (timer = window.setTimeout(() => setRest(true), 0)))
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!rest) return
    // lien direct vers une section (ex. /#contact) : la cible n'existait pas encore au chargement
    const hash = decodeURIComponent(location.hash.slice(1))
    if (hash && hash !== 'accueil' && hash !== 'main') requestAnimationFrame(() => scrollToId(hash))
    // apparitions : préparées section par section, à l'approche
    const sections = Array.from(document.querySelectorAll('main > section:not(#accueil)'))
    const stops = sections.map((s) => onNear(s, () => initReveals(s)))
    const stopWatch = watchLayout(document.getElementById('main')!)
    return () => {
      stops.forEach((f) => f())
      stopWatch()
    }
  }, [rest])

  const onLoaded = () => {
    setReady(true)
    window.setTimeout(() => setShowLoader(false), 450) // après le fondu de sortie
  }

  return (
    <>
      {showLoader && <Loader onDone={onLoaded} />}
      <a className="skip" href="#main">
        {t.a11y.skip}
      </a>
      <Nav sectionsReady={rest} />
      <main id="main" data-ready={ready || undefined}>
        <Hero ready={ready} />
        {rest && (
          <>
            <SignalRail />
            <About />
            <Journey />
            <Stats />
            <Projects />
            <Contact />
          </>
        )}
      </main>
      {rest && <Footer />}
    </>
  )
}
