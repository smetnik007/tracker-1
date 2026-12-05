// Общие утилиты NordFlow Tasks

export const STATUSES = [
  { id: 'backlog', label: 'Бэклог' },
  { id: 'planned', label: 'Запланировано' },
  { id: 'in_progress', label: 'В работе' },
  { id: 'review', label: 'На проверке' },
  { id: 'done', label: 'Выполнено' },
]

export const PRIORITIES = [
  { id: 'low', label: 'Низкий', color: '#8b95a5' },
  { id: 'medium', label: 'Средний', color: '#3b82f6' },
  { id: 'high', label: 'Высокий', color: '#f59e0b' },
  { id: 'critical', label: 'Критический', color: '#ef4444' },
]

export const PROJECT_STATUSES = [
  { id: 'planned', label: 'Планируется' },
  { id: 'active', label: 'Активный' },
  { id: 'paused', label: 'Приостановлен' },
  { id: 'done', label: 'Завершён' },
  { id: 'archived', label: 'Архивный' },
]

export const ROLES = [
  { id: 'admin', label: 'Администратор' },
  { id: 'manager', label: 'Руководитель проекта' },
  { id: 'employee', label: 'Сотрудник' },
]

export const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label || id
export const priority = (id) => PRIORITIES.find((p) => p.id === id) || PRIORITIES[1]
export const projectStatusLabel = (id) => PROJECT_STATUSES.find((s) => s.id === id)?.label || id
export const roleLabel = (id) => ROLES.find((r) => r.id === id)?.label || id

let seq = 0
export const uid = (p = 'id') =>
  `${p}_${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 7)}`

const pad = (n) => String(n).padStart(2, '0')

/** Текущая дата в формате YYYY-MM-DD */
export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Дата через N дней (можно отрицательное) в формате YYYY-MM-DD */
export const addDays = (n, base = new Date()) => {
  const d = new Date(base)
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** ISO-метка времени */
export const nowISO = () => new Date().toISOString()

export const fmtDate = (s) => {
  if (!s) return '—'
  const d = new Date(s.length === 10 ? s + 'T00:00:00' : s)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const fmtDateTime = (s) => {
  if (!s) return '—'
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const fmtTime = (s) => {
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

export const timeAgo = (s) => {
  const diff = Date.now() - new Date(s).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'только что'
  if (min < 60) return `${min} мин назад`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} ч назад`
  const days = Math.floor(h / 24)
  if (days < 7) return `${days} дн назад`
  return fmtDate(s.slice(0, 10))
}

/** Конец текущей недели (воскресенье) в формате YYYY-MM-DD */
export const weekEnd = () => {
  const d = new Date()
  const day = d.getDay() // 0 — воскресенье
  const diff = 7 - (day === 0 ? 7 : day)
  return addDays(diff)
}

export const isOverdue = (t) =>
  Boolean(t.deadline) && t.status !== 'done' && t.deadline < today()

export const isDueThisWeek = (t) =>
  Boolean(t.deadline) && t.status !== 'done' && t.deadline >= today() && t.deadline <= weekEnd()

export const isDueSoon = (t, days = 3) => {
  if (!t.deadline || t.status === 'done') return false
  return t.deadline >= today() && t.deadline <= addDays(days)
}

export const fullName = (u) => (u ? `${u.firstName} ${u.lastName}`.trim() : '—')

export const initialsOf = (u) =>
  u ? `${(u.firstName || ' ').trim()[0] || ''}${(u.lastName || ' ').trim()[0] || ''}`.toUpperCase() : '?'

export const userById = (users, id) => users.find((u) => u.id === id) || null

export const nameById = (users, id) => fullName(userById(users, id))

export const avatarColor = (name = '') => {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360
  return `hsl(${h} 55% 45%)`
}

/** Данные пользователя из localStorage/данных */
export const loadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export const saveJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.warn('Не удалось сохранить данные:', e)
  }
}

export const bytesSize = (n) => {
  if (n < 1024) return `${n} Б`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} КБ`
  return `${(n / 1024 / 1024).toFixed(1)} МБ`
}
