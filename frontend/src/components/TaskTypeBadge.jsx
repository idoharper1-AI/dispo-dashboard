import React from 'react';
import { getTaskColor } from '../utils/taskColors';

export default function TaskTypeBadge({ taskType }) {
  const c = getTaskColor(taskType);
  return (
    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  );
}
