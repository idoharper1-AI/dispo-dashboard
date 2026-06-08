/**
 * taskTypes.js – Single source of truth for all task types.
 * To add a new task type: add one object to the TASK_TYPES array.
 * color values are Tailwind CSS classes used in the frontend.
 */

const TASK_TYPES = [
  {
    key: 'ARTEMIS_MODE',
    label: 'Artemis Mode',
    color: 'purple',
    bgClass: 'bg-purple-100',
    textClass: 'text-purple-800',
    borderClass: 'border-purple-300',
    badgeClass: 'bg-purple-500',
    defaultPriority: 1,
  },
  {
    key: 'AI_LEAD_BOARD',
    label: 'AI Lead Board',
    color: 'gray',
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-800',
    borderClass: 'border-gray-300',
    badgeClass: 'bg-gray-500',
    defaultPriority: 5,
  },
  {
    key: 'DISPO_DATA_CAMPAIGN',
    label: 'Dispo Data Campaign',
    color: 'blue',
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-300',
    badgeClass: 'bg-blue-500',
    defaultPriority: 2,
  },
  {
    key: 'AGENT_DATA_NEW',
    label: 'Agent Data New',
    color: 'green',
    bgClass: 'bg-green-100',
    textClass: 'text-green-800',
    borderClass: 'border-green-300',
    badgeClass: 'bg-green-500',
    defaultPriority: 3,
  },
  {
    key: 'PROSPECT_PIPELINE_NEW',
    label: 'Prospect Pipeline New',
    color: 'orange',
    bgClass: 'bg-orange-100',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-300',
    badgeClass: 'bg-orange-500',
    defaultPriority: 4,
  },
];

const TASK_TYPE_MAP = TASK_TYPES.reduce((acc, t) => {
  acc[t.key] = t;
  return acc;
}, {});

module.exports = { TASK_TYPES, TASK_TYPE_MAP };
