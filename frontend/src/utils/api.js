import axios from 'axios';
import { MOCK_DEALS, MOCK_TASKS_TODAY, MOCK_CALLS, MOCK_EOD } from './mockData';

// Set to false once you have a real backend connected
export const DEMO_MODE = false;

// ── Demo intercept ──────────────────────────────────────────────────────────
const mockHandlers = [
  { method: 'get',   url: /\/deals$/,                  handler: () => MOCK_DEALS },
  { method: 'get',   url: /\/deals\/\d+$/,             handler: (url) => MOCK_DEALS.find(d => d.id === parseInt(url.split('/').pop())) },
  { method: 'post',  url: /\/deals$/,                  handler: (_, body) => ({ id: Date.now(), ...body, status: 'active', day_number: 1, taskSummary: { total: 0, done: 0, tasks: [] } }) },
  { method: 'patch', url: /\/deals\/\d+$/,             handler: (url, body) => ({ ...MOCK_DEALS.find(d => d.id === parseInt(url.split('/').pop())), ...body }) },
  { method: 'get',   url: /\/tasks\/today/,            handler: () => MOCK_TASKS_TODAY },
  { method: 'patch', url: /\/tasks\/\d+$/,             handler: (url, body) => ({ id: parseInt(url.split('/').pop()), ...body }) },
  { method: 'delete',url: /\/tasks\/\d+$/,             handler: () => ({ ok: true }) },
  { method: 'post',  url: /\/deals\/\d+\/tasks$/,      handler: (_, body) => ({ id: Date.now(), ...body, status: 'pending', is_locked: true }) },
  { method: 'put',   url: /\/deals\/\d+\/tasks\/reorder/, handler: () => MOCK_TASKS_TODAY },
  { method: 'get',   url: /\/calls$/,                  handler: () => MOCK_CALLS },
  { method: 'post',  url: /\/calls$/,                  handler: (_, body) => ({ id: Date.now(), ...body, called_at: new Date().toISOString() }) },
  { method: 'get',   url: /\/calls\/eod-summary/,      handler: () => MOCK_EOD },
  { method: 'post',  url: /\/calls\/eod-summary\/send/,handler: () => ({ ok: true }) },
  { method: 'get',   url: /\/calls\/task\/\d+/,        handler: () => MOCK_CALLS.slice(0, 2) },
];

function mockRequest(method, url, body) {
  const path = url.replace('/api', '');
  const handler = mockHandlers.find(h => h.method === method && h.url.test(path));
  const data = handler ? handler.handler(path, body) : {};
  return new Promise(resolve => setTimeout(() => resolve({ data }), 120));
}

// ── Real axios instance ─────────────────────────────────────────────────────
const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Exported wrapper ────────────────────────────────────────────────────────
const client = {
  get:    (url, cfg) => DEMO_MODE ? mockRequest('get', url)          : api.get(url, cfg),
  post:   (url, body) => DEMO_MODE ? mockRequest('post', url, body)  : api.post(url, body),
  patch:  (url, body) => DEMO_MODE ? mockRequest('patch', url, body) : api.patch(url, body),
  put:    (url, body) => DEMO_MODE ? mockRequest('put', url, body)   : api.put(url, body),
  delete: (url)       => DEMO_MODE ? mockRequest('delete', url)      : api.delete(url),
};

export default client;
