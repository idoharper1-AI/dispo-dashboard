import React, { useEffect, useState, useCallback } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Sidebar from '../components/Sidebar';
import DealCard from '../components/DealCard';
import CallLogFeed from '../components/CallLogFeed';
import EODSummaryCard from '../components/EODSummaryCard';
import FilloutEmbed from '../components/FilloutEmbed';
import api from '../utils/api';

const NAV_LINKS = [
  { to: '/manager', end: true, icon: '🏠', label: 'Deals' },
  { to: '/manager/calls', icon: '📞', label: 'Call Log' },
  { to: '/manager/eod', icon: '📋', label: 'EOD Summary' },
  { to: '/manager/leads', icon: '📝', label: 'Leads Form' },
];

// Sortable wrapper for deal cards
function SortableDealCard({ deal, onRefresh }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: deal.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <DealCard deal={deal} onRefresh={onRefresh} />
    </div>
  );
}

function DealsView() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewDeal, setShowNewDeal] = useState(false);
  const [newAddress, setNewAddress] = useState('');
  const [newMarket, setNewMarket] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const load = useCallback(() => {
    api.get('/deals').then(r => { setDeals(r.data); setLoading(false); });
  }, []);

  useEffect(() => { load(); }, [load]);

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = deals.findIndex(d => d.id === active.id);
    const newIndex = deals.findIndex(d => d.id === over.id);
    setDeals(arrayMove(deals, oldIndex, newIndex));
  }

  async function handleCreateDeal(e) {
    e.preventDefault();
    if (!newAddress) return;
    await api.post('/deals', { address: newAddress, market: newMarket });
    setShowNewDeal(false);
    setNewAddress('');
    setNewMarket('');
    load();
  }

  if (loading) return <div className="p-8 text-gray-400">Loading deals…</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Active Deals</h1>
          <p className="text-sm text-gray-500">{deals.length} deals · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <button
          onClick={() => setShowNewDeal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + New Deal
        </button>
      </div>

      {showNewDeal && (
        <form onSubmit={handleCreateDeal} className="bg-white border border-gray-200 rounded-xl p-5 mb-4 shadow-sm space-y-3">
          <h3 className="font-semibold text-gray-800 text-sm">Add New Deal</h3>
          <input
            type="text"
            value={newAddress}
            onChange={e => setNewAddress(e.target.value)}
            required
            placeholder="Property address *"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            value={newMarket}
            onChange={e => setNewMarket(e.target.value)}
            placeholder="Market (e.g. Phoenix)"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex gap-3">
            <button type="submit" className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">Create Deal</button>
            <button type="button" onClick={() => setShowNewDeal(false)} className="border border-gray-300 text-gray-600 text-sm px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
          </div>
        </form>
      )}

      {deals.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🏠</p>
          <p className="font-medium">No active deals</p>
          <p className="text-sm">Add your first deal to get started</p>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={deals.map(d => d.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {deals.map(deal => (
                <SortableDealCard key={deal.id} deal={deal} onRefresh={load} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function CallsView() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-gray-900 mb-2">Call Log</h1>
      <p className="text-sm text-gray-500 mb-6">Last 20 calls across all deals</p>
      <CallLogFeed refreshTrigger={Date.now()} />
    </div>
  );
}

function EODView() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold text-gray-900 mb-2">End of Day Summary</h1>
      <p className="text-sm text-gray-500 mb-6">Today's performance overview</p>
      <EODSummaryCard />
    </div>
  );
}

export default function ManagerDashboard() {
  return (
    <div className="flex min-h-screen">
      <Sidebar links={NAV_LINKS} />
      <main className="flex-1 overflow-auto bg-gray-50">
        <Routes>
          <Route index element={<DealsView />} />
          <Route path="calls" element={<CallsView />} />
          <Route path="eod" element={<EODView />} />
          <Route path="leads" element={
            <div className="p-6 h-full flex flex-col">
              <h1 className="text-xl font-bold text-gray-900 mb-1">Leads Form</h1>
              <p className="text-sm text-gray-500 mb-4">Investorlift lead submission</p>
              <FilloutEmbed />
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
}
