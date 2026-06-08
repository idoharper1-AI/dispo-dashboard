import React, { useEffect, useState } from 'react';
import api from '../utils/api';

export default function EODSummaryCard() {
  const [summary, setSummary] = useState(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    api.get('/calls/eod-summary').then(r => setSummary(r.data));
  }, []);

  async function handleSendToSlack() {
    setSending(true);
    try {
      await api.post('/calls/eod-summary/send');
      setSent(true);
      setTimeout(() => setSent(false), 3000);
    } finally {
      setSending(false);
    }
  }

  if (!summary) return null;

  const stats = [
    { icon: '📞', label: 'Calls Made', value: summary.totalCalls },
    { icon: '✅', label: 'Answered', value: summary.answered },
    { icon: '🔕', label: 'No Answer', value: summary.noAnswer },
    { icon: '🔥', label: 'Hot Leads', value: summary.hotLeads },
    { icon: '🚫', label: 'Not a Buyer', value: summary.notABuyer },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-800">EOD Summary</h3>
          <p className="text-xs text-gray-500">{summary.date}</p>
        </div>
        <button
          onClick={handleSendToSlack}
          disabled={sending}
          className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
            sent ? 'bg-green-100 text-green-700' : 'bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50'
          }`}
        >
          {sent ? '✓ Sent!' : sending ? 'Sending…' : '📤 Send to Slack'}
        </button>
      </div>

      <div className="grid grid-cols-5 gap-3">
        {stats.map(s => (
          <div key={s.label} className="text-center">
            <p className="text-2xl font-bold text-gray-800">{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.icon} {s.label}</p>
          </div>
        ))}
      </div>

      {summary.dealsNeedingAttention?.length > 0 && (
        <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
          <p className="text-xs font-semibold text-amber-700 mb-1.5">⚠️ Deals Needing Attention</p>
          <ul className="space-y-0.5">
            {summary.dealsNeedingAttention.map(d => (
              <li key={d.id} className="text-xs text-amber-700">• {d.address}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
