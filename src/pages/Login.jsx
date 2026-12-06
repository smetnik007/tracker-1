import React, { useState } from 'react'
import { useStore } from '../store.jsx'
import { Btn, Field, Icon, IconButton, Input } from '../ui.jsx'

const DEMO = [
  ['anna@nordflow.ru', 'Администратор'],
  ['maxim@nordflow.ru', 'Руководитель проекта'],
  ['ilya@nordflow.ru', 'Сотрудник'],
]

export default function Login() {
  const { actions } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const res = actions.login(email, password)
    if (!res.ok) setError(res.error)
  }

  const fill = (mail) => {
    setEmail(mail)
    setPassword('demo123')
    setError('')
  }

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="row" style={{ gap: 11 }}>
          <img className="brand-logo" src="/logo/mark-icon.png" alt="" width="32" height="32" />
          <b style={{ fontSize: 18, fontFamily: 'var(--font-head)' }}>NordFlow Tasks</b>
        </div>
        <div>
          <h2>Все задачи компании —<br />в одном понятном трекере</h2>
          <ul>
            <li><span className="login-check"><Icon name="check" size={13} /></span> Kanban-доски и списки задач</li>
            <li><span className="login-check"><Icon name="check" size={13} /></span> Сроки, приоритеты и уведомления</li>
            <li><span className="login-check"><Icon name="check" size={13} /></span> Комментарии и история изменений</li>
            <li><span className="login-check"><Icon name="check" size={13} /></span> Загрузка команды и контроль дедлайнов</li>
            <li><span className="login-check"><Icon name="check" size={13} /></span> Работает на компьютере, планшете и смартфоне</li>
          </ul>
        </div>
        <div style={{ color: '#a9c0d4', fontSize: 13 }}>
          © {new Date().getFullYear()} NordFlow · разработка цифровых продуктов и автоматизация бизнеса
        </div>
      </section>

      <section className="login-form-side">
        <div className="login-card">
          <div className="login-brand">
            <img className="brand-logo" src="/logo/mark-main.png" alt="" width="32" height="32" />
            NordFlow Tasks
          </div>
          <h1>Вход в систему</h1>
          <p className="lead">Введите рабочую почту и пароль. Регистрации нет — пользователей создаёт администратор.</p>

          <form className="login-fields" onSubmit={submit}>
            {error && (
              <div className="error-box">
                <Icon name="alert" size={16} />
                {error}
              </div>
            )}
            <Field label="Электронная почта" required>
              <Input
                type="email"
                value={email}
                autoComplete="username"
                placeholder="ivanov@nordflow.ru"
                onChange={(e) => { setEmail(e.target.value); setError('') }}
              />
            </Field>
            <Field label="Пароль" required>
              <div className="password-wrap">
                <Input
                  type={show ? 'text' : 'password'}
                  value={password}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  onChange={(e) => { setPassword(e.target.value); setError('') }}
                />
                <IconButton
                  className="password-toggle"
                  name={show ? 'eyeOff' : 'eye'}
                  title={show ? 'Скрыть пароль' : 'Показать пароль'}
                  type="button"
                  onClick={() => setShow((v) => !v)}
                />
              </div>
            </Field>
            <Btn type="submit" variant="primary" className="btn-cta btn-block" disabled={!email || !password}>
              Войти
            </Btn>
          </form>

          <div className="demo-hint">
            <b>Демо-доступ</b> (пароль у всех — <b>demo123</b>):<br />
            {DEMO.map(([mail, role]) => (
              <span key={mail}>
                {role}: <a
                  href="#/login"
                  onClick={(e) => { e.preventDefault(); fill(mail) }}
                >{mail}</a>
                <br />
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
