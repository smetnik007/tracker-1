import React, { useEffect } from 'react'
import {
  PRIORITIES,
  PROJECT_STATUSES,
  STATUSES,
  avatarColor,
  initialsOf,
  priority as priorityOf,
  projectStatusLabel,
  statusLabel,
} from './utils.js'

// ---------- Иконки (feather-style) ----------

const PATHS = {
  home: ['M3 9.5 12 2l9 7.5V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10'],
  tasks: ['M9 11.5l2.5 2.5L21 4.5', 'M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'],
  folder: ['M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  bell: ['M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9', 'M13.73 21a2 2 0 0 1-3.46 0'],
  settings: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  menu: ['M3 6h18', 'M3 12h18', 'M3 18h18'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M21 21l-4.35-4.35'],
  plus: ['M12 5v14', 'M5 12h14'],
  x: ['M18 6 6 18', 'M6 6l12 12'],
  edit: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z'],
  trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
  clip: ['M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48'],
  message: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  calendar: ['M3 5h18v16H3z', 'M16 3v4', 'M8 3v4', 'M3 11h18'],
  chevron: ['M6 9l6 6 6-6'],
  back: ['M19 12H5', 'M12 19l-7-7 7-7'],
  user: ['M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2', 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8'],
  mail: ['M3 5h18v14H3z', 'M3 6l9 7 9-7'],
  sun: ['M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', 'M12 1v2', 'M12 21v2', 'M4.2 4.2l1.4 1.4', 'M18.4 18.4l1.4 1.4', 'M1 12h2', 'M21 12h2', 'M4.2 19.8l1.4-1.4', 'M18.4 5.6l1.4-1.4'],
  moon: ['M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'],
  filter: ['M22 3H2l8 9.46V19l4 2v-8.54z'],
  check: ['M20 6 9 17l-5-5'],
  link: ['M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', 'M15 3h6v6', 'M10 14 21 3'],
  send: ['M22 2 11 13', 'M22 2 15 22 11 13 2 9z'],
  eye: ['M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  eyeOff: ['M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94', 'M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19', 'M1 1l22 22', 'M9.9 9.9a3 3 0 1 0 4.2 4.2'],
  clock: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 6v6l4 2'],
  grid: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M14 14h7v7h-7z', 'M3 14h7v7H3z'],
  list: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'],
  archive: ['M21 8v13H3V8', 'M1 3h22v5H1z', 'M10 12h4'],
  alert: ['M12 9v4', 'M12 17h.01', 'M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'],
  refresh: ['M23 4v6h-6', 'M1 20v-6h6', 'M3.51 9a9 9 0 0 1 14.85-3.36L23 10', 'M1 14l4.64 4.36A9 9 0 0 0 20.49 15'],
  bolt: ['M13 2 3 14h9l-1 8 10-12h-9l1-8z'],
}

export const Icon = ({ name, size = 18, className = '' }) => {
  const paths = PATHS[name] || []
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  )
}

// ---------- Аватар ----------

export const Avatar = ({ user, size = 32 }) => {
  if (!user) return <span className="avatar" style={{ width: size, height: size }}>?</span>
  const style = { width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.38)) }
  if (user.avatar) {
    return <img className="avatar" style={style} src={user.avatar} alt={fullNameShort(user)} />
  }
  const color = avatarColor(`${user.firstName} ${user.lastName}`)
  return (
    <span className="avatar" style={{ ...style, background: color }}>
      {initialsOf(user)}
    </span>
  )
}

const fullNameShort = (u) => `${u.firstName} ${u.lastName}`

// ---------- Бейджи ----------

export const PriorityPill = ({ id, compact = false }) => {
  const p = priorityOf(id)
  return (
    <span className="pill pill-priority" style={{ '--pill-color': p.color }} title={`Приоритет: ${p.label}`}>
      <i className="pill-dot" />
      {compact ? p.label : p.label}
    </span>
  )
}

export const StatusPill = ({ id }) => (
  <span className={`pill pill-status st-${id}`}>{statusLabel(id)}</span>
)

export const ProjectStatusPill = ({ id }) => (
  <span className={`pill pill-project ps-${id}`}>{projectStatusLabel(id)}</span>
)

export const OverdueMark = ({ task }) => {
  const overdue = task.deadline && task.status !== 'done' && task.deadline < new Date().toISOString().slice(0, 10)
  if (!overdue) return null
  return <span className="overdue-mark" title="Задача просрочена">просрочено</span>
}

// ---------- Кнопки, поля ----------

export const Btn = ({ children, variant = 'primary', icon, className = '', ...rest }) => (
  <button className={`btn btn-${variant} ${className}`} {...rest}>
    {icon && <Icon name={icon} size={16} />}
    {children}
  </button>
)

export const IconButton = ({ name, title, className = '', size = 18, ...rest }) => (
  <button className={`icon-btn ${className}`} title={title} aria-label={title} {...rest}>
    <Icon name={name} size={size} />
  </button>
)

export const Field = ({ label, hint, error, children, required }) => (
  <label className="field">
    <span className="field-label">
      {label}
      {required && <b className="req">*</b>}
    </span>
    {children}
    {hint && !error && <span className="field-hint">{hint}</span>}
    {error && <span className="field-error">{error}</span>}
  </label>
)

export const Input = (props) => <input className="input" {...props} />
export const Textarea = (props) => <textarea className="input" rows={4} {...props} />
export const Select = ({ children, ...rest }) => (
  <select className="input select" {...rest}>
    {children}
  </select>
)

// ---------- Модальное окно ----------

export const Modal = ({ open, title, onClose, children, footer, wide = false }) => {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true">
        <div className="modal-head">
          <h3>{title}</h3>
          <IconButton name="x" title="Закрыть" onClick={onClose} />
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

// ---------- Пустое состояние ----------

export const Empty = ({ icon = 'tasks', title, text, action }) => (
  <div className="empty">
    <div className="empty-icon">
      <Icon name={icon} size={26} />
    </div>
    <h4>{title}</h4>
    {text && <p>{text}</p>}
    {action}
  </div>
)

// ---------- Табы ----------

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="tabs" role="tablist">
    {tabs.map((t) => (
      <button
        key={t.id}
        role="tab"
        aria-selected={value === t.id}
        className={`tab ${value === t.id ? 'active' : ''}`}
        onClick={() => onChange(t.id)}
      >
        {t.label}
        {t.count != null && <span className="tab-count">{t.count}</span>}
      </button>
    ))}
  </div>
)

// ---------- Метки (теги) ----------

export const TagChip = ({ children, onRemove }) => (
  <span className="tag">
    {children}
    {onRemove && (
      <button type="button" className="tag-x" onClick={onRemove} aria-label="Убрать тег">
        ×
      </button>
    )}
  </span>
)

export const statusOptions = (withDone = true) =>
  STATUSES.filter((s) => withDone || s.id !== 'done')
export const priorityOptions = () => PRIORITIES
export const projectStatusOptions = () => PROJECT_STATUSES
