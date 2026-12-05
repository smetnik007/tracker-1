import React from 'react'
import { Avatar, Icon, OverdueMark, PriorityPill } from '../ui.jsx'
import { fmtDate, isOverdue, statusLabel } from '../utils.js'

export default function TaskCard({ task, users, project, onOpen, draggable = false, onDragStart, onDragEnd, dragging }) {
  const assignee = users.find((u) => u.id === task.assigneeId)
  const late = isOverdue(task)

  return (
    <article
      className={`task-card ${late ? 'late' : ''} ${dragging ? 'dragging' : ''}`}
      onClick={() => onOpen?.(task)}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen?.(task))}
    >
      <div className="row-between">
        <span className="task-key">{task.key}</span>
        <PriorityPill id={task.priority} />
      </div>
      <div className="task-card-title">{task.title}</div>
      {project && <div className="tiny faint">{project.name}</div>}
      <div className="task-card-meta">
        {task.deadline && (
          <span className={`mini-stat ${late ? 'task-deadline late' : ''}`}>
            <Icon name="calendar" size={13} /> {fmtDate(task.deadline)}
          </span>
        )}
        {task.comments?.length > 0 && (
          <span className="mini-stat"><Icon name="message" size={13} /> {task.comments.length}</span>
        )}
        {task.attachments?.length > 0 && (
          <span className="mini-stat" title="Есть вложения"><Icon name="clip" size={13} /> {task.attachments.length}</span>
        )}
        {late && <OverdueMark task={task} />}
      </div>
      <div className="task-card-foot">
        {assignee ? (
          <span className="row" style={{ gap: 6 }}>
            <Avatar user={assignee} size={22} />
            <span className="tiny muted">{assignee.firstName} {assignee.lastName[0]}.</span>
          </span>
        ) : (
          <span className="tiny faint">Без исполнителя</span>
        )}
        <span className={`pill pill-status st-${task.status}`}>{statusLabel(task.status)}</span>
      </div>
    </article>
  )
}
