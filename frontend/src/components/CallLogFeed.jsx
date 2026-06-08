import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import TaskTypeBadge from './TaskTypeBadge';

const RESULT_STYLES = {
  answered:     'bg-blue-100 text-blue-700',
  no_answer:    'bg-gray-100 text-gray-600',
  interested:   'bg-green-100 text-green-700',
  not_relevant: 'bg-yellow-100 text-yellow-700',
  not_a_buyer:  'bg-red-100 text-red-700',
};

const RESULT_LABELS = {
  answered:     'Answered',
  no_answer:    'No Answer',
  interested:   'Interested ✅',
  not_relevant: 'Not Relevant',
  not_a_buyer:  'Not a Buyer',
};

export default function CallLogFeed({ refreshTrigger }) {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/calls?limit=20')
      .then(r => setCalls(r.data))
      .finally(() => setLoading(false));
  }, [refreshTrigger]);

  if (loading) return <p className="text-sm text-gray-400 text-center py-4">Loading…</p>;
  if (!calls.length) return <p className="text-sm text-gray-400 text-center py-8">No calls logged today yet.</p>;

  return (
    <div className="space-y-2">
      {calls.map(call => (
        <div key={call.id} className="flex items-start gap-3 px-4 py-3 bg-white rounded-xl border border-gray-200">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-gray-800 truncate">{call.address}</span>
              <TaskTypeBadge taskType={call.task_type} />
            </div>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {call.contact_name && <span className="text-xs text-gray-600">{call.contact_name}</span>}
              {call.contact_phone && <span className="text-xs text-gray-400">{call.contact_phone}</span>}
              {call.price_offered && <span className="text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">💰 Price offered</span>}
              {call.wants_visit && <span className="text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">🏠 Wants visit</span>}
            </div>
            {call.notes && <p className="text-xs text-gray-500 mt-1 truncate">{call.notes}</p>}
          </div>
          <div className="shrink-0 text-right">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${RESULT_STYLES[call.result] || 'bg-gray-100 text-gray-600'}`}>
              {RESULT_LABELS[call.result] || call.result}
            </span>
            <p className="text-xs text-gray-400 mt-1">
              {new Date(call.called_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
