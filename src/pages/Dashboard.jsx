import React, { useMemo } from 'react'
import { canSeeProject, isProjectLead, useStore } from '../store.jsx'
import {
  Avatar,
  Empty,
  Icon,
  OverdueMark,
  PriorityPill,
  ProjectStatusPill,
  StatusPill,
} from '../ui.jsx'
import {
  fmtDate,
  fmtDateTime,
  fullName,
  isDueThisWeek,
  isOverdue,
  statusLabel,
  timeAgo,
  today,
  weekEnd,
} from '../utils.js'

export default function Dashboard() {
  const { data, me, navigate } = useStore()

  const myProjects = useMemo(
    () => data.projects.filter((p) => canSeeProject(me, p)),
    [data.projects, me],
  )

  const myTasks = useMemo(
    () => data.tasks.filter((t) => t.assigneeId === me.id),
    [data.tasks, me.id],
  )

  const active = myTasks.filter((t) => t.status !== 'done')
  const overdue = myTasks.filter(isOverdue)
  const week = myTasks.filter(isDueThisWeek)

  const upcoming = active
    .filter((t) => t.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 6)

  // последние обновления в проектах пользователя
  const recent = useMemo(() => {
    const ids = new Set(myProjects.map((p) => p.id))
    const items = []
    data.tasks.forEach((t) => {
      if (!ids.has(t.projectId)) return
      t.history.forEach((h) => items.push({ ...h, task: t }))
    })
    return items
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8)
  }, [data.tasks, myProjects])

  // сводка по задачам команды для руководителя
  const ledProjects = data.projects.filter((p) => isProjectLead(me, p))
  const teamSummary = useMemo(() => {
    if (!ledProjects.length) return null
    const ids = new Set(ledProjects.map((p) => p.id))
    const tasks = data.tasks.filter((t) => ids.has(t.projectId))
    const byStatus = {}
    tasks.forEach((t) => {
      byStatus[t.status] = (byStatus[t.status] || 0) + 1
    })
    return {
      total: tasks.length,
      open: tasks.filter((t) => t.status !== 'done').length,
      overdue: tasks.filter(isOverdue).length,
      byStatus,
      members: new Set(ledProjects.flatMap((p) => p.memberIds)).size,
    }
  }, [data.tasks, ledProjects])

  const projectById = (id) => data.projects.find((p) => p.id === id)
  const taskUser = (id) => data.users.find((u) => u.id === id)

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 5) return 'Доброй ночи'
    if (h < 12) return 'Доброе утро'
    if (h < 18) return 'Добрый день'
    return 'Добрый вечер'
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{greeting()}, {me.firstName}!</h1>
          <div className="page-sub">
            Сегодня {fmtDate(today())} · неделя до {fmtDate(weekEnd())}
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('my-tasks')}>
          <Icon name="tasks" size={16} /> Мои задачи
        </button>
      </div>

      <div className="stats-grid">
        <div className="card stat-card accent">
          <span className="stat-ico"><Icon name="bolt" size={20} /></span>
          <span className="stat-value">{active.length}</span>
          <span className="stat-label">Активных задач</span>
        </div>
        <div className={`card stat-card ${overdue.length ? 'danger' : ''}`}>
          <span className="stat-ico"><Icon name="alert" size={20} /></span>
          <span className="stat-value">{overdue.length}</span>
          <span className="stat-label">Просрочено</span>
        </div>
        <div className="card stat-card warning">
          <span className="stat-ico"><Icon name="calendar" size={20} /></span>
          <span className="stat-value">{week.length}</span>
          <span className="stat-label">Завершить на этой неделе</span>
        </div>
        <div className="card stat-card success">
          <span className="stat-ico"><Icon name="folder" size={20} /></span>
          <span className="stat-value">{myProjects.filter((p) => p.status === 'active').length}</span>
          <span className="stat-label">Активных проектов</span>
        </div>
      </div>

      {teamSummary && (
        <div className="card card-pad" style={{ marginBottom: 18 }}>
          <div className="section-title">
            <h2>Сводка по задачам команды</h2>
            <span className="small muted">{teamSummary.members} участников · {ledProjects.length} проект(ов)</span>
          </div>
          <div className="stats-grid" style={{ marginBottom: 0 }}>
            <div className="stat-card" style={{ padding: '10px 0', boxShadow: 'none', border: 'none', background: 'transparent' }}>
              <span className="stat-value" style={{ fontSize: 22 }}>{teamSummary.total}</span>
              <span className="stat-label">Всего задач в ваших проектах</span>
            </div>
            <div className="stat-card" style={{ padding: '10px 0', boxShadow: 'none', border: 'none', background: 'transparent' }}>
              <span className="stat-value" style={{ fontSize: 22, color: 'var(--accent)' }}>{teamSummary.open}</span>
              <span className="stat-label">Открытых</span>
            </div>
            <div className="stat-card" style={{ padding: '10px 0', boxShadow: 'none', border: 'none', background: 'transparent' }}>
              <span className="stat-value" style={{ fontSize: 22, color: 'var(--danger)' }}>{teamSummary.overdue}</span>
              <span className="stat-label">Просроченных</span>
            </div>
            <div className="stat-card" style={{ padding: '10px 0', boxShadow: 'none', border: 'none', background: 'transparent' }}>
              <span className="stat-value" style={{ fontSize: 22, color: 'var(--success)' }}>
                {teamSummary.byStatus.done || 0}
              </span>
              <span className="stat-label">Выполнено</span>
            </div>
          </div>
          <div className="row wrap mt-8" style={{ gap: 8 }}>
            {Object.entries(teamSummary.byStatus).map(([st, n]) => (
              <span key={st} className="pill"><span className="bold">{n}</span> · {statusLabel(st)}</span>
            ))}
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="card card-pad">
          <div className="section-title">
            <h2>Ближайшие дедлайны</h2>
            <button className="link-btn" onClick={() => navigate('my-tasks')}>Все задачи →</button>
          </div>
          {upcoming.length === 0 ? (
            <Empty icon="calendar" title="Дедлайнов нет" text="У вас нет открытых задач со сроками." />
          ) : (
            upcoming.map((t) => {
              const p = projectById(t.projectId)
              const late = isOverdue(t)
              return (
                <div key={t.id} className="list-item" style={{ cursor: 'pointer' }} onClick={() => navigate(`task/${t.id}`)}>
                  <div className="list-item-main">
                    <div className="list-item-title">{t.title}</div>
                    <div className="list-item-sub">
                      <span className="task-key">{t.key}</span>
                      <span>{p?.name}</span>
                    </div>
                  </div>
                  <PriorityPill id={t.priority} />
                  <span className={`task-deadline ${late ? 'late' : ''}`}>{fmtDate(t.deadline)}</span>
                  <OverdueMark task={t} />
                </div>
              )
            })
          )}
        </div>

        <div className="card card-pad">
          <div className="section-title">
            <h2>Последние обновления</h2>
          </div>
          {recent.length === 0 ? (
            <Empty icon="refresh" title="Пока нет обновлений" />
          ) : (
            recent.map((h, i) => (
              <div
                key={i}
                className="timeline-item"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`task/${h.task.id}`)}
              >
                <span className="timeline-dot" />
                <div className="list-item-main">
                  <div>
                    <b>{fullName(taskUser(h.actorId))}</b> {h.text}
                  </div>
                  <div className="list-item-sub">
                    <span className="task-key">{h.task.key}</span>
                    <span>{h.task.title}</span>
                    <span>· {timeAgo(h.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mt-16">
        <div className="section-title">
          <h2>Мои проекты</h2>
          <button className="link-btn" onClick={() => navigate('projects')}>Все проекты →</button>
        </div>
        {myProjects.length === 0 ? (
          <div className="card">
            <Empty icon="folder" title="Проектов пока нет" text="Администратор добавит вас в проект, и он появится здесь." />
          </div>
        ) : (
          <div className="projects-grid">
            {myProjects.map((p) => {
              const tasks = data.tasks.filter((t) => t.projectId === p.id)
              const open = tasks.filter((t) => t.status !== 'done').length
              const done = tasks.length - open
              const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0
              const lead = taskUser(p.leadId)
              return (
                <div key={p.id} className="card project-card" onClick={() => navigate(`project/${p.id}`)}>
                  <div className="row-between">
                    <span className="task-key">{p.key}</span>
                    <ProjectStatusPill id={p.status} />
                  </div>
                  <h3>{p.name}</h3>
                  <div className="project-meta">
                    <span className="row"><Icon name="user" size={14} /> {fullName(lead)}</span>
                    <span className="row"><Icon name="tasks" size={14} /> {open} открытых</span>
                    <span className="row"><Icon name="calendar" size={14} /> до {fmtDate(p.dueDate)}</span>
                  </div>
                  <div>
                    <div className="row-between tiny muted" style={{ marginBottom: 5 }}>
                      <span>Прогресс</span><span>{pct}%</span>
                    </div>
                    <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
