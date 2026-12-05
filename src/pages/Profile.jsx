import React, { useRef, useState } from 'react'
import { useStore } from '../store.jsx'
import { Avatar, Btn, Field, Icon, Input, Modal, Select } from '../ui.jsx'
import { bytesSize, fullName, roleLabel } from '../utils.js'

export default function Profile() {
  const { me, theme, setTheme, actions, showToast, data } = useStore()

  const [form, setForm] = useState({
    firstName: me.firstName,
    lastName: me.lastName,
    position: me.position || '',
  })
  const [pwd, setPwd] = useState({ old: '', new: '', confirm: '' })
  const [pwdError, setPwdError] = useState('')
  const [pwdOk, setPwdOk] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const fileRef = useRef(null)

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const myTasks = data.tasks.filter((t) => t.assigneeId === me.id)

  const saveProfile = (e) => {
    e.preventDefault()
    if (!form.firstName.trim() || !form.lastName.trim()) return showToast('Заполните имя и фамилию')
    actions.updateProfile({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      position: form.position.trim(),
    })
    showToast('Профиль сохранён')
  }

  const onPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 300 * 1024) {
      showToast('Фото больше 300 КБ — выберите файл поменьше')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      actions.updateProfile({ avatar: reader.result })
      showToast('Фото обновлено')
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const changePwd = (e) => {
    e.preventDefault()
    setPwdError('')
    setPwdOk(false)
    if (pwd.new !== pwd.confirm) return setPwdError('Новые пароли не совпадают')
    const res = actions.changePassword(pwd.old, pwd.new)
    if (!res.ok) return setPwdError(res.error)
    setPwd({ old: '', new: '', confirm: '' })
    setPwdOk(true)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Настройки профиля</h1>
          <div className="page-sub">{roleLabel(me.role)} · с вами {myTasks.length} задач</div>
        </div>
      </div>

      <div className="grid-2-equal">
        {/* Профиль */}
        <form className="card card-pad" onSubmit={saveProfile}>
          <div className="section-title"><h2>Личные данные</h2></div>

          <div className="row" style={{ gap: 16, marginBottom: 16 }}>
            <Avatar user={me} size={70} />
            <div>
              <div className="bold" style={{ fontSize: 16 }}>{fullName(me)}</div>
              <div className="small muted">{me.position || 'Должность не указана'}</div>
              <div className="row mt-8" style={{ gap: 8 }}>
                <Btn variant="secondary" className="btn-sm" icon="clip" onClick={() => fileRef.current?.click()} type="button">
                  Загрузить фото
                </Btn>
                {me.avatar && (
                  <button
                    type="button"
                    className="link-btn danger"
                    onClick={() => { actions.updateProfile({ avatar: '' }); showToast('Фото удалено') }}
                  >
                    Убрать фото
                  </button>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPhoto} />
            </div>
          </div>

          <div className="form-grid">
            <Field label="Имя" required>
              <Input value={form.firstName} onChange={(e) => set({ firstName: e.target.value })} />
            </Field>
            <Field label="Фамилия" required>
              <Input value={form.lastName} onChange={(e) => set({ lastName: e.target.value })} />
            </Field>
            <div className="span-2">
              <Field label="Должность">
                <Input value={form.position} placeholder="Например: Frontend-разработчик" onChange={(e) => set({ position: e.target.value })} />
              </Field>
            </div>
            <Field label="Электронная почта" hint="Изменяет только администратор">
              <Input readOnly value={me.email} />
            </Field>
            <Field label="Роль" hint="Изменяет только администратор">
              <Input readOnly value={roleLabel(me.role)} />
            </Field>
          </div>

          <div className="mt-16">
            <Btn variant="primary" type="submit"><Icon name="check" size={16} /> Сохранить</Btn>
          </div>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Пароль */}
          <form className="card card-pad" onSubmit={changePwd}>
            <div className="section-title"><h2>Смена пароля</h2></div>
            {pwdError && <div className="error-box" style={{ marginBottom: 12 }}><Icon name="alert" size={15} /> {pwdError}</div>}
            {pwdOk && <div className="success-box" style={{ marginBottom: 12 }}>Пароль успешно обновлён</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              <Field label="Текущий пароль" required>
                <Input type="password" value={pwd.old} onChange={(e) => setPwd({ ...pwd, old: e.target.value })} />
              </Field>
              <Field label="Новый пароль" required hint="Минимум 4 символа">
                <Input type="password" value={pwd.new} onChange={(e) => setPwd({ ...pwd, new: e.target.value })} />
              </Field>
              <Field label="Повторите новый пароль" required>
                <Input type="password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} />
              </Field>
              <Btn variant="primary" type="submit" disabled={!pwd.old || !pwd.new || !pwd.confirm}>
                Обновить пароль
              </Btn>
            </div>
          </form>

          {/* Тема */}
          <div className="card card-pad">
            <div className="section-title"><h2>Оформление</h2></div>
            <div className="row-between">
              <div>
                <div className="bold">Тема интерфейса</div>
                <div className="small muted">Светлая или тёмная — выберите, что удобнее</div>
              </div>
              <div className="view-toggle">
                <button className={theme === 'light' ? 'active' : ''} onClick={() => setTheme('light')} type="button">
                  <Icon name="sun" size={15} /> Светлая
                </button>
                <button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')} type="button">
                  <Icon name="moon" size={15} /> Тёмная
                </button>
              </div>
            </div>
          </div>

          {/* Демо-данные */}
          <div className="card card-pad">
            <div className="section-title"><h2>Демонстрационные данные</h2></div>
            <div className="row-between">
              <div>
                <div className="bold">Сбросить демо-данные</div>
                <div className="small muted">
                  Восстановит 8 сотрудников, 3 проекта и {data.tasks.length} задач в исходном состоянии.
                  Все ваши изменения будут потеряны.
                </div>
              </div>
              <Btn variant="danger" icon="refresh" onClick={() => setResetOpen(true)}>Сбросить</Btn>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Сбросить демо-данные?"
        footer={
          <>
            <Btn variant="secondary" onClick={() => setResetOpen(false)}>Отмена</Btn>
            <Btn variant="danger" onClick={() => actions.resetDemo()}>Да, сбросить</Btn>
          </>
        }
      >
        <p>
          Все задачи, комментарии, уведомления и изменения профилей будут удалены,
          данные вернутся к исходному демо-набору. Вы будете выданы из системы.
        </p>
        <p className="small faint">Размер текущих данных: {bytesSize(JSON.stringify(data).length)}</p>
      </Modal>
    </>
  )
}
