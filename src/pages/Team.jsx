import React, { useState } from 'react'
import { useStore } from '../store.jsx'
import { Avatar, Btn, Empty, Icon, Modal, PriorityPill } from '../ui.jsx'
import { fmtDate, fullName, isOverdue, roleLabel, statusLabel } from '../utils.js'

const LOAD_MAX = 8 // задач для 100% загрузки

export default function Team() {
  const { data, me, navigate } = useStore()
  const [selected, setSelected] = useState(null)
  const [q, setQ] = useState('')

  const users = data.users.filter((u) => {
    if (!q.trim()) return true
    const s = q.trim().toLowerCase()
    return `${u.firstName} ${u.lastName} ${u.position} ${u.email}`.toLowerCase().includes(s)
  })

  const statsFor = (u) => {
    const tasks = data.tasks.filter((t) => t.assigneeId === u.id)
    const active = tasks.filter((t) => t.status !== 'done')
    const overdue = active.filter(isOverdue)
    const load = Math.min(100, Math.round((active.length / LOAD_MAX) * 100))
    return { active: active.length, overdue: overdue.length, load, tasks: active }
  }

  const loadClass = (load) => (load >= 90 ? 'load-high' : load >= 60 ? 'load-mid' : 'load-low')

  const canSeeTasks = (u) => me.role === 'admin' || me.role === 'manager' || u.id === me.id

  const selStats = selected ? statsFor(selected) : null

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Команда</h1>
          <div className="page-sub">{data.users.length} сотрудников · загрузка считается по открытым задачам</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <span className="search-icon"><Icon name="search" size={16} /></span>
          <input className="input" placeholder="Поиск сотрудника…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {users.length === 0 ? (
        <div className="card"><Empty icon="users" title="Сотрудники не найдены" /></div>
      ) : (
        <div className="team-grid">
          {users.map((u) => {
            const s = statsFor(u)
            return (
              <div key={u.id} className="card team-card" onClick={() => setSelected(u)}>
                <div className="row" style={{ gap: 12 }}>
                  <Avatar user={u} size={46} />
                  <div style={{ minWidth: 0 }}>
                    <div className="bold">{fullName(u)}</div>
                    <div className="small muted">{u.position}</div>
                  </div>
                </div>

                <div className="small faint">{u.email}</div>

                <div className="team-stats">
                  <span><b style={{ color: 'var(--accent)' }}>{s.active}</b><br /><span className="tiny muted">активных</span></span>
                  <span><b style={{ color: s.overdue ? 'var(--danger)' : 'var(--text-faint)' }}>{s.overdue}</b><br /><span className="tiny muted">просрочено</span></span>
                  <span className="spacer" />
                  <span style={{ textAlign: 'right' }}>
                    <b>{s.load}%</b><br /><span className="tiny muted">загрузка</span>
                  </span>
                </div>

                <div className="load-track">
                  <div className={`load-fill ${loadClass(s.load)}`} style={{ width: `${Math.max(4, s.load)}%` }} />
                </div>

                <div className="row-between tiny faint">
                  <span>{roleLabel(u.role)}</span>
                  <span className="row" style={{ gap: 4 }}>Открыть карточку <Icon name="chevron" size={13} /></span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        wide
        title={selected ? fullName(selected) : ''}
        footer={<Btn variant="secondary" onClick={() => setSelected(null)}>Закрыть</Btn>}
      >
        {selected && (
          <>
            <div className="row" style={{ gap: 14 }}>
              <Avatar user={selected} size={58} />
              <div>
                <div className="bold" style={{ fontSize: 16 }}>{fullName(selected)}</div>
                <div className="small muted">{selected.position} · {roleLabel(selected.role)}</div>
                <div className="small faint">{selected.email}</div>
              </div>
            </div>

            <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', marginBottom: 0 }}>
              <div className="stat-card accent" style={{ boxShadow: 'none' }}>
                <span className="stat-value">{selStats.active}</span><span className="stat-label">Активных</span>
              </div>
              <div className={`stat-card ${selStats.overdue ? 'danger' : ''}`} style={{ boxShadow: 'none' }}>
                <span className="stat-value">{selStats.overdue}</span><span className="stat-label">Просрочено</span>
              </div>
              <div className="stat-card warning" style={{ boxShadow: 'none' }}>
                <span className="stat-value">{selStats.load}%</span><span className="stat-label">Загрузка</span>
              </div>
            </div>

            {canSeeTasks(selected) ? (
              <div>
                <h3 style={{ margin: '6px 0 8px' }}>Активные задачи</h3>
                {selStats.tasks.length === 0 ? (
                  <span className="small faint">Нет открытых задач 🎉</span>
                ) : (
                  selStats.tasks.map((t) => {
                    const p = data.projects.find((x) => x.id === t.projectId)
                    const late = isOverdue(t)
                    return (
                      <div
                        key={t.id}
                        className="list-item"
                        style={{ cursor: 'pointer' }}
                        onClick={() => { setSelected(null); navigate(`task/${t.id}`) }}
                      >
                        <div className="list-item-main">
                          <div className="list-item-title">{t.title}</div>
                          <div className="list-item-sub">
                            <span className="task-key">{t.key}</span>
                            <span>{p?.name}</span>
                            <span className={`pill pill-status st-${t.status}`}>{statusLabel(t.status)}</span>
                          </div>
                        </div>
                        <PriorityPill id={t.priority} />
                        <span className={`task-deadline ${late ? 'late' : ''}`}>{fmtDate(t.deadline)}</span>
                      </div>
                    )
                  })
                )}
              </div>
            ) : (
              <div className="small faint">Подробности задач доступны руководителям и администратору.</div>
            )}
          </>
        )}
      </Modal>
    </>
  )
}
