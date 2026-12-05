import React, { useMemo, useState } from 'react'
import { canMoveTask, useStore } from '../store.jsx'
import Kanban from '../components/Kanban.jsx'
import {
  Btn,
  Empty,
  Icon,
  OverdueMark,
  PriorityPill,
  Select,
} from '../ui.jsx'
import {
  PRIORITIES,
  STATUSES,
  fmtDate,
  isOverdue,
  statusLabel,
} from '../utils.js'

const SORTS = {
  deadline: 'По сроку',
  priority: 'По приоритету',
  title: 'По названию',
  created: 'По дате создания',
}

export default function MyTasks() {
  const { data, me, navigate, actions } = useStore()
  const [view, setView] = useState('list')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [project, setProject] = useState('all')
  const [priority, setPriority] = useState('all')
  const [due, setDue] = useState('all')
  const [onlyOverdue, setOnlyOverdue] = useState(false)
  const [sort, setSort] = useState('deadline')

  const myProjects = data.projects.filter(
    (p) => p.leadId === me.id || p.memberIds.includes(me.id) || me.role === 'admin',
  )

  const base = useMemo(
    () => data.tasks.filter((t) => t.assigneeId === me.id),
    [data.tasks, me.id],
  )

  const filtered = useMemo(() => {
    let list = base
    if (q.trim()) {
      const s = q.trim().toLowerCase()
      list = list.filter((t) => t.title.toLowerCase().includes(s) || t.key.toLowerCase().includes(s))
    }
    if (status !== 'all') list = list.filter((t) => t.status === status)
    if (project !== 'all') list = list.filter((t) => t.projectId === project)
    if (priority !== 'all') list = list.filter((t) => t.priority === priority)
    if (onlyOverdue) list = list.filter(isOverdue)
    if (due === 'week') list = list.filter((t) => t.deadline && t.status !== 'done' && t.deadline <= endOfWeek())
    if (due === 'month') list = list.filter((t) => t.deadline && t.status !== 'done' && t.deadline <= endOfMonth())
    if (due === 'none') list = list.filter((t) => !t.deadline)

    const pIndex = { critical: 0, high: 1, medium: 2, low: 3 }
    return [...list].sort((a, b) => {
      if (sort === 'deadline') return (a.deadline || '9999').localeCompare(b.deadline || '9999')
      if (sort === 'priority') return pIndex[a.priority] - pIndex[b.priority]
      if (sort === 'title') return a.title.localeCompare(b.title, 'ru')
      return new Date(b.createdAt) - new Date(a.createdAt)
    })
  }, [base, q, status, project, priority, onlyOverdue, due, sort])

  const reset = () => {
    setQ(''); setStatus('all'); setProject('all'); setPriority('all')
    setOnlyOverdue(false); setDue('all'); setSort('deadline')
  }

  const projectById = (id) => data.projects.find((p) => p.id === id)
  const userById = (id) => data.users.find((u) => u.id === id)
  const hasFilters = q || status !== 'all' || project !== 'all' || priority !== 'all' || onlyOverdue || due !== 'all'

  const open = filtered.filter((t) => t.status !== 'done').length
  const done = filtered.filter((t) => t.status === 'done').length

  const onMove = (taskId, st) => {
    const t = data.tasks.find((x) => x.id === taskId)
    if (t && canMoveTask(me, projectById(t.projectId), t)) actions.moveTask(taskId, st)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Мои задачи</h1>
          <div className="page-sub">
            {open} открытых · {done} выполнено{hasFilters ? ` · найдено ${filtered.length}` : ''}
          </div>
        </div>
        <div className="view-toggle" role="group" aria-label="Вид отображения">
          <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>
            <Icon name="list" size={15} /> Список
          </button>
          <button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}>
            <Icon name="grid" size={15} /> Доска
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <span className="search-icon"><Icon name="search" size={16} /></span>
          <input
            className="input"
            placeholder="Поиск по названию или номеру…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Статус">
          <option value="all">Все статусы</option>
          {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </Select>
        <Select value={project} onChange={(e) => setProject(e.target.value)} aria-label="Проект">
          <option value="all">Все проекты</option>
          {myProjects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Приоритет">
          <option value="all">Любой приоритет</option>
          {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </Select>
        <Select value={due} onChange={(e) => setDue(e.target.value)} aria-label="Срок">
          <option value="all">Любой срок</option>
          <option value="week">До конца недели</option>
          <option value="month">До конца месяца</option>
          <option value="none">Без срока</option>
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Сортировка">
          {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
        <label className="row small" style={{ gap: 7, cursor: 'pointer', whiteSpace: 'nowrap' }}>
          <input
            type="checkbox"
            checked={onlyOverdue}
            onChange={(e) => setOnlyOverdue(e.target.checked)}
          />
          Только просроченные
        </label>
        {hasFilters && (
          <Btn variant="ghost" icon="x" onClick={reset}>Сбросить</Btn>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <Empty
            icon="tasks"
            title={hasFilters ? 'Ничего не найдено' : 'У вас пока нет задач'}
            text={hasFilters
              ? 'Попробуйте изменить фильтры или поисковый запрос.'
              : 'Когда руководитель назначит вам задачу, она появится здесь.'}
            action={hasFilters ? <Btn variant="secondary" onClick={reset}>Сбросить фильтры</Btn> : null}
          />
        </div>
      ) : view === 'board' ? (
        <Kanban
          tasks={filtered}
          users={data.users}
          projects={data.projects}
          showProject
          canMove={(t) => canMoveTask(me, projectById(t.projectId), t)}
          onMove={onMove}
          onOpen={(t) => navigate(`task/${t.id}`)}
          emptyText="Перетащите сюда"
        />
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="task-table">
            <thead>
              <tr>
                <th>Задача</th>
                <th>Проект</th>
                <th>Статус</th>
                <th>Приоритет</th>
                <th>Срок</th>
                <th>Постановщик</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => {
                const p = projectById(t.projectId)
                const late = isOverdue(t)
                return (
                  <tr key={t.id} onClick={() => navigate(`task/${t.id}`)}>
                    <td>
                      <div className="cell-title">{t.title}</div>
                      <div className="task-key">{t.key}</div>
                    </td>
                    <td className="small muted">{p?.name}</td>
                    <td><span className={`pill pill-status st-${t.status}`}>{statusLabel(t.status)}</span></td>
                    <td><PriorityPill id={t.priority} /></td>
                    <td className={`task-deadline ${late ? 'late' : ''}`}>
                      {fmtDate(t.deadline)}
                      {late && <> <OverdueMark task={t} /></>}
                    </td>
                    <td className="small muted">
                      {userById(t.reporterId) ? `${userById(t.reporterId).firstName} ${userById(t.reporterId).lastName}` : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Мобильный вид: карточки вместо таблицы */}
          <div className="task-cards" style={{ padding: 12 }}>
            {filtered.map((t) => {
              const p = projectById(t.projectId)
              const late = isOverdue(t)
              const reporter = userById(t.reporterId)
              return (
                <div key={t.id} className={`task-card-row ${late ? 'late' : ''}`} onClick={() => navigate(`task/${t.id}`)}>
                  <div className="row-between">
                    <span className="task-key">{t.key}</span>
                    <PriorityPill id={t.priority} />
                  </div>
                  <b>{t.title}</b>
                  <div className="small muted">{p?.name}</div>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <span className={`pill pill-status st-${t.status}`}>{statusLabel(t.status)}</span>
                    <span className={`task-deadline ${late ? 'late' : ''}`}>
                      <Icon name="calendar" size={13} /> {fmtDate(t.deadline)}
                    </span>
                    {late && <OverdueMark task={t} />}
                  </div>
                  {reporter && (
                    <div className="tiny faint">Постановщик: {reporter.firstName} {reporter.lastName}</div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}

function endOfWeek() {
  const d = new Date()
  const day = d.getDay()
  d.setDate(d.getDate() + (7 - (day === 0 ? 7 : day)))
  return d.toISOString().slice(0, 10)
}
function endOfMonth() {
  const d = new Date()
  d.setMonth(d.getMonth() + 1, 0)
  return d.toISOString().slice(0, 10)
}
