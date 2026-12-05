import React, { useEffect, useState } from 'react'
import { useStore } from '../store.jsx'
import { Btn, Field, Icon, Input, Modal, Select, TagChip, Textarea } from '../ui.jsx'
import { STATUSES, PRIORITIES, addDays, today } from '../utils.js'

/**
 * Модальная форма задачи. Если task — редактирование, иначе создание.
 * defaultProjectId — предвыбранный проект.
 */
export default function TaskForm({ open, onClose, task = null, defaultProjectId = null, onSaved }) {
  const { data, me, actions, showToast } = useStore()

  const visibleProjects = data.projects.filter(
    (p) => p.id === (task?.projectId || defaultProjectId) || p.leadId === me.id || p.memberIds.includes(me.id) || me.role === 'admin',
  )
  const teamOf = (projectId) => {
    const p = data.projects.find((x) => x.id === projectId)
    if (!p) return []
    return data.users.filter((u) => p.memberIds.includes(u.id) || u.id === p.leadId)
  }

  const blank = {
    title: '',
    description: '',
    projectId: defaultProjectId || visibleProjects[0]?.id || '',
    status: 'backlog',
    assigneeId: '',
    reporterId: me.id,
    priority: 'medium',
    deadline: addDays(7),
    tags: [],
  }

  const [form, setForm] = useState(blank)
  const [tagInput, setTagInput] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setTagInput('')
    if (task) {
      setForm({
        title: task.title,
        description: task.description || '',
        projectId: task.projectId,
        status: task.status,
        assigneeId: task.assigneeId || '',
        reporterId: task.reporterId || me.id,
        priority: task.priority,
        deadline: task.deadline || '',
        tags: [...(task.tags || [])],
      })
    } else {
      setForm({ ...blank })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task?.id])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const addTag = () => {
    const v = tagInput.trim().replace(/^#/, '')
    if (!v || form.tags.includes(v)) return setTagInput('')
    set({ tags: [...form.tags, v] })
    setTagInput('')
  }

  const submit = (e) => {
    e.preventDefault()
    if (!form.title.trim()) return setError('Укажите название задачи')
    if (!form.projectId) return setError('Выберите проект')
    if (!form.status) return setError('Укажите статус')
    if (!form.priority) return setError('Укажите приоритет')
    if (!form.assigneeId) return setError('Назначьте исполнителя')

    const res = actions.saveTask(
      {
        ...form,
        title: form.title.trim(),
        assigneeId: form.assigneeId,
        reporterId: form.reporterId || me.id,
      },
      task?.id || null,
    )
    if (res.ok) {
      showToast(task ? 'Задача обновлена' : 'Задача создана')
      onSaved?.(res.id)
      onClose()
    }
  }

  const members = teamOf(form.projectId)

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={task ? `Редактирование задачи ${task.key}` : 'Новая задача'}
      footer={
        <>
          <Btn variant="secondary" onClick={onClose} type="button">Отмена</Btn>
          <Btn variant="primary" type="submit" form="task-form">
            <Icon name="check" size={16} /> {task ? 'Сохранить' : 'Создать задачу'}
          </Btn>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} className="form-grid">
        {error && <div className="span-2 error-box"><Icon name="alert" size={16} /> {error}</div>}

        <Field label="Название задачи" required>
          <Input
            value={form.title}
            autoFocus
            placeholder="Например: Сверстать страницу каталога"
            onChange={(e) => set({ title: e.target.value })}
          />
        </Field>

        <Field label="Проект" required>
          <Select value={form.projectId} onChange={(e) => set({ projectId: e.target.value, assigneeId: '' })}>
            {visibleProjects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
        </Field>

        <div className="span-2">
          <Field label="Подробное описание">
            <Textarea
              value={form.description}
              placeholder="Что нужно сделать, критерии готовности, ссылки…"
              onChange={(e) => set({ description: e.target.value })}
            />
          </Field>
        </div>

        <Field label="Исполнитель" required>
          <Select value={form.assigneeId} onChange={(e) => set({ assigneeId: e.target.value })}>
            <option value="">— выберите —</option>
            {members.map((u) => (
              <option key={u.id} value={u.id}>
                {u.firstName} {u.lastName} — {u.position}
              </option>
            ))}
          </Select>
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

        <Field label="Дедлайн">
          <Input type="date" value={form.deadline} min={task ? undefined : today()} onChange={(e) => set({ deadline: e.target.value })} />
        </Field>

        <Field label="Постановщик">
          <Select value={form.reporterId} onChange={(e) => set({ reporterId: e.target.value })}>
            {[...members, ...(members.some((m) => m.id === me.id) ? [] : [me])].map((u) => (
              <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
            ))}
          </Select>
        </Field>

        <Field label="Дата создания" hint="Заполняется автоматически">
          <Input readOnly value={(task?.createdAt || new Date().toISOString()).slice(0, 10)} />
        </Field>

        <div className="span-2">
          <Field label="Теги" hint="Введите тег и нажмите Enter">
            <div className="row wrap" style={{ gap: 8 }}>
              {form.tags.map((t) => (
                <TagChip key={t} onRemove={() => set({ tags: form.tags.filter((x) => x !== t) })}>#{t}</TagChip>
              ))}
              <Input
                style={{ maxWidth: 220 }}
                value={tagInput}
                placeholder="тег"
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag() }
                }}
              />
            </div>
          </Field>
        </div>

        <div className="span-2 tiny faint">
          Файлы и ссылки-вложения добавляются на странице задачи после создания.
        </div>
      </form>
    </Modal>
  )
}
