import React, { useMemo, useState } from 'react'
import { canSeeProject, useStore } from '../store.jsx'
import ProjectForm from '../components/ProjectForm.jsx'
import { Btn, Empty, Icon, ProjectStatusPill } from '../ui.jsx'
import { PROJECT_STATUSES, fmtDate, fullName, isOverdue } from '../utils.js'

export default function Projects() {
  const { data, me, navigate } = useStore()
  const [creating, setCreating] = useState(false)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')

  const visible = useMemo(
    () => data.projects.filter((p) => canSeeProject(me, p)),
    [data.projects, me],
  )

  const filtered = visible.filter((p) => {
    if (status !== 'all' && p.status !== status) return false
    if (!q.trim()) return true
    const s = q.trim().toLowerCase()
    return p.name.toLowerCase().includes(s) || p.key.toLowerCase().includes(s)
  })

  const lead = (id) => data.users.find((u) => u.id === id)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Проекты</h1>
          <div className="page-sub">{visible.length} проект(ов) доступно вам</div>
        </div>
        {me.role === 'admin' && (
          <Btn icon="plus" className="btn-cta" onClick={() => setCreating(true)}>Создать проект</Btn>
        )}
      </div>

      <div className="toolbar">
        <div className="search-field">
          <span className="search-icon"><Icon name="search" size={16} /></span>
          <input
            className="input"
            placeholder="Поиск по названию…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select className="input select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Статус проекта">
          <option value="all">Все статусы</option>
          {PROJECT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <Empty
            icon="folder"
            title="Проекты не найдены"
            text={q || status !== 'all'
              ? 'Измените фильтры или поисковый запрос.'
              : 'Вы не добавлены ни в один проект. Обратитесь к администратору.'}
          />
        </div>
      ) : (
        <div className="projects-grid">
          {filtered.map((p) => {
            const tasks = data.tasks.filter((t) => t.projectId === p.id)
            const openTasks = tasks.filter((t) => t.status !== 'done')
            const done = tasks.length - openTasks.length
            const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0
            const overdue = openTasks.filter(isOverdue).length
            const l = lead(p.leadId)

            return (
              <div key={p.id} className="card project-card" onClick={() => navigate(`project/${p.id}`)}>
                <div className="row-between">
                  <span className="row" style={{ gap: 8 }}>
                    <span className="task-key">{p.key}</span>
                    {overdue > 0 && <span className="overdue-mark">{overdue} просроч.</span>}
                  </span>
                  <ProjectStatusPill id={p.status} />
                </div>

                <h3>{p.name}</h3>
                <p className="project-desc">{p.description || 'Без описания'}</p>

                <div className="project-meta">
                  <span className="row" title="Руководитель">
                    <Icon name="user" size={14} /> {fullName(l)}
                  </span>
                  <span className="row" title="Открытые задачи">
                    <Icon name="tasks" size={14} /> {openTasks.length}
                  </span>
                  <span className="row" title="Участники">
                    <Icon name="users" size={14} /> {p.memberIds.length}
                  </span>
                  <span className="row" title="Дата завершения">
                    <Icon name="calendar" size={14} /> {fmtDate(p.dueDate)}
                  </span>
                </div>

                <div>
                  <div className="row-between tiny muted" style={{ marginBottom: 5 }}>
                    <span>Прогресс</span>
                    <span>{pct}% · {done}/{tasks.length}</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <ProjectForm open={creating} onClose={() => setCreating(false)} onSaved={(id) => id && navigate(`project/${id}`)} />
    </>
  )
}
