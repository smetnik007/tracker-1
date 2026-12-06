import React, { useState } from 'react'
import {
  canCreateTask,
  canEditProject,
  canEditTask,
  canMoveTask,
  canSeeProject,
  isProjectLead,
  useStore,
} from '../store.jsx'
import Kanban from '../components/Kanban.jsx'
import TaskForm from '../components/TaskForm.jsx'
import ProjectForm from '../components/ProjectForm.jsx'
import {
  Avatar,
  Btn,
  Empty,
  Icon,
  IconButton,
  OverdueMark,
  PriorityPill,
  ProjectStatusPill,
  Tabs,
} from '../ui.jsx'
import { fmtDate, fullName, isOverdue, statusLabel } from '../utils.js'

export default function ProjectPage({ projectId }) {
  const { data, me, navigate, actions, showToast } = useStore()
  const [tab, setTab] = useState('board')
  const [taskForm, setTaskForm] = useState({ open: false, task: null })
  const [projectForm, setProjectForm] = useState(false)
  const [q, setQ] = useState('')

  const project = data.projects.find((p) => p.id === projectId)

  if (!project) {
    return (
      <div className="card">
        <Empty icon="folder" title="Проект не найден" text="Возможно, он был удалён или у вас нет доступа." />
      </div>
    )
  }
  if (!canSeeProject(me, project)) {
    return (
      <div className="card">
        <Empty icon="shield" title="Нет доступа к проекту" text="Вы не добавлены в этот проект." />
      </div>
    )
  }

  const tasks = data.tasks.filter((t) => t.projectId === project.id)
  const lead = data.users.find((u) => u.id === project.leadId)
  const members = project.memberIds
    .map((id) => data.users.find((u) => u.id === id))
    .filter(Boolean)

  const openTasks = tasks.filter((t) => t.status !== 'done')
  const overdue = tasks.filter(isOverdue)
  const done = tasks.length - openTasks.length
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0

  const canCreate = canCreateTask(me, project)
  const lead_ = isProjectLead(me, project)

  const filteredTasks = (() => {
    if (!q.trim()) return tasks
    const s = q.trim().toLowerCase()
    return tasks.filter((t) => t.title.toLowerCase().includes(s) || t.key.toLowerCase().includes(s))
  })()

  const sortedTasks = [...filteredTasks].sort((a, b) =>
    (a.deadline || '9999').localeCompare(b.deadline || '9999'),
  )

  return (
    <>
      <div className="page-head">
        <div style={{ minWidth: 0 }}>
          <button className="link-btn" onClick={() => navigate('projects')} style={{ marginBottom: 6 }}>
            ← Все проекты
          </button>
          <h1 className="wrap">
            <span className="task-key" style={{ fontSize: 15 }}>{project.key}</span>
            {project.name}
            <ProjectStatusPill id={project.status} />
            {overdue.length > 0 && <span className="overdue-mark">{overdue.length} просрочено</span>}
          </h1>
          <div className="page-sub">
            Руководитель: {fullName(lead)} · {members.length} участников ·{' '}
            {fmtDate(project.startDate)} — {fmtDate(project.dueDate)} · открытых: {openTasks.length}
          </div>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          {canCreate && (
            <Btn icon="plus" className="btn-cta" onClick={() => setTaskForm({ open: true, task: null })}>Создать задачу</Btn>
          )}
          {canEditProject(me, project) && (
            <Btn variant="secondary" icon="edit" onClick={() => setProjectForm(true)}>Редактировать</Btn>
          )}
        </div>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'board', label: 'Доска', count: openTasks.length },
          { id: 'list', label: 'Список задач', count: tasks.length },
          { id: 'members', label: 'Участники', count: members.length },
          { id: 'info', label: 'Информация о проекте' },
        ]}
      />

      {tab === 'board' && (
        tasks.length === 0 ? (
          <div className="card">
            <Empty
              icon="grid"
              title="На доске пока нет задач"
              text={canCreate ? 'Создайте первую задачу, чтобы начать работу.' : 'Руководитель ещё не добавил задачи.'}
              action={canCreate ? <Btn icon="plus" className="btn-cta" onClick={() => setTaskForm({ open: true, task: null })}>Создать задачу</Btn> : null}
            />
          </div>
        ) : (
          <Kanban
            tasks={tasks}
            users={data.users}
            canMove={(t) => canMoveTask(me, project, t)}
            onMove={(id, st) => actions.moveTask(id, st)}
            onOpen={(t) => navigate(`task/${t.id}`)}
            emptyText="Перетащите карточку сюда"
          />
        )
      )}

      {tab === 'list' && (
        <>
          <div className="toolbar">
            <div className="search-field">
              <span className="search-icon"><Icon name="search" size={16} /></span>
              <input className="input" placeholder="Поиск задач…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <span className="small muted">
              {filteredTasks.length} из {tasks.length} · просрочено: {overdue.length}
            </span>
          </div>

          {sortedTasks.length === 0 ? (
            <div className="card"><Empty icon="tasks" title="Задачи не найдены" /></div>
          ) : (
            <div className="card" style={{ overflow: 'hidden' }}>
              <table className="task-table">
                <thead>
                  <tr>
                    <th>Задача</th>
                    <th>Статус</th>
                    <th>Приоритет</th>
                    <th>Исполнитель</th>
                    <th>Срок</th>
                    <th>Обновлено</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTasks.map((t) => {
                    const a = data.users.find((u) => u.id === t.assigneeId)
                    const late = isOverdue(t)
                    return (
                      <tr key={t.id} onClick={() => navigate(`task/${t.id}`)}>
                        <td>
                          <div className="cell-title">{t.title}</div>
                          <div className="task-key">{t.key}</div>
                        </td>
                        <td><span className={`pill pill-status st-${t.status}`}>{statusLabel(t.status)}</span></td>
                        <td><PriorityPill id={t.priority} /></td>
                        <td>
                          {a ? (
                            <span className="row" style={{ gap: 7 }}>
                              <Avatar user={a} size={24} />
                              <span className="small">{a.firstName} {a.lastName}</span>
                            </span>
                          ) : <span className="small faint">—</span>}
                        </td>
                        <td className={`task-deadline ${late ? 'late' : ''}`}>
                          {fmtDate(t.deadline)} {late && <OverdueMark task={t} />}
                        </td>
                        <td className="small faint">{fmtDate((t.updatedAt || t.createdAt).slice(0, 10))}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              <div className="task-cards" style={{ padding: 12 }}>
                {sortedTasks.map((t) => {
                  const a = data.users.find((u) => u.id === t.assigneeId)
                  const late = isOverdue(t)
                  return (
                    <div key={t.id} className={`task-card-row ${late ? 'late' : ''}`} onClick={() => navigate(`task/${t.id}`)}>
                      <div className="row-between">
                        <span className="task-key">{t.key}</span>
                        <PriorityPill id={t.priority} />
                      </div>
                      <b>{t.title}</b>
                      <div className="row wrap" style={{ gap: 8 }}>
                        <span className={`pill pill-status st-${t.status}`}>{statusLabel(t.status)}</span>
                        <span className={`task-deadline ${late ? 'late' : ''}`}>{fmtDate(t.deadline)}</span>
                        {late && <OverdueMark task={t} />}
                      </div>
                      <div className="tiny faint">Исполнитель: {a ? `${a.firstName} ${a.lastName}` : 'не назначен'}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'members' && (
        <MembersTab
          project={project}
          members={members}
          canManage={lead_ || me.role === 'admin'}
          onAdd={(userId) => { actions.addProjectMember(project.id, userId); showToast('Участник добавлен') }}
          onRemove={(userId) => { actions.removeProjectMember(project.id, userId); showToast('Участник удалён') }}
          onOpenUser={(u) => navigate('team')}
        />
      )}

      {tab === 'info' && (
        <div className="grid-2-equal">
          <div className="card card-pad">
            <div className="section-title"><h2>О проекте</h2></div>
            <p className="task-desc">{project.description || 'Описание не заполнено.'}</p>
            <dl className="kv mt-16">
              <dt>Код проекта</dt><dd><span className="task-key">{project.key}</span></dd>
              <dt>Статус</dt><dd><ProjectStatusPill id={project.status} /></dd>
              <dt>Руководитель</dt><dd>{fullName(lead)}</dd>
              <dt>Начало</dt><dd>{fmtDate(project.startDate)}</dd>
              <dt>Завершение</dt><dd>{fmtDate(project.dueDate)}</dd>
              <dt>Создан</dt><dd>{fmtDate((project.createdAt || '').slice(0, 10))}</dd>
              <dt>Задачи сотрудниками</dt>
              <dd>{project.allowEmployeeCreate ? 'разрешено' : 'только руководитель'}</dd>
            </dl>
          </div>

          <div className="card card-pad">
            <div className="section-title"><h2>Прогресс</h2></div>
            <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="stat-card accent" style={{ boxShadow: 'none' }}>
                <span className="stat-value">{openTasks.length}</span>
                <span className="stat-label">Открытых задач</span>
              </div>
              <div className="stat-card success" style={{ boxShadow: 'none' }}>
                <span className="stat-value">{done}</span>
                <span className="stat-label">Выполнено</span>
              </div>
              <div className={`stat-card ${overdue.length ? 'danger' : ''}`} style={{ boxShadow: 'none' }}>
                <span className="stat-value">{overdue.length}</span>
                <span className="stat-label">Просрочено</span>
              </div>
              <div className="stat-card warning" style={{ boxShadow: 'none' }}>
                <span className="stat-value">{pct}%</span>
                <span className="stat-label">Готовность</span>
              </div>
            </div>
            <div className="progress-track mt-8">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            {canEditProject(me, project) && (
              <div className="mt-16">
                <Btn variant="secondary" icon="edit" onClick={() => setProjectForm(true)}>
                  Редактировать проект
                </Btn>
              </div>
            )}
          </div>
        </div>
      )}

      <TaskForm
        open={taskForm.open}
        task={taskForm.task}
        defaultProjectId={project.id}
        onClose={() => setTaskForm({ open: false, task: null })}
      />
      <ProjectForm open={projectForm} project={project} onClose={() => setProjectForm(false)} />
    </>
  )
}

function MembersTab({ project, members, canManage, onAdd, onRemove, onOpenUser }) {
  const { data } = useStore()
  const [selected, setSelected] = useState('')

  const candidates = data.users.filter((u) => !project.memberIds.includes(u.id))

  return (
    <div className="card card-pad">
      <div className="section-title">
        <h2>Участники проекта</h2>
        {canManage && (
          <div className="row" style={{ gap: 8 }}>
            <select className="input select" style={{ width: 230 }} value={selected} onChange={(e) => setSelected(e.target.value)}>
              <option value="">Добавить участника…</option>
              {candidates.map((u) => (
                <option key={u.id} value={u.id}>{u.firstName} {u.lastName} — {u.position}</option>
              ))}
            </select>
            <Btn
              variant="secondary"
              icon="plus"
              disabled={!selected}
              onClick={() => { onAdd(selected); setSelected('') }}
            >
              Добавить
            </Btn>
          </div>
        )}
      </div>

      {members.map((u) => {
        const isLead = u.id === project.leadId
        const stats = data.tasks.filter((t) => t.assigneeId === u.id)
        const active = stats.filter((t) => t.status !== 'done').length
        return (
          <div key={u.id} className="list-item">
            <Avatar user={u} size={38} />
            <div className="list-item-main">
              <div className="list-item-title">
                {fullName(u)} {isLead && <span className="pill" style={{ marginLeft: 6 }}>Руководитель</span>}
              </div>
              <div className="list-item-sub">
                <span>{u.position}</span>
                <span>{u.email}</span>
                <span>{active} активных задач</span>
              </div>
            </div>
            <Btn variant="ghost" className="btn-sm" onClick={() => onOpenUser(u)}>Задачи</Btn>
            {canManage && !isLead && (
              <IconButton name="trash" title="Удалить из проекта" onClick={() => onRemove(u.id)} />
            )}
          </div>
        )
      })}
    </div>
  )
}
