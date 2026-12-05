import React, { useRef, useState } from 'react'
import {
  canComment,
  canEditTask,
  canMoveTask,
  canSeeProject,
  useStore,
} from '../store.jsx'
import {
  Avatar,
  Btn,
  Empty,
  Field,
  Icon,
  IconButton,
  Input,
  PriorityPill,
  Select,
  TagChip,
  Textarea,
} from '../ui.jsx'
import {
  PRIORITIES,
  STATUSES,
  bytesSize,
  fmtDate,
  fmtDateTime,
  fullName,
  isOverdue,
  statusLabel,
} from '../utils.js'

export default function TaskPage({ taskId }) {
  const { data, me, navigate, actions, showToast } = useStore()
  const task = data.tasks.find((t) => t.id === taskId)
  const [editing, setEditing] = useState(false)
  const [comment, setComment] = useState('')
  const [editingComment, setEditingComment] = useState(null)
  const [commentText, setCommentText] = useState('')
  const [linkOpen, setLinkOpen] = useState(false)
  const [link, setLink] = useState({ name: '', url: '' })
  const fileRef = useRef(null)

  if (!task) {
    return (
      <div className="card">
        <Empty icon="tasks" title="Задача не найдена" text="Возможно, она была удалена." />
      </div>
    )
  }

  const project = data.projects.find((p) => p.id === task.projectId)
  if (!project || !canSeeProject(me, project)) {
    return (
      <div className="card">
        <Empty icon="shield" title="Нет доступа к задаче" text="Вы не добавлены в проект этой задачи." />
      </div>
    )
  }

  const assignee = data.users.find((u) => u.id === task.assigneeId)
  const reporter = data.users.find((u) => u.id === task.reporterId)
  const late = isOverdue(task)

  const editable = canEditTask(me, project, task)
  const movable = canMoveTask(me, project, task)
  const commentable = canComment(me, project)
  const canDelete = me.role === 'admin' || task.reporterId === me.id

  const addComment = (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    actions.addComment(task.id, comment)
    setComment('')
    showToast('Комментарий добавлен')
  }

  const onFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 300 * 1024) {
      showToast('Файл больше 300 КБ — добавьте его ссылкой')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      actions.addAttachment(task.id, { name: file.name, url: reader.result, kind: 'file', size: file.size })
      showToast('Файл прикреплён')
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const addLink = (e) => {
    e.preventDefault()
    if (!link.url.trim()) return
    actions.addAttachment(task.id, {
      name: link.name.trim() || link.url.trim(),
      url: link.url.trim(),
      kind: 'link',
    })
    setLink({ name: '', url: '' })
    setLinkOpen(false)
    showToast('Ссылка прикреплена')
  }

  const removeComment = (cid) => {
    actions.deleteComment(task.id, cid)
    showToast('Комментарий удалён')
  }

  return (
    <>
      <div className="page-head">
        <div style={{ minWidth: 0 }}>
          <button className="link-btn" onClick={() => navigate(`project/${project.id}`)} style={{ marginBottom: 6 }}>
            ← {project.name}
          </button>
          <h1 className="wrap">
            <span className="task-key" style={{ fontSize: 15 }}>{task.key}</span>
            {task.title}
            {late && <span className="overdue-mark">просрочено</span>}
          </h1>
          <div className="page-sub">
            Создана {fmtDateTime(task.createdAt)} · последнее изменение {fmtDateTime(task.updatedAt || task.createdAt)}
          </div>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          {editable && !editing && (
            <Btn variant="secondary" icon="edit" onClick={() => setEditing(true)}>Редактировать</Btn>
          )}
          {canDelete && (
            <Btn
              variant="danger"
              icon="trash"
              onClick={() => {
                if (window.confirm(`Удалить задачу ${task.key}? Это действие нельзя отменить.`)) {
                  actions.deleteTask(task.id)
                  showToast('Задача удалена')
                  navigate(`project/${project.id}`)
                }
              }}
            >
              Удалить
            </Btn>
          )}
        </div>
      </div>

      <div className="task-layout">
        {/* Основная колонка */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
          <section className="card card-pad">
            <div className="section-title">
              <h2>Описание</h2>
              <div className="row" style={{ gap: 8 }}>
                <PriorityPill id={task.priority} />
                <span className={`pill pill-status st-${task.status}`}>{statusLabel(task.status)}</span>
              </div>
            </div>
            <p className="task-desc">
              {task.description || <span className="faint">Описание не заполнено.</span>}
            </p>
            {task.tags?.length > 0 && (
              <div className="row wrap mt-16" style={{ gap: 6 }}>
                {task.tags.map((t) => <TagChip key={t}>#{t}</TagChip>)}
              </div>
            )}
          </section>

          {/* Вложения */}
          <section className="card card-pad">
            <div className="section-title">
              <h2>Вложения <span className="faint">({task.attachments?.length || 0})</span></h2>
              {commentable && (
                <div className="row" style={{ gap: 8 }}>
                  <Btn variant="secondary" className="btn-sm" icon="link" onClick={() => setLinkOpen((v) => !v)}>
                    Ссылка
                  </Btn>
                  <Btn variant="secondary" className="btn-sm" icon="clip" onClick={() => fileRef.current?.click()}>
                    Файл
                  </Btn>
                  <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={onFile} />
                </div>
              )}
            </div>

            {linkOpen && (
              <form className="row wrap mt-8" style={{ gap: 10 }} onSubmit={addLink}>
                <Input placeholder="Название (необязательно)" style={{ flex: 1, minWidth: 180 }} value={link.name} onChange={(e) => setLink({ ...link, name: e.target.value })} />
                <Input placeholder="https://…" style={{ flex: 2, minWidth: 220 }} value={link.url} onChange={(e) => setLink({ ...link, url: e.target.value })} />
                <Btn variant="primary" className="btn-sm" type="submit">Прикрепить</Btn>
              </form>
            )}

            <div className="mt-8" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {(task.attachments || []).length === 0 && (
                <span className="small faint">Вложений нет</span>
              )}
              {(task.attachments || []).map((a) => (
                <div key={a.id} className="attachment">
                  <Icon name={a.kind === 'file' ? 'clip' : 'link'} size={16} />
                  <a
                    className="name"
                    href={a.url}
                    target={a.kind === 'file' ? '_blank' : '_blank'}
                    rel="noreferrer"
                    download={a.kind === 'file' ? a.name : undefined}
                  >
                    {a.name}
                  </a>
                  <span className="tiny faint">{a.kind === 'file' && a.size ? bytesSize(a.size) : 'ссылка'}</span>
                  {commentable && (
                    <IconButton name="x" title="Удалить вложение" onClick={() => actions.removeAttachment(task.id, a.id)} />
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Комментарии */}
          <section className="card card-pad">
            <div className="section-title">
              <h2>Комментарии <span className="faint">({task.comments.length})</span></h2>
            </div>

            {commentable && (
              <form className="row" style={{ gap: 10, alignItems: 'flex-start' }} onSubmit={addComment}>
                <Avatar user={me} size={34} />
                <Textarea
                  rows={2}
                  value={comment}
                  placeholder="Напишите комментарий…"
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) addComment(e)
                  }}
                />
                <Btn variant="primary" type="submit" disabled={!comment.trim()} icon="send">Отправить</Btn>
              </form>
            )}

            <div className="mt-8">
              {task.comments.length === 0 && <span className="small faint">Комментариев пока нет — напишите первый.</span>}
              {[...task.comments].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).map((c) => {
                const author = data.users.find((u) => u.id === c.authorId)
                const mine = c.authorId === me.id
                const canRemove = mine || me.role === 'admin'
                const isEditing = editingComment === c.id
                return (
                  <div key={c.id} className="comment">
                    <Avatar user={author} size={34} />
                    <div className="comment-body">
                      <div className="comment-head">
                        <span className="comment-author">{fullName(author) || 'Удалённый пользователь'}</span>
                        <span className="tiny faint">{fmtDateTime(c.createdAt)}</span>
                        {c.editedAt && <span className="tiny faint">· изменено</span>}
                        {(mine || me.role === 'admin') && (
                          <span className="comment-actions">
                            {mine && (
                              <button
                                className="link-btn"
                                onClick={() => {
                                  setEditingComment(isEditing ? null : c.id)
                                  setCommentText(c.text)
                                }}
                              >
                                {isEditing ? 'Отмена' : 'Изменить'}
                              </button>
                            )}
                            {canRemove && (
                              <button className="link-btn danger" onClick={() => removeComment(c.id)}>Удалить</button>
                            )}
                          </span>
                        )}
                      </div>
                      {isEditing ? (
                        <div className="mt-8 row" style={{ gap: 8, alignItems: 'flex-start' }}>
                          <Textarea rows={2} value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                          <Btn
                            variant="primary"
                            className="btn-sm"
                            onClick={() => {
                              actions.editComment(task.id, c.id, commentText)
                              setEditingComment(null)
                              showToast('Комментарий обновлён')
                            }}
                          >
                            Сохранить
                          </Btn>
                        </div>
                      ) : (
                        <div className="comment-text">{c.text}</div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* История изменений */}
          <section className="card card-pad">
            <div className="section-title"><h2>История изменений</h2></div>
            {[...task.history].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((h) => {
              const actor = data.users.find((u) => u.id === h.actorId)
              return (
                <div key={h.id} className="history-item">
                  <Avatar user={actor} size={26} />
                  <div className="list-item-main">
                    <div><b>{fullName(actor) || 'Система'}</b> {h.text}</div>
                    <div className="tiny faint">{fmtDateTime(h.createdAt)}</div>
                  </div>
                </div>
              )
            })}
          </section>
        </div>

        {/* Боковая панель */}
        <aside className="task-side">
          <section className="card card-pad">
            <div className="section-title">
              <h2>{editing ? 'Редактирование' : 'Параметры'}</h2>
              {editing && (
                <button className="link-btn" onClick={() => setEditing(false)}>Отмена</button>
              )}
            </div>
            {editing ? (
              <TaskEditForm task={task} project={project} onCancel={() => setEditing(false)} onSaved={() => setEditing(false)} />
            ) : (
              <dl className="kv">
                <dt>Проект</dt>
                <dd>
                  <button className="link-btn" onClick={() => navigate(`project/${project.id}`)}>
                    {project.name}
                  </button>
                </dd>

                <dt>Статус</dt>
                <dd>
                  {movable ? (
                    <Select
                      value={task.status}
                      onChange={(e) => { actions.moveTask(task.id, e.target.value); showToast(`Статус: ${statusLabel(e.target.value)}`) }}
                      style={{ width: '100%' }}
                    >
                      {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </Select>
                  ) : (
                    <span className={`pill pill-status st-${task.status}`}>{statusLabel(task.status)}</span>
                  )}
                </dd>

                <dt>Приоритет</dt><dd><PriorityPill id={task.priority} /></dd>

                <dt>Исполнитель</dt>
                <dd>
                  {assignee ? (
                    <>
                      <Avatar user={assignee} size={26} />
                      <span>{fullName(assignee)}</span>
                    </>
                  ) : <span className="faint">не назначен</span>}
                </dd>

                <dt>Постановщик</dt>
                <dd>
                  {reporter ? (
                    <>
                      <Avatar user={reporter} size={26} />
                      <span>{fullName(reporter)}</span>
                    </>
                  ) : <span className="faint">—</span>}
                </dd>

                <dt>Создана</dt><dd>{fmtDate(task.createdAt)}</dd>

                <dt>Дедлайн</dt>
                <dd>
                  <span className={`task-deadline ${late ? 'late' : ''}`}>{fmtDate(task.deadline)}</span>
                  {late && <span className="overdue-mark">просрочено</span>}
                </dd>

                <dt>Комментарии</dt><dd>{task.comments.length}</dd>
                <dt>Вложения</dt><dd>{task.attachments?.length || 0}</dd>
              </dl>
            )}
          </section>
        </aside>
      </div>
    </>
  )
}

function TaskEditForm({ task, project, onCancel, onSaved }) {
  const { data, me, actions, showToast } = useStore()
  const members = data.users.filter(
    (u) => project.memberIds.includes(u.id) || u.id === project.leadId || u.id === task.assigneeId,
  )

  const [form, setForm] = useState({
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    assigneeId: task.assigneeId || '',
    reporterId: task.reporterId || me.id,
    deadline: task.deadline || '',
    tags: [...(task.tags || [])],
  })
  const [tagInput, setTagInput] = useState('')
  const [error, setError] = useState('')
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return setError('Укажите название')
    if (!form.assigneeId) return setError('Назначьте исполнителя')
    actions.saveTask(
      { ...form, title: form.title.trim(), projectId: task.projectId },
      task.id,
    )
    showToast('Задача обновлена')
    onSaved()
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      {error && <div className="error-box"><Icon name="alert" size={15} /> {error}</div>}

      <Field label="Название" required>
        <Input value={form.title} onChange={(e) => set({ title: e.target.value })} />
      </Field>

      <Field label="Описание">
        <Textarea value={form.description} onChange={(e) => set({ description: e.target.value })} />
      </Field>

      <Field label="Статус" required>
        <Select value={form.status} onChange={(e) => set({ status: e.target.value })}>
          {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </Select>
      </Field>

      <Field label="Приоритет" required>
        <Select value={form.priority} onChange={(e) => set({ priority: e.target.value })}>
          {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </Select>
      </Field>

      <Field label="Исполнитель" required>
        <Select value={form.assigneeId} onChange={(e) => set({ assigneeId: e.target.value })}>
          <option value="">— выберите —</option>
          {members.map((u) => (
            <option key={u.id} value={u.id}>{fullName(u)} — {u.position}</option>
          ))}
        </Select>
      </Field>

      <Field label="Постановщик">
        <Select value={form.reporterId} onChange={(e) => set({ reporterId: e.target.value })}>
          {members.map((u) => <option key={u.id} value={u.id}>{fullName(u)}</option>)}
        </Select>
      </Field>

      <Field label="Дедлайн">
        <Input type="date" value={form.deadline} onChange={(e) => set({ deadline: e.target.value })} />
      </Field>

      <Field label="Теги">
        <div className="row wrap" style={{ gap: 6 }}>
          {form.tags.map((t) => (
            <TagChip key={t} onRemove={() => set({ tags: form.tags.filter((x) => x !== t) })}>#{t}</TagChip>
          ))}
          <Input
            style={{ maxWidth: 150 }}
            placeholder="+ тег"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault()
                const v = tagInput.trim().replace(/^#/, '')
                if (v && !form.tags.includes(v)) set({ tags: [...form.tags, v] })
                setTagInput('')
              }
            }}
          />
        </div>
      </Field>

      <div className="row" style={{ gap: 8 }}>
        <Btn variant="primary" type="submit"><Icon name="check" size={15} /> Сохранить</Btn>
        <Btn variant="ghost" type="button" onClick={onCancel}>Отмена</Btn>
      </div>
    </form>
  )
}
