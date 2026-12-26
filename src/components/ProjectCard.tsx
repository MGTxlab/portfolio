import { useRef } from 'react'
import type { Project } from '../content'
import { useI18n } from '../lib/i18n'
import { useTilt } from '../lib/useTilt'
import { screenshots } from '../assets/images'
import { Illustration } from './Illustration'
import { ExternalIcon, PlusIcon } from './Icons'
import s from './Projects.module.css'

const FRAME_RATIO = 10 / 16 // hauteur / largeur du cadre de la capture

export function StatusBadge({ status }: { status: Project['status'] }) {
  const { t } = useI18n()
  const pulse = status === 'live' || status === 'delivered'
  return (
    <span className={`badge badge-${status}`}>
      {pulse && <span className="pulse" aria-hidden="true" />}
      {t.projects.status[status]}
    </span>
  )
}

export function ProjectMedia({ project, eager }: { project: Project; eager?: boolean }) {
  const { t } = useI18n()
  if (project.image) {
    const img = screenshots[project.image.key]
    // décalage pour « parcourir » la capture jusqu'en bas au survol
    const shift = Math.max(0, 1 - FRAME_RATIO / (img.height / img.width)) * 100
    return (
      <img
        className={s.shot}
        src={img.src}
        srcSet={img.srcSet}
        sizes="(max-width: 760px) 92vw, (max-width: 1200px) 46vw, 560px"
        width={img.width}
        height={img.height}
        alt={project.image.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={{ '--shift': `-${shift.toFixed(1)}%` } as React.CSSProperties}
      />
    )
  }
  if (project.illustration) {
    return (
      <div className={s.illu} role="img" aria-label={`${project.title} · ${t.projects.noScreenshot}`}>
        <Illustration kind={project.illustration} />
      </div>
    )
  }
  return null
}

export function ProjectCard({ project, onDetails }: { project: Project; onDetails: (p: Project, trigger: HTMLElement) => void }) {
  const { t } = useI18n()
  const ref = useRef<HTMLElement>(null)
  useTilt(ref)
  const titleId = `pj-${project.id}`

  return (
    <article className={s.card} ref={ref} aria-labelledby={titleId} data-card>
      <span className={s.glare} aria-hidden="true" />
      <div className={s.media}>
        <ProjectMedia project={project} />
        <div className={s.badgeWrap}>
          <StatusBadge status={project.status} />
        </div>
      </div>
      <div className={s.body}>
        <h3 id={titleId} className={s.cardTitle}>
          {project.title}
        </h3>
        <p className={s.tagline}>{project.tagline}</p>
        <ul className={s.chips} aria-label={t.projects.stackLabel}>
          {project.stack.map((x) => (
            <li key={x} className="chip">
              {x}
            </li>
          ))}
        </ul>
        <div className={s.actions}>
          {project.url && (
            <a className="btn btn-sm btn-primary" href={project.url} target="_blank" rel="noopener noreferrer">
              {t.projects.visit}
              <ExternalIcon />
              <span className="sr-only"> · {project.title}</span>
            </a>
          )}
          <button
            type="button"
            className="btn btn-sm"
            aria-haspopup="dialog"
            onClick={(e) => onDetails(project, e.currentTarget)}
          >
            <PlusIcon />
            {t.projects.details}
            <span className="sr-only"> · {project.title}</span>
          </button>
        </div>
      </div>
    </article>
  )
}
