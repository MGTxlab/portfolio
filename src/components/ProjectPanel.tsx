import { useEffect, useRef } from 'react'
import type { Project } from '../content'
import { useI18n } from '../lib/i18n'
import { lockScroll } from '../lib/motion'
import { ProjectMedia, StatusBadge } from './ProjectCard'
import { CloseIcon, ExternalIcon } from './Icons'
import s from './ProjectPanel.module.css'

/**
 * Panneau de détails par-dessus la page. <dialog> natif : focus piégé, Échap pour fermer,
 * retour du focus sur le bouton « Détails » à la fermeture.
 */
export function ProjectPanel({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d || !project) return
    if (!d.open) d.showModal()
    lockScroll(true)
    return () => lockScroll(false)
  }, [project])

  const close = () => {
    const d = ref.current
    if (!d) return onClose()
    d.setAttribute('data-closing', '')
    window.setTimeout(() => {
      d.removeAttribute('data-closing')
      d.close()
    }, 220)
  }

  return (
    <dialog
      ref={ref}
      className={s.panel}
      aria-labelledby="panel-title"
      data-lenis-prevent
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      {project && (
        <div className={s.inner}>
          <header className={s.head}>
            <StatusBadge status={project.status} />
            <button type="button" className="icon-btn" onClick={close} aria-label={t.projects.close}>
              <CloseIcon />
            </button>
          </header>
          <h2 id="panel-title" className={s.title}>
            {project.title}
          </h2>
          <p className={s.tagline}>{project.tagline}</p>
          <div className={s.media}>
            <ProjectMedia project={project} eager />
          </div>
          <p className={s.intro}>{project.details.intro}</p>
          <ul className={s.points}>
            {project.details.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {project.details.role && (
            <div className={s.block}>
              <h3 className={s.label}>{t.projects.roleLabel}</h3>
              <p>{project.details.role}</p>
            </div>
          )}
          <div className={s.block}>
            <h3 className={s.label}>{t.projects.stackLabel}</h3>
            <ul className={s.chips}>
              {project.stack.map((x) => (
                <li key={x} className="chip">
                  {x}
                </li>
              ))}
            </ul>
          </div>
          {project.url && (
            <a className="btn btn-primary" href={project.url} target="_blank" rel="noopener noreferrer">
              {t.projects.visit} · {project.url.replace(/^https?:\/\/(www\.)?/, '')}
              <ExternalIcon />
            </a>
          )}
        </div>
      )}
    </dialog>
  )
}
