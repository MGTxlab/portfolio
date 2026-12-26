import { useRef, useState } from 'react'
import { useI18n } from '../lib/i18n'
import { reducedMotion } from '../lib/motion'
import { site } from '../content'
import { CopyIcon, GitHubIcon, LinkedInIcon, MailIcon, PinIcon } from './Icons'
import s from './Contact.module.css'

type Status = 'idle' | 'sending' | 'success' | 'error' | 'unconfigured'

// URL du service de formulaire (Formspree conseillé), fournie par la variable d'environnement — jamais en dur.
const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT

async function celebrate() {
  if (reducedMotion()) return
  const { default: confetti } = await import('canvas-confetti')
  const colors = ['#e8b33d', '#f3ce73', '#1fa36b', '#3fd393']
  confetti({ particleCount: 90, spread: 75, startVelocity: 42, origin: { y: 0.7 }, colors, disableForReducedMotion: true })
  window.setTimeout(() => confetti({ particleCount: 60, spread: 110, origin: { y: 0.65 }, colors, disableForReducedMotion: true }), 220)
}

export function Contact() {
  const { t } = useI18n()
  const [status, setStatus] = useState<Status>('idle')
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef(0)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!ENDPOINT) {
      setStatus('unconfigured')
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setStatus('success')
      celebrate()
    } catch {
      setStatus('error')
    }
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
    } catch {
      // repli : sélection d'un champ temporaire
      const ta = document.createElement('textarea')
      ta.value = site.email
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 2200)
  }

  const message =
    status === 'success' ? t.contact.success : status === 'error' ? t.contact.error : status === 'unconfigured' ? t.contact.notConfigured : ''

  return (
    <section id="contact" data-signal-state="calm" className={`section bogolan defer ${s.section}`} style={{ '--cis': '900px' } as React.CSSProperties} aria-labelledby="contact-title">
      <div className={`container ${s.grid}`}>
        <div>
          <p className="eyebrow" data-reveal>
            {t.contact.eyebrow}
          </p>
          <h2 id="contact-title" className="h2" data-reveal>
            {t.contact.title}
          </h2>
          <p className="lead" data-reveal>
            {t.contact.body}
          </p>

          <div className={s.direct} data-reveal>
            <p className={s.or}>{t.contact.or}</p>
            <div className={s.emailRow}>
              <a className={s.email} href={`mailto:${site.email}`}>
                <MailIcon />
                {site.email}
              </a>
              <button type="button" className={`btn btn-sm ${s.copy}`} onClick={copyEmail} data-copied={copied || undefined}>
                <CopyIcon />
                <span aria-hidden={copied}>{copied ? t.contact.copied : t.contact.copy}</span>
              </button>
              <span className="sr-only" role="status" aria-live="polite">
                {copied ? t.contact.copied : ''}
              </span>
            </div>
            <ul className={s.links}>
              <li>
                <a className="icon-btn" href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (MGTxlab)">
                  <GitHubIcon />
                </a>
              </li>
              <li>
                <a className="icon-btn" href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <LinkedInIcon />
                </a>
              </li>
            </ul>
            <p className={s.location}>
              <PinIcon />
              {t.contact.location}
            </p>
          </div>
        </div>

        <form className={s.form} onSubmit={onSubmit} data-reveal noValidate={false}>
          <div className={s.field}>
            <label htmlFor="c-name">{t.contact.name}</label>
            <input id="c-name" name="name" type="text" autoComplete="name" required maxLength={120} />
          </div>
          <div className={s.field}>
            <label htmlFor="c-email">{t.contact.email}</label>
            <input id="c-email" name="email" type="email" autoComplete="email" required maxLength={200} />
          </div>
          <div className={s.field}>
            <label htmlFor="c-message">{t.contact.message}</label>
            <textarea id="c-message" name="message" rows={6} required maxLength={5000} />
          </div>
          {/* piège à robots (Formspree) : invisible pour les humains */}
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className={s.honeypot} aria-hidden="true" />
          <button className="btn btn-primary" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? t.contact.sending : t.contact.send}
          </button>
          <p className={s.status} data-status={status} role={status === 'error' || status === 'unconfigured' ? 'alert' : 'status'}>
            {message}
          </p>
        </form>
      </div>
    </section>
  )
}
