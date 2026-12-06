import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  canSeeProject,
  useStore,
} from './store.jsx'
import {
  Avatar,
  Icon,
  IconButton,
  ProjectStatusPill,
} from './ui.jsx'
import {
  fullName,
  roleLabel,
  statusLabel,
  timeAgo,
} from './utils.js'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import MyTasks from './pages/MyTasks.jsx'
import Projects from './pages/Projects.jsx'
import ProjectPage from './pages/ProjectPage.jsx'
import TaskPage from './pages/TaskPage.jsx'
import Team from './pages/Team.jsx'
import Notifications from './pages/Notifications.jsx'
import Profile from './pages/Profile.jsx'
import Users from './pages/Users.jsx'

const PAGE_TITLES = {
  dashboard: 'Главная',
  'my-tasks': 'Мои задачи',
  projects: 'Проекты',
  project: 'Проект',
  task: 'Задача',
  team: 'Команда',
  notifications: 'Уведомления',
  profile: 'Профиль',
  users: 'Пользователи',
}

const NOTIF_ICONS = {
  assignment: 'user',
  deadline: 'clock',
  status: 'refresh',
  comment: 'message',
  overdue: 'alert',
  project: 'folder',
}

/* ---------------- Глобальный поиск ---------------- */

function GlobalSearch() {
  const { data, me, navigate } = useStore()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)

  useEffect(() => {
    const onDoc = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (query.length < 2) return null
    const projects = data.projects.filter(
      (p) => canSeeProject(me, p) && (p.name.toLowerCase().includes(query) || p.key.toLowerCase().includes(query)),
    )
    const tasks = data.tasks
      .filter((t) => {
        const p = data.projects.find((x) => x.id === t.projectId)
        if (!canSeeProject(me, p)) return false
        return (
          t.title.toLowerCase().includes(query) ||
          t.key.toLowerCase().includes(query) ||
          (t.tags || []).some((tag) => tag.toLowerCase().includes(query))
        )
      })
      .slice(0, 8)
    const users = data.users.filter((u) =>
      `${u.firstName} ${u.lastName} ${u.email} ${u.position}`.toLowerCase().includes(query),
    )
    return { projects: projects.slice(0, 6), tasks, users: users.slice(0, 6) }
  }, [q, data, me])

  const go = (path) => {
    setOpen(false)
    setQ('')
    navigate(path)
  }

  const has = results && (results.projects.length || results.tasks.length || results.users.length)

  return (
    <div className="search-wrap" ref={boxRef}>
      <span className="search-icon"><Icon name="search" size={16} /></span>
      <input
        className="search-input"
        placeholder="Поиск задач, проектов, сотрудников…"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        aria-label="Глобальный поиск"
      />
      {open && results && (
        <div className="search-drop">
          {!has && <div className="search-group-title">Ничего не найдено по запросу «{q}»</div>}
          {results.projects.length > 0 && (
            <>
              <div className="search-group-title">Проекты</div>
              {results.projects.map((p) => (
                <button key={p.id} className="search-item" onClick={() => go(`project/${p.id}`)}>
                  <Icon name="folder" size={16} />
                  <span className="list-item-main">
                    <span className="bold">{p.name}</span>
                    <br />
                    <span className="sub">{p.key} · {p.memberIds.length} участников</span>
                  </span>
                  <ProjectStatusPill id={p.status} />
                </button>
              ))}
            </>
          )}
          {results.tasks.length > 0 && (
            <>
              <div className="search-group-title">Задачи</div>
              {results.tasks.map((t) => (
                <button key={t.id} className="search-item" onClick={() => go(`task/${t.id}`)}>
                  <Icon name="tasks" size={16} />
                  <span className="list-item-main">
                    <span className="bold">{t.title}</span>
                    <br />
                    <span className="sub">{t.key} · {statusLabel(t.status)}</span>
                  </span>
                </button>
              ))}
            </>
          )}
          {results.users.length > 0 && (
            <>
              <div className="search-group-title">Сотрудники</div>
              {results.users.map((u) => (
                <button key={u.id} className="search-item" onClick={() => go('team')}>
                  <Avatar user={u} size={24} />
                  <span className="list-item-main">
                    <span className="bold">{fullName(u)}</span>
                    <br />
                    <span className="sub">{u.position} · {u.email}</span>
                  </span>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

/* ---------------- Уведомления (колокольчик) ---------------- */

function NotifBell() {
  const { data, me, navigate, actions } = useStore()
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)

  useEffect(() => {
    const onDoc = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const mine = data.notifications.filter((n) => n.userId === me.id)
  const unread = mine.filter((n) => !n.read).length
  const recent = mine.slice(0, 12)

  const openItem = (n) => {
    actions.markRead(n.id)
    setOpen(false)
    if (n.taskId) navigate(`task/${n.taskId}`)
    else if (n.projectId) navigate(`project/${n.projectId}`)
    else navigate('notifications')
  }

  return (
    <div className="notif-wrap" ref={boxRef}>
      <span className="notif-dot-wrap" style={{ position: 'relative', display: 'inline-flex' }}>
        <IconButton name="bell" title="Уведомления" onClick={() => setOpen((v) => !v)} />
        {unread > 0 && <span className="notif-dot">{unread > 99 ? '99+' : unread}</span>}
      </span>
      {open && (
        <div className="notif-panel">
          <div className="notif-head">
            <b>Уведомления</b>
            <div className="row" style={{ gap: 6 }}>
              <button className="link-btn" onClick={() => actions.markAllRead()}>Прочитать все</button>
              <button className="link-btn" onClick={() => { setOpen(false); navigate('notifications') }}>Все</button>
            </div>
          </div>
          <div className="notif-list">
            {recent.length === 0 && <div className="empty" style={{ padding: 26 }}>Нет уведомлений</div>}
            {recent.map((n) => (
              <button key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => openItem(n)}>
                <span className="notif-ico"><Icon name={NOTIF_ICONS[n.type] || 'bell'} size={15} /></span>
                <span>
                  <span>{n.text}</span>
                  <span className="notif-time" style={{ display: 'block' }}>{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------------- Боковое меню ---------------- */

function Sidebar({ open, onClose }) {
  const { me, route, navigate, data, actions, theme, setTheme } = useStore()
  const unread = data.notifications.filter((n) => n.userId === me.id && !n.read).length

  const items = [
    { id: 'dashboard', label: 'Главная', icon: 'home' },
    { id: 'my-tasks', label: 'Мои задачи', icon: 'tasks' },
    { id: 'projects', label: 'Проекты', icon: 'folder' },
    { id: 'team', label: 'Команда', icon: 'users' },
    { id: 'notifications', label: 'Уведомления', icon: 'bell', badge: unread },
    { id: 'profile', label: 'Настройки профиля', icon: 'settings' },
  ]
  if (me.role === 'admin') items.push({ id: 'users', label: 'Пользователи', icon: 'shield' })

  const go = (id) => {
    navigate(id)
    onClose()
  }

  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <img className="brand-logo" src="/logo/mark-icon.png" alt="" width="32" height="32" />
          <span>
            NordFlow <span className="brand-name-sub">Tasks</span>
          </span>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-label">Работа</div>
          {items.map((it) => (
            <button
              key={it.id}
              className={`nav-item ${route.page === it.id ? 'active' : ''}`}
              onClick={() => go(it.id)}
            >
              <Icon name={it.icon} size={18} />
              {it.label}
              {it.badge > 0 && <span className="nav-badge">{it.badge}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="sidebar-user">
            <Avatar user={me} size={36} />
            <div style={{ minWidth: 0 }}>
              <div className="sidebar-user-name">{fullName(me)}</div>
              <div className="sidebar-user-role">{roleLabel(me.role)}</div>
            </div>
          </div>
          <div className="row" style={{ gap: 6, marginTop: 10 }}>
            <button
              className="sidebar-logout"
              style={{ marginTop: 0 }}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              title="Сменить тему"
            >
              <Icon name={theme === 'light' ? 'moon' : 'sun'} size={16} />
              {theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
            </button>
          </div>
          <button className="sidebar-logout" onClick={() => actions.logout()}>
            <Icon name="logout" size={16} />
            Выйти
          </button>
        </div>
      </aside>
    </>
  )
}

/* ---------------- Маршрутизация ---------------- */

function Router() {
  const { route, data } = useStore()
  switch (route.page) {
    case 'dashboard':
      return <Dashboard />
    case 'my-tasks':
      return <MyTasks />
    case 'projects':
      return <Projects />
    case 'project':
      return <ProjectPage projectId={route.id} />
    case 'task': {
      const task = data.tasks.find((t) => t.id === route.id)
      return task ? <TaskPage taskId={route.id} /> : <NotFound text="Задача не найдена" />
    }
    case 'team':
      return <Team />
    case 'notifications':
      return <Notifications />
    case 'profile':
      return <Profile />
    case 'users':
      return <Users />
    default:
      return <NotFound text="Страница не найдена" />
  }
}

const NotFound = ({ text }) => (
  <div className="card card-pad">
    <div className="empty">
      <div className="empty-icon"><Icon name="alert" size={26} /></div>
      <h4>{text}</h4>
      <p>Возможно, ссылка устарела или объект был удалён.</p>
      <a className="btn btn-primary" href="#/dashboard">На главную</a>
    </div>
  </div>
)

/* ---------------- Приложение ---------------- */

export default function App() {
  const { me, route, data, toast } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [route.page, route.id])

  if (!me) return <Login />

  const unread = data.notifications.filter((n) => n.userId === me.id && !n.read).length

  return (
    <div className="app">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main">
        <header className="topbar">
          <IconButton name="menu" title="Меню" className="hamburger" onClick={() => setMenuOpen(true)} />
          <img className="topbar-logo" src="/logo/mark-main.png" alt="" width="30" height="30" />
          <span className="topbar-title">{PAGE_TITLES[route.page] || 'NordFlow Tasks'}</span>
          <GlobalSearch />
          <div className="spacer" />
          <span className="notif-wrap">
            <IconButton
              name="bell"
              title={unread ? `${unread} непрочитанных уведомлений` : 'Уведомления'}
              onClick={() => (window.location.hash = '#/notifications')}
            />
            {unread > 0 && <span className="notif-dot">{unread > 99 ? '99+' : unread}</span>}
          </span>
          <button
            className="icon-btn"
            title="Профиль"
            onClick={() => (window.location.hash = '#/profile')}
            style={{ padding: 0 }}
          >
            <Avatar user={me} size={32} />
          </button>
        </header>
        <main className="content">
          <Router />
        </main>
      </div>
      {toast && <div className="toast">{toast.text}</div>}
    </div>
  )
}
