import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ProgressBar from './ProgressBar';
import TaskTypeBadge from './TaskTypeBadge';
import StatusBadge from './StatusBadge';
import api from '../utils/api';

const TASK_TYPES = ['ARTEMIS_MODE','AI_LEAD_BOARD','DISPO_DATA_CAMPAIGN','AGENT_DATA_NEW','PROSPECT_PIPELINE_NEW'];

export default function DealCard({ deal, onRefresh }) {
  const [expanded, setExpanded] = useState(false);
  const [editingDay, setEditingDay] = useState(false);
  const [dayInput, setDayInput] = useState(deal.day_number);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskType, setNewTaskType] = useState('');

  const tasks = deal.taskSummary?.tasks || [];
  const done = deal.taskSummary?.done || 0;
  const total = deal.taskSummary?.total || 0;

  async function handleDayChange() {
    await api.patch(`/deals/${deal.id}`, { day_number: parseInt(dayInput) });
    setEditingDay(false);
    onRefresh?.();
  }

  async function handleToggleLock(task) {
    await api.patch(`/tasks/${task.id}`, {
      is_locked: !task.is_locked,
      manager_override: task.is_locked, // if unlocking, set override
    });
    onRefresh?.();
  }

  async function handleStatusChange(taskId, status) {
    await api.patch(`/tasks/${taskId}`, { status });
    onRefresh?.();
  }

  async function handleAddTask() {
    if (!newTaskType) return;
    await api.post(`/deals/${deal.id}/tasks`, { task_type: newTaskType });
    setShowAddTask(false);
    setNewTaskType('');
    onRefresh?.();
  }

  async function handleDeleteTask(taskId) {
    if (!confirm('Remove this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    onRefresh?.();
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <span className="text-gray-400 cursor-grab active:cursor-grabbing text-lg">⠿</span>
            <div>
              <p className="text-sm font-semibold text-gray-800 truncate">{deal.address}</p>
              <p className="text-xs text-gray-500">{deal.market} · {done}/{total} tasks done</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {/* Day number badge */}
          <div className="flex items-center gap-1">
            {editingDay ? (
              <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                <input
                  type="number"
                  value={dayInput}
                  onChange={e => setDayInput(e.target.value)}
                  className="w-14 border border-indigo-300 rounded px-2 py-1 text-xs"
                  min="1"
                />
                <button onClick={handleDayChange} className="text-xs bg-indigo-600 text-white px-2 py-1 rounded">✓</button>
                <button onClick={() => setEditingDay(false)} className="text-xs text-gray-500 px-1">✕</button>
              </div>
            ) : (
              <span
                onClick={e => { e.stopPropagation(); setEditingDay(true); }}
                className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-2 py-1 rounded-full cursor-pointer hover:bg-indigo-200 transition-colors"
                title="Click to change day number"
              >
                Day {deal.day_number}
              </span>
            )}
          </div>
          <span className="text-gray-400 text-sm">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 pb-3">
        <ProgressBar done={done} total={total} />
      </div>

      {/* Expanded task list */}
      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-2">
          {tasks.map(task => {
            const isLocked = task.is_locked && !task.manager_override && task.status !== 'done';
            return (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border ${isLocked ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-200'}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-gray-300 text-sm">#{task.priority_order}</span>
                  <TaskTypeBadge taskType={task.task_type} />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={task.status} isLocked={isLocked} />
                  <button
                    onClick={() => handleToggleLock(task)}
                    className="text-xs text-gray-400 hover:text-indigo-600 px-1.5 py-0.5 rounded hover:bg-indigo-50 transition-colors"
                    title={isLocked ? 'Unlock (override)' : 'Lock'}
                  >
                    {isLocked ? '🔓' : '🔒'}
                  </button>
                  {task.status !== 'done' && (
                    <button
                      onClick={() => handleStatusChange(task.id, 'done')}
                      className="text-xs text-green-600 hover:bg-green-50 px-1.5 py-0.5 rounded transition-colors"
                      title="Mark done"
                    >✓</button>
                  )}
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="text-xs text-red-400 hover:bg-red-50 px-1.5 py-0.5 rounded transition-colors"
                    title="Remove task"
                  >✕</button>
                </div>
              </div>
            );
          })}

          {/* Add task */}
          {showAddTask ? (
            <div className="flex gap-2 mt-2">
              <select
                value={newTaskType}
                onChange={e => setNewTaskType(e.target.value)}
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select task type…</option>
                {TASK_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
              </select>
              <button onClick={handleAddTask} className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm">Add</button>
              <button onClick={() => setShowAddTask(false)} className="border border-gray-300 text-gray-600 px-3 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          ) : (
            <button
              onClick={() => setShowAddTask(true)}
              className="w-full text-xs text-indigo-600 hover:bg-indigo-50 border border-dashed border-indigo-300 rounded-lg py-2 transition-colors"
            >
              + Add task
            </button>
          )}
        </div>
      )}
    </div>
  );
}
