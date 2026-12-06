import React, { useState } from 'react'
import { useStore } from '../store.jsx'
import { Avatar, Btn, Empty, Field, Icon, Input, Modal, Select } from '../ui.jsx'
import { ROLES, fullName, isOverdue, roleLabel } from '../utils.js'

export default function Users() {
  const { data, me, actions, showToast } = useStore()
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')

  const openCreate = () => {
    setForm({
      firstName: '', lastName: '', email: '',
      password: 'demo123', role: 'employee', position: '',
    })
    setError('')
    setCreating(true)
  }

  const openEdit = (u) => {
    setForm({
      firstName: u.firstName, lastName: u.lastName, email: u.email,
      password: '', role: u.role, position: u.position || '',
    })
    setError('')
    setEditing(u)
  }

  const list = data.users.filter((u) => {
    if (!q.trim()) return true
    const s = q.trim().toLowerCase()
    return `${u.firstName} ${u.lastName} ${u.email} ${u.position}`.toLowerCase().includes(s)
  })

  const statsFor = (u) => {
    const tasks = data.tasks.filter((t) => t.assigneeId === u.id)
    return {
      active: tasks.filter((t) => t.status !== 'done').length,
      overdue: tasks.filter(isOverdue).length,
    }
  }

  const submit = (e) => {
    e.preventDefault()
    if (!form.firstName.trim() || !form.lastName.trim()) return setError('Укажите имя и фамилию')
    if (!form.email.trim()) return setError('Укажите электронную почту')
    if (!editing && !form.password) return setError('Задайте пароль для нового пользователя')
    if (!/\S+@\S+\.\S+/.test(form.email)) return setError('Некорректный адрес почты')

    const res = actions.saveUser(form, editing?.id || null)
    if (!res.ok) return setError('Пользователь с такой почтой уже существует')
    showToast(editing ? 'Пользователь обновлён' : 'Пользователь создан')
    setCreating(false)
    setEditing(null)
  }

  const modalOpen = creating || Boolean(editing)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Пользователи</h1>
          <div className="page-sub">Управление сотрудниками, ролями и доступом · {data.users.length} чел.</div>
        </div>
        <Btn icon="plus" className="btn-cta" onClick={openCreate}>Добавить пользователя</Btn>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <span className="search-icon"><Icon name="search" size={16} /></span>
          <input className="input" placeholder="Поиск по имени, почте, должности…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {list.length === 0 ? (
        <div className="card"><Empty icon="users" title="Пользователи не найдены" /></div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="task-table">
            <thead>
              <tr>
                <th>Сотрудник</th>
                <th>Почта</th>
                <th>Роль</th>
                <th>Активных</th>
                <th>Просрочено</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((u) => {
                const s = statsFor(u)
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="row">
                        <Avatar user={u} size={32} />
                        <div>
                          <div className="cell-title">{fullName(u)} {u.id === me.id && <span className="tiny faint">(вы)</span>}</div>
                          <div className="tiny faint">{u.position || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="small">{u.email}</td>
                    <td>
                      <Select
                        value={u.role}
                        onChange={(e) => {
                          actions.saveUser({ ...u, role: e.target.value }, u.id)
                          showToast(`${fullName(u)}: роль → ${roleLabel(e.target.value)}`)
                        }}
                        style={{ width: 190 }}
                      >
                        {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                      </Select>
                    </td>
                    <td><b>{s.active}</b></td>
                    <td>{s.overdue > 0 ? <b style={{ color: 'var(--danger)' }}>{s.overdue}</b> : <span className="faint">0</span>}</td>
                    <td>
                      <div className="row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                        <button className="icon-btn" title="Редактировать" onClick={() => openEdit(u)}>
                          <Icon name="edit" size={16} />
                        </button>
                        <button
                          className="icon-btn"
                          title={u.id === me.id ? 'Нельзя удалить себя' : 'Удалить'}
                          disabled={u.id === me.id}
                          onClick={() => {
                            if (window.confirm(`Удалить пользователя ${fullName(u)}? Его задачи останутся без исполнителя.`)) {
                              actions.deleteUser(u.id)
                              showToast('Пользователь удалён')
                            }
                          }}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {/* Мобильный вид */}
          <div className="task-cards" style={{ padding: 12 }}>
            {list.map((u) => {
              const s = statsFor(u)
              return (
                <div key={u.id} className="task-card-row">
                  <div className="row" style={{ gap: 10 }}>
                    <Avatar user={u} size={38} />
                    <div>
                      <b>{fullName(u)}</b>
                      <div className="tiny faint">{u.email}</div>
                    </div>
                  </div>
                  <div className="row wrap" style={{ gap: 8 }}>
                    <span className="pill">{roleLabel(u.role)}</span>
                    <span className="tiny muted">активных: {s.active}</span>
                    <span className="tiny" style={{ color: s.overdue ? 'var(--danger)' : 'inherit' }}>просрочено: {s.overdue}</span>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <Btn variant="secondary" className="btn-sm" icon="edit" onClick={() => openEdit(u)}>Изменить</Btn>
                    {u.id !== me.id && (
                      <Btn
                        variant="danger"
                        className="btn-sm"
                        icon="trash"
                        onClick={() => {
                          if (window.confirm(`Удалить пользователя ${fullName(u)}?`)) {
                            actions.deleteUser(u.id)
                            showToast('Пользователь удалён')
                          }
                        }}
                      >
                        Удалить
                      </Btn>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setCreating(false); setEditing(null) }}
        title={editing ? `Редактирование: ${fullName(editing)}` : 'Новый пользователь'}
        footer={
          <>
            <Btn variant="secondary" onClick={() => { setCreating(false); setEditing(null) }}>Отмена</Btn>
            <Btn variant="primary" type="submit" form="user-form">
              <Icon name="check" size={16} /> {editing ? 'Сохранить' : 'Создать'}
            </Btn>
          </>
        }
      >
        {form && (
          <form id="user-form" onSubmit={submit} className="form-grid">
            {error && <div className="span-2 error-box"><Icon name="alert" size={16} /> {error}</div>}

            <Field label="Имя" required>
              <Input value={form.firstName} autoFocus onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </Field>
            <Field label="Фамилия" required>
              <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </Field>
            <div className="span-2">
              <Field label="Электронная почта" required>
                <Input type="email" value={form.email} placeholder="ivanov@nordflow.ru" onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
            </div>
            <Field label="Должность">
              <Input value={form.position} placeholder="Например: QA-инженер" onChange={(e) => setForm({ ...form, position: e.target.value })} />
            </Field>
            <Field label="Роль" required>
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </Select>
            </Field>
            <div className="span-2">
              <Field
                label={editing ? 'Новый пароль' : 'Пароль'}
                hint={editing ? 'Оставьте пустым, чтобы не менять' : 'Пароль по умолчанию: demo123'}
              >
                <Input
                  type="text"
                  value={form.password}
                  placeholder={editing ? '••••••••' : 'demo123'}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </Field>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
