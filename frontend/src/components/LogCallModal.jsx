import React, { useState } from 'react';
import api from '../utils/api';

const RESULTS = [
  { value: 'answered',    label: 'Answered',      color: 'bg-blue-50 border-blue-300 text-blue-700' },
  { value: 'no_answer',   label: 'No Answer',     color: 'bg-gray-50 border-gray-300 text-gray-600' },
  { value: 'interested',  label: 'Interested ✅',  color: 'bg-green-50 border-green-400 text-green-700' },
  { value: 'not_relevant',label: 'Not Relevant',  color: 'bg-yellow-50 border-yellow-300 text-yellow-700' },
  { value: 'not_a_buyer', label: 'Not a Buyer',   color: 'bg-red-50 border-red-300 text-red-700' },
];

export default function LogCallModal({ task, onClose, onSaved }) {
  const [result, setResult] = useState('');
  const [notes, setNotes] = useState('');
  const [priceOffered, setPriceOffered] = useState(false);
  const [wantsVisit, setWantsVisit] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [ghlContactId, setGhlContactId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!result) { setError('Select a call result'); return; }
    setSaving(true);
    setError('');
    try {
      await api.post('/calls', {
        task_id: task.id,
        ghl_contact_id: ghlContactId || undefined,
        result,
        notes,
        price_offered: priceOffered,
        wants_visit: wantsVisit,
        contact_name: contactName,
        contact_phone: contactPhone,
      });
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-800">Log Call</h2>
          <p className="text-sm text-gray-500 mt-0.5 truncate">{task.address}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg border border-red-200">{error}</div>}

          {/* Contact info */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Contact Name</label>
              <input
                type="text"
                value={contactName}
                onChange={e => setContactName(e.target.value)}
                placeholder="John Smith"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
              <input
                type="tel"
                value={contactPhone}
                onChange={e => setContactPhone(e.target.value)}
                placeholder="(555) 000-0000"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">GHL Contact ID <span className="text-gray-400">(optional)</span></label>
            <input
              type="text"
              value={ghlContactId}
              onChange={e => setGhlContactId(e.target.value)}
              placeholder="GHL contact ID"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Result selection */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-2">Call Result *</label>
            <div className="grid grid-cols-1 gap-2">
              {RESULTS.map(r => (
                <label
                  key={r.value}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-all ${
                    result === r.value ? r.color + ' font-semibold' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="result"
                    value={r.value}
                    checked={result === r.value}
                    onChange={() => setResult(r.value)}
                    className="sr-only"
                  />
                  {result === r.value ? '●' : '○'} {r.label}
                </label>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <div
                onClick={() => setPriceOffered(!priceOffered)}
                className={`w-10 h-5 rounded-full transition-colors relative ${priceOffered ? 'bg-indigo-600' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${priceOffered ? 'left-5' : 'left-0.5'}`} />
              </div>
              <span className="text-sm text-gray-700">💰 Price offered</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <div
                onClick={() => setWantsVisit(!wantsVisit)}
                className={`w-10 h-5 rounded-full transition-colors relative ${wantsVisit ? 'bg-indigo-600' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${wantsVisit ? 'left-5' : 'left-0.5'}`} />
              </div>
              <span className="text-sm text-gray-700">🏠 Wants visit</span>
            </label>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              placeholder="Additional notes…"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              {saving ? 'Saving…' : 'Save Call'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
