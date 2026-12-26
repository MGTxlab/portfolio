import { useI18n } from '../lib/i18n'
import { scrollToId } from '../lib/motion'
import { site } from '../content'
import { ArrowUpIcon } from './Icons'
import s from './Footer.module.css'

export function Footer() {
  const { t, lang } = useI18n()
  return (
    <footer className={s.footer}>
      <div className={`container ${s.inner}`}>
        <p className={s.copy}>
          © 2027 {site.name} · {t.footer.rights}
        </p>
        <p className={s.thanks} lang="bm">
          « {t.footer.thanks} »{' '}
          <span className={s.meaning} lang={lang}>
            ({t.footer.thanksMeaning})
          </span>
        </p>
        <a
          className={s.top}
          href="#accueil"
          onClick={(e) => {
            e.preventDefault()
            scrollToId('accueil')
          }}
        >
          {t.footer.top}
          <ArrowUpIcon />
        </a>
      </div>
    </footer>
  )
}
