import React, { useEffect, useState } from 'react'
import { useStore } from '../store.jsx'
import { Btn, Field, Icon, Input, Modal, Select, Textarea } from '../ui.jsx'
import { PROJECT_STATUSES, addDays, today } from '../utils.js'

/** Форма создания/редактирования проекта (доступна администратору). */
export default function ProjectForm({ open, onClose, project = null, onSaved }) {
  const { data, actions, showToast } = useStore()

  const blank = {
    name: '',
    description: '',
    leadId: data.users.find((u) => u.role === 'manager')?.id || data.users[0]?.id || '',
    memberIds: [],
    startDate: today(),
    dueDate: addDays(30),
    status: 'planned',
    allowEmployeeCreate: false,
  }

  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (project) {
      setForm({
        name: project.name,
        description: project.description || '',
        leadId: project.leadId || '',
        memberIds: [...project.memberIds],
        startDate: project.startDate || today(),
        dueDate: project.dueDate || '',
        status: project.status,
        allowEmployeeCreate: Boolean(project.allowEmployeeCreate),
      })
    } else {
      setForm({ ...blank, memberIds: [] })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, project?.id])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const toggleMember = (id) =>
    set({
      memberIds: form.memberIds.includes(id)
        ? form.memberIds.filter((x) => x !== id)
        : [...form.memberIds, id],
    })

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Укажите название проекта')
    if (!form.leadId) return setError('Назначьте руководителя проекта')
    if (!form.dueDate) return setError('Укажите плановую дату завершения')

    const res = actions.saveProject(
      { ...form, name: form.name.trim() },
      project?.id || null,
    )
    if (!res.ok) return setError('Не удалось сохранить проект')
    showToast(project ? 'Проект обновлён' : 'Проект создан')
    onSaved?.(res.id)
    onClose()
  }

  const leads = data.users.filter((u) => u.role === 'admin' || u.role === 'manager')

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={project ? 'Редактирование проекта' : 'Создание проекта'}
      footer={
        <>
          <Btn variant="secondary" type="button" onClick={onClose}>Отмена</Btn>
          <Btn variant="primary" type="submit" form="project-form">
            <Icon name="check" size={16} /> {project ? 'Сохранить' : 'Создать'}
          </Btn>
        </>
      }
    >
      <form id="project-form" onSubmit={submit} className="form-grid">
        {error && <div className="span-2 error-box"><Icon name="alert" size={16} /> {error}</div>}

        <Field label="Название проекта" required>
          <Input value={form.name} autoFocus placeholder="Например: Редизайн личного кабинета" onChange={(e) => set({ name: e.target.value })} />
        </Field>

        <Field label="Руководитель проекта" required>
          <Select value={form.leadId} onChange={(e) => set({ leadId: e.target.value })}>
            {leads.map((u) => (
              <option key={u.id} value={u.id}>{u.firstName} {u.lastName} — {u.position}</option>
            ))}
          </Select>
        </Field>

        <div className="span-2">
          <Field label="Описание">
            <Textarea value={form.description} placeholder="Цели, состав работ, особенности проекта…" onChange={(e) => set({ description: e.target.value })} />
          </Field>
        </div>

        <Field label="Дата начала">
          <Input type="date" value={form.startDate} onChange={(e) => set({ startDate: e.target.value })} />
        </Field>

        <Field label="Плановая дата завершения" required>
          <Input type="date" value={form.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
        </Field>

        <Field label="Статус проекта">
          <Select value={form.status} onChange={(e) => set({ status: e.target.value })}>
            {PROJECT_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </Select>
        </Field>

        <Field label="Создание задач сотрудниками">
          <Select value={form.allowEmployeeCreate ? '1' : '0'} onChange={(e) => set({ allowEmployeeCreate: e.target.value === '1' })}>
            <option value="0">Только руководитель и админ</option>
            <option value="1">Разрешено участникам</option>
          </Select>
        </Field>

        <div className="span-2">
          <Field label="Участники" hint="Отметьте сотрудников, которые будут добавлены в проект">
            <div className="row wrap" style={{ gap: 8 }}>
              {data.users.map((u) => {
                const active = form.memberIds.includes(u.id)
                return (
                  <button
                    key={u.id}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleMember(u.id)}
                  >
                    {active && <Icon name="check" size={13} />}
                    {u.firstName} {u.lastName}
                  </button>
                )
              })}
            </div>
          </Field>
        </div>
      </form>
    </Modal>
  )
}
