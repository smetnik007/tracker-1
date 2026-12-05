import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { buildSeed } from './seed.js'
import {
  addDays,
  fullName,
  isDueSoon,
  isOverdue,
  loadJSON,
  nowISO,
  saveJSON,
  today,
  uid,
} from './utils.js'

const DATA_KEY = 'nordflow_data_v1'
const SESSION_KEY = 'nordflow_session_v1'
const THEME_KEY = 'nordflow_theme_v1'

const StoreCtx = createContext(null)

function initialData() {
  const data = loadJSON(DATA_KEY, null)
  if (data && data.users && data.projects && data.tasks) return data
  const seed = buildSeed()
  saveJSON(DATA_KEY, seed)
  return seed
}

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [page = '', id = ''] = raw.split('/')
  return { page: page || 'dashboard', id }
}

export function StoreProvider({ children }) {
  const [data, setData] = useState(initialData)
  const [sessionId, setSessionId] = useState(() => loadJSON(SESSION_KEY, null))
  const [route, setRoute] = useState(parseHash)
  const [theme, setThemeState] = useState(() => localStorage.getItem(THEME_KEY) || 'light')
  const [toast, setToast] = useState(null)

  // --- роутинг по hash ---
  useEffect(() => {
    const onHash = () => setRoute(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = useCallback((path) => {
    const next = '#/' + String(path).replace(/^#?\/?/, '')
    if (window.location.hash === next) setRoute(parseHash())
    else window.location.hash = next
  }, [])

  // --- тема ---
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  // --- персистентность ---
  useEffect(() => {
    saveJSON(DATA_KEY, data)
  }, [data])

  useEffect(() => {
    if (sessionId) saveJSON(SESSION_KEY, sessionId)
    else localStorage.removeItem(SESSION_KEY)
  }, [sessionId])

  const me = useMemo(() => data.users.find((u) => u.id === sessionId) || null, [data.users, sessionId])

  /** Иммутабельная мутация данных */
  const mutate = useCallback((fn) => {
    setData((prev) => {
      const next = {
        users: [...prev.users],
        projects: [...prev.projects],
        tasks: [...prev.tasks],
        notifications: [...prev.notifications],
      }
      fn(next)
      return next
    })
  }, [])

  const showToast = useCallback((text) => {
    setToast({ id: uid('toast'), text })
    window.clearTimeout(showToast._t)
    showToast._t = window.setTimeout(() => setToast(null), 3200)
  }, [])

  // --- генерация системных уведомлений при входе (дедлайны, просрочка) ---
  const ensureDeadlineNotifications = useCallback(() => {
    mutate((d) => {
      const stamp = today()
      d.tasks.forEach((t) => {
        if (!t.deadline || t.status === 'done' || !t.assigneeId) return
        const key = isOverdue(t) ? `overdue:${t.id}:${stamp}` : isDueSoon(t, 2) ? `soon:${t.id}:${stamp}` : null
        if (!key) return
        if (d.notifications.some((n) => n.key === key)) return
        const type = key.startsWith('overdue') ? 'overdue' : 'deadline'
        const text = key.startsWith('overdue')
          ? `Задача ${t.key} «${t.title}» просрочена: дедлайн ${t.deadline}`
          : `Приближается дедлайн задачи ${t.key} «${t.title}»: ${t.deadline}`
        d.notifications.unshift({
          id: uid('n'),
          key,
          userId: t.assigneeId,
          type,
          text,
          taskId: t.id,
          read: false,
          createdAt: nowISO(),
        })
      })
    })
  }, [mutate])

  useEffect(() => {
    if (me) ensureDeadlineNotifications()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id])

  // ---------- API ----------

  const notify = (d, { userId, type, text, taskId, projectId }) => {
    if (!userId) return
    d.notifications.unshift({
      id: uid('n'),
      userId,
      type,
      text,
      taskId: taskId || null,
      projectId: projectId || null,
      read: false,
      createdAt: nowISO(),
    })
  }

  const log = (d, task, actorId, text) => {
    task.history.push({ id: uid('h'), actorId, text, createdAt: nowISO() })
    task.updatedAt = nowISO()
  }

  const actions = useMemo(() => {
    // ---------- авторизация ----------
    const login = (email, password) => {
      const u = data.users.find(
        (x) => x.email.toLowerCase() === String(email).trim().toLowerCase() && x.password === password,
      )
      if (!u) return { ok: false, error: 'Неверная почта или пароль' }
      setSessionId(u.id)
      navigate('dashboard')
      return { ok: true }
    }

    const logout = () => {
      setSessionId(null)
      window.location.hash = '#/login'
    }

    // ---------- задачи ----------
    const saveTask = (input, id) => {
      if (!me) return { ok: false }
      let createdId = id || null
      mutate((d) => {
        if (id) {
          const t = d.tasks.find((x) => x.id === id)
          if (!t) return
          const changes = []
          const eq = (a, b) => String(a ?? '') === String(b ?? '')
          if (!eq(input.title, t.title)) changes.push('изменил(а) название')
          if (!eq(input.description, t.description)) changes.push('обновил(а) описание')
          if (!eq(input.projectId, t.projectId)) changes.push('перенёс(ла) задачу в другой проект')
          if (!eq(input.status, t.status)) changes.push(`изменил(а) статус: ${t.status} → ${input.status}`)
          if (!eq(input.assigneeId, t.assigneeId)) {
            changes.push(`назначил(а) исполнителя: ${fullName(d.users.find((u) => u.id === input.assigneeId))}`)
          }
          if (!eq(input.priority, t.priority)) changes.push(`изменил(а) приоритет: ${t.priority} → ${input.priority}`)
          if (!eq(input.deadline, t.deadline)) changes.push(`изменил(а) дедлайн: ${t.deadline || '—'} → ${input.deadline || '—'}`)
          if (!eq(input.reporterId, t.reporterId)) changes.push('изменил(а) постановщика')
          if (!eq((input.tags || []).join(','), (t.tags || []).join(','))) changes.push('обновил(а) теги')

          const prevAssignee = t.assigneeId
          const prevDeadline = t.deadline
          Object.assign(t, input, { updatedAt: nowISO() })
          changes.forEach((c) => log(d, t, me.id, c))

          if (input.assigneeId && input.assigneeId !== prevAssignee) {
            notify(d, {
              userId: input.assigneeId,
              type: 'assignment',
              text: `Вам назначена задача ${t.key} «${t.title}»`,
              taskId: t.id,
              projectId: t.projectId,
            })
          }
          if (input.deadline && input.deadline !== prevDeadline && input.assigneeId) {
            notify(d, {
              userId: input.assigneeId,
              type: 'deadline',
              text: `Срок задачи ${t.key} «${t.title}» изменён на ${input.deadline}`,
              taskId: t.id,
              projectId: t.projectId,
            })
          }
        } else {
          const project = d.projects.find((p) => p.id === input.projectId)
          if (!project) return
          const nums = d.tasks
            .filter((t) => t.key.startsWith(project.key + '-'))
            .map((t) => parseInt(t.key.split('-')[1], 10) || 0)
          const nextNum = (nums.length ? Math.max(...nums) : 0) + 1
          const t = {
            id: uid('t'),
            key: `${project.key}-${nextNum}`,
            title: input.title,
            description: input.description || '',
            projectId: input.projectId,
            status: input.status || 'backlog',
            assigneeId: input.assigneeId || null,
            reporterId: input.reporterId || me.id,
            priority: input.priority || 'medium',
            createdAt: nowISO(),
            deadline: input.deadline || '',
            tags: input.tags || [],
            attachments: input.attachments || [],
            comments: [],
            history: [{ id: uid('h'), actorId: me.id, text: 'создал(а) задачу', createdAt: nowISO() }],
            updatedAt: nowISO(),
          }
          d.tasks.unshift(t)
          createdId = t.id
          if (t.assigneeId && t.assigneeId !== me.id) {
            notify(d, {
              userId: t.assigneeId,
              type: 'assignment',
              text: `Вам назначена задача ${t.key} «${t.title}»`,
              taskId: t.id,
              projectId: t.projectId,
            })
          }
          project.updatedAt = nowISO()
        }
      })
      return { ok: true, id: createdId }
    }

    const moveTask = (taskId, status) => {
      if (!me) return
      mutate((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t || t.status === status) return
        const from = t.status
        t.status = status
        t.updatedAt = nowISO()
        log(d, t, me.id, `переместил(а) задачу: ${from} → ${status}`)
        if (t.assigneeId && t.assigneeId !== me.id) {
          notify(d, {
            userId: t.assigneeId,
            type: 'status',
            text: `Статус задачи ${t.key} «${t.title}» изменён на «${status}»`,
            taskId: t.id,
            projectId: t.projectId,
          })
        }
      })
    }

    const deleteTask = (taskId) => {
      if (!me) return
      mutate((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        if (me.role !== 'admin' && t.reporterId !== me.id) return
        d.tasks = d.tasks.filter((x) => x.id !== taskId)
        d.notifications = d.notifications.filter((n) => n.taskId !== taskId)
      })
    }

    // ---------- комментарии ----------
    const addComment = (taskId, text) => {
      if (!me || !text.trim()) return
      mutate((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        t.comments.push({ id: uid('c'), authorId: me.id, text: text.trim(), createdAt: nowISO(), editedAt: null })
        t.updatedAt = nowISO()
        const recipients = new Set([t.assigneeId, t.reporterId])
        recipients.forEach((uid_) => {
          if (uid_ && uid_ !== me.id) {
            notify(d, {
              userId: uid_,
              type: 'comment',
              text: `Новый комментарий в задаче ${t.key} «${t.title}»: ${fullName(me)}`,
              taskId: t.id,
              projectId: t.projectId,
            })
          }
        })
      })
    }

    const editComment = (taskId, commentId, text) => {
      mutate((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        const c = t?.comments.find((x) => x.id === commentId)
        if (!c || !text.trim()) return
        c.text = text.trim()
        c.editedAt = nowISO()
        t.updatedAt = nowISO()
      })
    }

    const deleteComment = (taskId, commentId) => {
      mutate((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        t.comments = t.comments.filter((c) => c.id !== commentId)
      })
    }

    // ---------- вложения ----------
    const addAttachment = (taskId, att) => {
      mutate((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        t.attachments.push({ id: uid('a'), ...att })
        log(d, t, me?.id || null, `прикрепил(а) вложение: ${att.name}`)
        t.updatedAt = nowISO()
      })
    }

    const removeAttachment = (taskId, attId) => {
      mutate((d) => {
        const t = d.tasks.find((x) => x.id === taskId)
        if (!t) return
        t.attachments = t.attachments.filter((a) => a.id !== attId)
      })
    }

    // ---------- проекты ----------
    const saveProject = (input, id) => {
      if (!me) return { ok: false }
      let newId = id || null
      mutate((d) => {
        if (id) {
          const p = d.projects.find((x) => x.id === id)
          if (!p) return
          const prevLead = p.leadId
          Object.assign(p, input, { updatedAt: nowISO() })
          if (input.leadId && input.leadId !== prevLead && !p.memberIds.includes(input.leadId)) {
            p.memberIds = [...p.memberIds, input.leadId]
          }
        } else {
          const base =
            (input.key || input.name || '')
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, '')
              .slice(0, 4) || 'PRJ'
          let key = base
          let n = 2
          while (d.projects.some((p) => p.key === key)) key = `${base}${n++}`
          const p = {
            id: uid('p'),
            key,
            name: input.name,
            description: input.description || '',
            leadId: input.leadId,
            memberIds: Array.from(new Set([input.leadId, ...(input.memberIds || [])])),
            startDate: input.startDate || today(),
            dueDate: input.dueDate || addDays(30),
            status: input.status || 'planned',
            allowEmployeeCreate: Boolean(input.allowEmployeeCreate),
            createdAt: nowISO(),
            updatedAt: nowISO(),
          }
          d.projects.push(p)
          newId = p.id
          p.memberIds.forEach((m) => {
            if (m !== me.id) {
              notify(d, {
                userId: m,
                type: 'project',
                text: `Вы добавлены в проект «${p.name}»`,
                projectId: p.id,
              })
            }
          })
        }
      })
      return { ok: true, id: newId }
    }

    const addProjectMember = (projectId, userId) => {
      mutate((d) => {
        const p = d.projects.find((x) => x.id === projectId)
        if (!p || p.memberIds.includes(userId)) return
        p.memberIds = [...p.memberIds, userId]
        p.updatedAt = nowISO()
        notify(d, {
          userId,
          type: 'project',
          text: `Вы добавлены в проект «${p.name}»`,
          projectId,
        })
      })
    }

    const removeProjectMember = (projectId, userId) => {
      mutate((d) => {
        const p = d.projects.find((x) => x.id === projectId)
        if (!p || p.leadId === userId) return
        p.memberIds = p.memberIds.filter((m) => m !== userId)
        p.updatedAt = nowISO()
      })
    }

    // ---------- пользователи ----------
    const saveUser = (input, id) => {
      if (!me) return { ok: false }
      let newId = id || null
      mutate((d) => {
        if (id) {
          const u = d.users.find((x) => x.id === id)
          if (!u) return
          const { password, ...rest } = input
          Object.assign(u, rest)
          if (password) u.password = password
        } else {
          if (d.users.some((x) => x.email.toLowerCase() === input.email.toLowerCase())) return
          const u = {
            id: uid('u'),
            email: input.email,
            password: input.password || 'demo123',
            firstName: input.firstName,
            lastName: input.lastName,
            role: input.role || 'employee',
            position: input.position || '',
            avatar: '',
            createdAt: nowISO(),
          }
          d.users.push(u)
          newId = u.id
        }
      })
      return { ok: true, id: newId }
    }

    const deleteUser = (userId) => {
      if (!me || me.role !== 'admin' || userId === me.id) return
      mutate((d) => {
        d.users = d.users.filter((u) => u.id !== userId)
        d.projects.forEach((p) => {
          p.memberIds = p.memberIds.filter((m) => m !== userId)
          if (p.leadId === userId) p.leadId = d.users.find((u) => u.role === 'admin')?.id || null
        })
        d.tasks.forEach((t) => {
          if (t.assigneeId === userId) t.assigneeId = null
          if (t.reporterId === userId) t.reporterId = null
        })
        d.notifications = d.notifications.filter((n) => n.userId !== userId)
      })
    }

    const updateProfile = (patch) => {
      if (!me) return
      mutate((d) => {
        const u = d.users.find((x) => x.id === me.id)
        if (u) Object.assign(u, patch)
      })
    }

    const changePassword = (oldP, newP) => {
      if (!me) return { ok: false, error: 'Нет доступа' }
      if (me.password !== oldP) return { ok: false, error: 'Текущий пароль указан неверно' }
      if (!newP || newP.length < 4) return { ok: false, error: 'Новый пароль слишком короткий' }
      mutate((d) => {
        const u = d.users.find((x) => x.id === me.id)
        if (u) u.password = newP
      })
      return { ok: true }
    }

    // ---------- уведомления ----------
    const markRead = (id) => {
      mutate((d) => {
        const n = d.notifications.find((x) => x.id === id)
        if (n) n.read = true
      })
    }

    const markAllRead = () => {
      mutate((d) => {
        d.notifications.forEach((n) => {
          if (n.userId === me?.id) n.read = true
        })
      })
    }

    const deleteNotification = (id) => {
      mutate((d) => {
        d.notifications = d.notifications.filter((n) => n.id !== id)
      })
    }

    const resetDemo = () => {
      const seed = buildSeed()
      saveJSON(DATA_KEY, seed)
      setData(seed)
      setSessionId(null)
      window.location.hash = '#/login'
    }

    return {
      login, logout,
      saveTask, moveTask, deleteTask,
      addComment, editComment, deleteComment,
      addAttachment, removeAttachment,
      saveProject, addProjectMember, removeProjectMember,
      saveUser, deleteUser, updateProfile, changePassword,
      markRead, markAllRead, deleteNotification,
      resetDemo,
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, me, mutate, navigate])

  const value = useMemo(
    () => ({ data, me, route, navigate, theme, setTheme: setThemeState, toast, showToast, actions }),
    [data, me, route, navigate, theme, toast, showToast, actions],
  )

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export const useStore = () => {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}

// ---------- права доступа ----------

export const canSeeProject = (user, project) => {
  if (!user || !project) return false
  if (user.role === 'admin') return true
  if (project.status === 'archived') return false
  return project.leadId === user.id || project.memberIds.includes(user.id)
}

export const isProjectLead = (user, project) =>
  Boolean(user && project && (user.role === 'admin' || project.leadId === user.id))

export const canEditProject = (user, project) => Boolean(user && project && user.role === 'admin')

export const canCreateTask = (user, project) => {
  if (!user || !project) return false
  if (user.role === 'admin') return true
  if (project.leadId === user.id) return true
  return user.role === 'employee' && Boolean(project.allowEmployeeCreate)
}

export const canEditTask = (user, project, task) => {
  if (!user || !task) return false
  if (user.role === 'admin') return true
  if (project && project.leadId === user.id) return true
  return false
}

export const canMoveTask = (user, project, task) => {
  if (!user || !task) return false
  if (user.role === 'admin') return true
  if (project && project.leadId === user.id) return true
  return task.assigneeId === user.id
}

export const canComment = (user, project) => canSeeProject(user, project)
