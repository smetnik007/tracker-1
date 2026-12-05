import React, { useState } from 'react'
import { useStore } from '../store.jsx'
import { Btn, Empty, Icon, Tabs } from '../ui.jsx'
import { timeAgo } from '../utils.js'

const NOTIF_ICONS = {
  assignment: 'user',
  deadline: 'clock',
  status: 'refresh',
  comment: 'message',
  overdue: 'alert',
  project: 'folder',
}

const TYPE_LABELS = {
  assignment: 'Назначение',
  deadline: 'Срок',
  status: 'Статус',
  comment: 'Комментарий',
  overdue: 'Просрочка',
  project: 'Проект',
}

export default function Notifications() {
  const { data, me, navigate, actions } = useStore()
  const [tab, setTab] = useState('all')

  const mine = data.notifications.filter((n) => n.userId === me.id)
  const unread = mine.filter((n) => !n.read)
  const list = tab === 'unread' ? unread : mine

  const open = (n) => {
    actions.markRead(n.id)
    if (n.taskId) navigate(`task/${n.taskId}`)
    else if (n.projectId) navigate(`project/${n.projectId}`)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Уведомления</h1>
          <div className="page-sub">{unread.length} непрочитанных из {mine.length}</div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Btn variant="secondary" icon="check" onClick={() => actions.markAllRead()} disabled={!unread.length}>
            Прочитать все
          </Btn>
        </div>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'all', label: 'Все', count: mine.length },
          { id: 'unread', label: 'Непрочитанные', count: unread.length },
        ]}
      />

      <div className="card">
        {list.length === 0 ? (
          <Empty icon="bell" title="Нет уведомлений" text="Здесь появятся назначения, комментарии, смены статусов и приближающиеся дедлайны." />
        ) : (
          list.map((n) => (
            <div key={n.id} className={`notif-full-item ${n.read ? '' : 'unread'}`}>
              <span className="notif-ico" style={{ width: 36, height: 36 }}>
                <Icon name={NOTIF_ICONS[n.type] || 'bell'} size={17} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row wrap" style={{ gap: 8 }}>
                  <span className="pill">{TYPE_LABELS[n.type] || 'Событие'}</span>
                  <span className="tiny faint">{timeAgo(n.createdAt)}</span>
                  {!n.read && <span className="tiny" style={{ color: 'var(--accent)', fontWeight: 650 }}>новое</span>}
                </div>
                <div style={{ marginTop: 5 }}>{n.text}</div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                {(n.taskId || n.projectId) && (
                  <Btn variant="secondary" className="btn-sm" onClick={() => open(n)}>Открыть</Btn>
                )}
                {!n.read && (
                  <button className="link-btn" onClick={() => actions.markRead(n.id)} title="Отметить прочитанным">
                    <Icon name="check" size={15} />
                  </button>
                )}
                <button className="link-btn danger" onClick={() => actions.deleteNotification(n.id)} title="Удалить">
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}
