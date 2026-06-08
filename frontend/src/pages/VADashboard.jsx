import React, { useEffect, useState, useCallback } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TaskCard from '../components/TaskCard';
import EODSummaryCard from '../components/EODSummaryCard';
import FilloutEmbed from '../components/FilloutEmbed';
import api from '../utils/api';

const NAV_LINKS = [
  { to: '/va', end: true, icon: '📋', label: 'My Tasks' },
  { to: '/va/eod', icon: '📊', label: 'EOD Summary' },
  { to: '/va/leads', icon: '📝', label: 'Leads Form' },
];

function TasksView() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(() => {
    api.get('/tasks/today')
      .then(r => setTasks(r.data))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load, refreshKey]);

  async function handleStatusChange(taskId, status) {
    await api.patch(`/tasks/${taskId}`, { status });
    setRefreshKey(k => k + 1);
  }

  if (loading) return <div className="p-8 text-gray-400">Loading your tasks…</div>;

  const pending = tasks.filter(t => t.status !== 'done');
  const done = tasks.filter(t => t.status === 'done');
  const progress = tasks.length > 0 ? Math.round((done.length / tasks.length) * 100) : 0;

  return (
    <div className="p-4 md:p-6">
      {/* Day header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Today's Tasks</h1>
        <p className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-sm font-semibold text-gray-700">{progress}%</span>
        </div>
        <p className="text-xs text-gray-400 mt-1">{done.length} of {tasks.length} tasks complete</p>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🎉</p>
          <p className="font-medium">No tasks for today</p>
          <p className="text-sm">Check back tomorrow</p>
        </div>
      ) : (
        <>
          {/* Active tasks */}
          {pending.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Active Queue ({pending.length})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pending.map(task => (
                  <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />
                ))}
              </div>
            </div>
          )}

          {/* Done tasks */}
          {done.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Completed ({done.length})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 opacity-60">
                {done.map(task => (
                  <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function EODView() {
  return (
    <div className="p-4 md:p-6">
      <h1 className="text-xl font-bold text-gray-900 mb-2">End of Day Summary</h1>
      <p className="text-sm text-gray-500 mb-6">Your performance today</p>
      <EODSummaryCard />
    </div>
  );
}

export default function VADashboard() {
  return (
    <div className="flex min-h-screen">
      <Sidebar links={NAV_LINKS} />
      <main className="flex-1 overflow-auto bg-gray-50">
        <Routes>
          <Route index element={<TasksView />} />
          <Route path="eod" element={<EODView />} />
          <Route path="leads" element={
            <div className="p-4 md:p-6 h-full flex flex-col">
              <h1 className="text-xl font-bold text-gray-900 mb-1">Leads Form</h1>
              <p className="text-sm text-gray-500 mb-4">Submit Investorlift leads</p>
              <FilloutEmbed />
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
}
