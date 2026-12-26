import { useEffect, useState } from 'react'
import { useI18n } from './lib/i18n'
import { initReveals, startSmoothScroll } from './lib/motion'
import { Loader, shouldShowLoader } from './components/Loader'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Journey } from './components/Journey'
import { Stats } from './components/Stats'
import { Projects } from './components/Projects'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'

export default function App() {
  const { t } = useI18n()
  const [showLoader, setShowLoader] = useState(shouldShowLoader)
  const [ready, setReady] = useState(!showLoader)

  useEffect(() => {
    startSmoothScroll()
    return initReveals()
  }, [])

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
      <Nav />
      <main id="main" data-ready={ready || undefined}>
        <Hero ready={ready} />
        <About />
        <Journey />
        <Stats />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
