import React, { useState } from 'react'
import { STATUSES } from '../utils.js'
import TaskCard from './TaskCard.jsx'
import { Icon } from '../ui.jsx'

/**
 * Kanban-доска с перетаскиванием карточек между колонками.
 * props:
 *  - tasks: массив задач
 *  - users, projects — справочники
 *  - canMove(task) -> boolean
 *  - onMove(taskId, statusId)
 *  - onOpen(task)
 *  - showProject — показывать название проекта на карточке
 *  - emptyText
 */
export default function Kanban({
  tasks,
  users,
  projects = [],
  canMove = () => true,
  onMove,
  onOpen,
  showProject = false,
  emptyText = 'Нет задач',
}) {
  const [dragId, setDragId] = useState(null)
  const [overCol, setOverCol] = useState(null)

  const handleDrop = (statusId) => {
    if (dragId && canMove(tasks.find((t) => t.id === dragId))) {
      onMove?.(dragId, statusId)
    }
    setDragId(null)
    setOverCol(null)
  }

  return (
    <div className="kanban">
      {STATUSES.map((col) => {
        const list = tasks.filter((t) => t.status === col.id)
        return (
          <section
            key={col.id}
            className={`kanban-col ${overCol === col.id ? 'drop-target' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOverCol(col.id) }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOverCol((c) => (c === col.id ? null : c))
            }}
            onDrop={(e) => { e.preventDefault(); handleDrop(col.id) }}
          >
            <header className="kanban-head">
              <span className={`pill pill-status st-${col.id}`}>{col.label}</span>
              <span className="count">{list.length}</span>
            </header>
            <div className="kanban-body">
              {list.length === 0 && <div className="kanban-empty">{emptyText}</div>}
              {list.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  users={users}
                  project={showProject ? projects.find((p) => p.id === t.projectId) : null}
                  onOpen={onOpen}
                  draggable={canMove(t)}
                  dragging={dragId === t.id}
                  onDragStart={(e) => {
                    setDragId(t.id)
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData('text/plain', t.id)
                  }}
                  onDragEnd={() => { setDragId(null); setOverCol(null) }}
                />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
