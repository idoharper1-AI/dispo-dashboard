// Mirror of /config/taskTypes.js — kept in sync manually.
// If you add a task type on the backend, add the same key/colors here.

export const TASK_COLORS = {
  ARTEMIS_MODE: {
    label: 'Artemis Mode',
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border-purple-300',
    badge: 'bg-purple-500',
    dot: 'bg-purple-400',
  },
  AI_LEAD_BOARD: {
    label: 'AI Lead Board',
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-300',
    badge: 'bg-gray-500',
    dot: 'bg-gray-400',
  },
  DISPO_DATA_CAMPAIGN: {
    label: 'Dispo Data Campaign',
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-300',
    badge: 'bg-blue-500',
    dot: 'bg-blue-400',
  },
  AGENT_DATA_NEW: {
    label: 'Agent Data New',
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-300',
    badge: 'bg-green-500',
    dot: 'bg-green-400',
  },
  PROSPECT_PIPELINE_NEW: {
    label: 'Prospect Pipeline New',
    bg: 'bg-orange-100',
    text: 'text-orange-800',
    border: 'border-orange-300',
    badge: 'bg-orange-500',
    dot: 'bg-orange-400',
  },
};

export function getTaskColor(taskType) {
  return TASK_COLORS[taskType] || TASK_COLORS.AI_LEAD_BOARD;
}
