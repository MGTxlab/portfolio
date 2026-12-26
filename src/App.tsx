import { useEffect, useState } from 'react'
import { useI18n } from './lib/i18n'
import { initReveals, startSmoothScroll } from './lib/motion'
import { Loader, shouldShowLoader } from './components/Loader'
import { Nav } from './components/Nav'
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
        <section id="accueil" className="section">
          <div className="container">
            <h1>{t.hero.title}</h1>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
