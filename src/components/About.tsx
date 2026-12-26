import { useI18n } from '../lib/i18n'
import { site } from '../content'
import { portrait } from '../assets/images'
import { DownloadIcon } from './Icons'
import s from './About.module.css'

export function About() {
  const { t } = useI18n()
  return (
    <section id="a-propos" data-signal-state="raw" className="section bogolan defer" style={{ '--cis': '1000px' } as React.CSSProperties} aria-labelledby="about-title">
      <div className={`container ${s.grid}`}>
        <figure className={s.figure} data-reveal>
          <div className={s.frame}>
            <div className={s.inner}>
              <img
                src={portrait.src}
                srcSet={portrait.srcSet}
                sizes="(max-width: 900px) 70vw, 380px"
                width={portrait.width}
                height={portrait.height}
                alt={t.about.photoAlt}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </figure>

        <div>
          <p className="eyebrow" data-reveal>
            {t.about.eyebrow}
          </p>
          <h2 id="about-title" className="h2" data-reveal>
            {t.about.title}
          </h2>
          <div className={s.text}>
            {t.about.paragraphs.map((p, i) => (
              <p key={i} data-reveal>
                {p}
              </p>
            ))}
          </div>
          <dl className={s.facts} data-reveal>
            {t.about.facts.map((f) => (
              <div key={f.k} className={s.fact}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <a className="btn btn-primary" href={site.cv} download data-reveal>
            <DownloadIcon />
            {t.about.cv}
          </a>
        </div>
      </div>
    </section>
  )
}
