import React from 'react';

const STATUS_STYLES = {
  pending:     'bg-yellow-100 text-yellow-800 border border-yellow-200',
  in_progress: 'bg-blue-100 text-blue-800 border border-blue-200',
  done:        'bg-green-100 text-green-800 border border-green-200',
  locked:      'bg-gray-100 text-gray-500 border border-gray-200',
};

const STATUS_LABELS = {
  pending:     'Pending',
  in_progress: 'In Progress',
  done:        'Done',
  locked:      'Locked',
};

export default function StatusBadge({ status, isLocked }) {
  const key = isLocked && status !== 'done' ? 'locked' : status;
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[key] || STATUS_STYLES.pending}`}>
      {isLocked && status !== 'done' ? '🔒 ' : ''}{STATUS_LABELS[key] || status}
    </span>
  );
}
