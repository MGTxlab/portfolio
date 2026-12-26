import { useEffect } from 'react'
import { useI18n } from './lib/i18n'
import { initReveals, startSmoothScroll } from './lib/motion'
import { Footer } from './components/Footer'

export default function App() {
  const { t } = useI18n()

  useEffect(() => {
    startSmoothScroll()
    return initReveals()
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        {t.a11y.skip}
      </a>
      <main id="main">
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
