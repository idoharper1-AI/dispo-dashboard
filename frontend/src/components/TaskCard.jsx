import React, { useState } from 'react';
import TaskTypeBadge from './TaskTypeBadge';
import StatusBadge from './StatusBadge';
import LogCallModal from './LogCallModal';

export default function TaskCard({ task, onStatusChange }) {
  const [showLogCall, setShowLogCall] = useState(false);
  const isLocked = task.is_locked && !task.manager_override && task.status !== 'done';

  function handleMarkDone() {
    onStatusChange?.(task.id, 'done');
  }

  function handleStartTask() {
    onStatusChange?.(task.id, 'in_progress');
  }

  return (
    <>
      <div className={`bg-white rounded-xl border shadow-sm transition-all ${isLocked ? 'opacity-60 border-gray-200' : 'border-gray-200 hover:shadow-md'}`}>
        <div className="p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-800 truncate">{task.address}</p>
              <p className="text-xs text-gray-500 mt-0.5">Day {task.day_number}</p>
            </div>
            <StatusBadge status={task.status} isLocked={isLocked} />
          </div>

          <div className="mb-3">
            <TaskTypeBadge taskType={task.task_type} />
          </div>

          {!isLocked && (
            <div className="flex gap-2 mt-3">
              {task.status !== 'done' && (
                <button
                  onClick={() => setShowLogCall(true)}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors"
                >
                  📞 Log Call
                </button>
              )}
              {task.status === 'pending' && (
                <button
                  onClick={handleStartTask}
                  className="flex-1 border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-medium py-2 px-3 rounded-lg transition-colors"
                >
                  Start
                </button>
              )}
              {task.status === 'in_progress' && (
                <button
                  onClick={handleMarkDone}
                  className="flex-1 border border-green-400 text-green-700 hover:bg-green-50 text-xs font-medium py-2 px-3 rounded-lg transition-colors"
                >
                  ✓ Mark Done
                </button>
              )}
            </div>
          )}

          {isLocked && (
            <p className="text-xs text-gray-400 mt-2">🔒 Complete previous task to unlock</p>
          )}
        </div>
      </div>

      {showLogCall && (
        <LogCallModal
          task={task}
          onClose={() => setShowLogCall(false)}
          onSaved={() => onStatusChange?.(task.id, 'in_progress')}
        />
      )}
    </>
  );
}
