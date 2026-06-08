export const MOCK_DEALS = [
  {
    id: 1,
    address: '1234 Elm Street, Phoenix, AZ 85001',
    market: 'Phoenix',
    status: 'active',
    day_number: 1,
    taskSummary: {
      total: 2,
      done: 0,
      tasks: [
        { id: 1, deal_id: 1, task_type: 'ARTEMIS_MODE', address: '1234 Elm Street, Phoenix, AZ 85001', day_number: 1, priority_order: 1, status: 'in_progress', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 2, deal_id: 1, task_type: 'AI_LEAD_BOARD', address: '1234 Elm Street, Phoenix, AZ 85001', day_number: 1, priority_order: 2, status: 'pending', is_locked: true, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
      ],
    },
  },
  {
    id: 2,
    address: '5678 Oak Ave, Scottsdale, AZ 85260',
    market: 'Scottsdale',
    status: 'active',
    day_number: 3,
    taskSummary: {
      total: 5,
      done: 2,
      tasks: [
        { id: 3, deal_id: 2, task_type: 'DISPO_DATA_CAMPAIGN', address: '5678 Oak Ave, Scottsdale, AZ 85260', day_number: 3, priority_order: 1, status: 'done', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 4, deal_id: 2, task_type: 'AGENT_DATA_NEW', address: '5678 Oak Ave, Scottsdale, AZ 85260', day_number: 3, priority_order: 2, status: 'done', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 5, deal_id: 2, task_type: 'ARTEMIS_MODE', address: '5678 Oak Ave, Scottsdale, AZ 85260', day_number: 3, priority_order: 3, status: 'in_progress', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 6, deal_id: 2, task_type: 'PROSPECT_PIPELINE_NEW', address: '5678 Oak Ave, Scottsdale, AZ 85260', day_number: 3, priority_order: 4, status: 'pending', is_locked: true, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 7, deal_id: 2, task_type: 'AI_LEAD_BOARD', address: '5678 Oak Ave, Scottsdale, AZ 85260', day_number: 3, priority_order: 5, status: 'pending', is_locked: true, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
      ],
    },
  },
  {
    id: 3,
    address: '910 Cactus Rd, Tempe, AZ 85281',
    market: 'Tempe',
    status: 'active',
    day_number: 5,
    taskSummary: {
      total: 5,
      done: 5,
      tasks: [
        { id: 8,  deal_id: 3, task_type: 'DISPO_DATA_CAMPAIGN',   address: '910 Cactus Rd, Tempe, AZ 85281', day_number: 5, priority_order: 1, status: 'done', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 9,  deal_id: 3, task_type: 'AGENT_DATA_NEW',         address: '910 Cactus Rd, Tempe, AZ 85281', day_number: 5, priority_order: 2, status: 'done', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 10, deal_id: 3, task_type: 'ARTEMIS_MODE',           address: '910 Cactus Rd, Tempe, AZ 85281', day_number: 5, priority_order: 3, status: 'done', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 11, deal_id: 3, task_type: 'PROSPECT_PIPELINE_NEW',  address: '910 Cactus Rd, Tempe, AZ 85281', day_number: 5, priority_order: 4, status: 'done', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
        { id: 12, deal_id: 3, task_type: 'AI_LEAD_BOARD',          address: '910 Cactus Rd, Tempe, AZ 85281', day_number: 5, priority_order: 5, status: 'done', is_locked: false, manager_override: false, assigned_date: new Date().toISOString().split('T')[0] },
      ],
    },
  },
];

export const MOCK_TASKS_TODAY = [
  { id: 1, deal_id: 1, task_type: 'ARTEMIS_MODE',        address: '1234 Elm Street, Phoenix, AZ 85001',  day_number: 1, priority_order: 1, status: 'in_progress', is_locked: false, manager_override: false },
  { id: 2, deal_id: 1, task_type: 'AI_LEAD_BOARD',       address: '1234 Elm Street, Phoenix, AZ 85001',  day_number: 1, priority_order: 2, status: 'pending',     is_locked: true,  manager_override: false },
  { id: 5, deal_id: 2, task_type: 'ARTEMIS_MODE',        address: '5678 Oak Ave, Scottsdale, AZ 85260',  day_number: 3, priority_order: 3, status: 'in_progress', is_locked: false, manager_override: false },
  { id: 6, deal_id: 2, task_type: 'PROSPECT_PIPELINE_NEW', address: '5678 Oak Ave, Scottsdale, AZ 85260', day_number: 3, priority_order: 4, status: 'pending',    is_locked: true,  manager_override: false },
];

export const MOCK_CALLS = [
  { id: 1, task_id: 5, task_type: 'ARTEMIS_MODE',       address: '5678 Oak Ave, Scottsdale, AZ 85260', result: 'interested',   contact_name: 'James Rivera',  contact_phone: '(602) 555-0182', price_offered: true,  wants_visit: false, notes: 'Very motivated, wants to sell fast', called_at: new Date(Date.now() - 1000*60*12).toISOString() },
  { id: 2, task_id: 3, task_type: 'DISPO_DATA_CAMPAIGN', address: '5678 Oak Ave, Scottsdale, AZ 85260', result: 'no_answer',    contact_name: 'Sarah Chen',    contact_phone: '(480) 555-0341', price_offered: false, wants_visit: false, notes: '', called_at: new Date(Date.now() - 1000*60*28).toISOString() },
  { id: 3, task_id: 3, task_type: 'DISPO_DATA_CAMPAIGN', address: '5678 Oak Ave, Scottsdale, AZ 85260', result: 'not_a_buyer',  contact_name: 'Mike Torres',   contact_phone: '(602) 555-0770', price_offered: false, wants_visit: false, notes: 'Already sold their portfolio', called_at: new Date(Date.now() - 1000*60*45).toISOString() },
  { id: 4, task_id: 4, task_type: 'AGENT_DATA_NEW',      address: '5678 Oak Ave, Scottsdale, AZ 85260', result: 'answered',     contact_name: 'Lisa Park',     contact_phone: '(480) 555-0924', price_offered: false, wants_visit: true,  notes: 'Wants to schedule a walkthrough next week', called_at: new Date(Date.now() - 1000*60*60).toISOString() },
  { id: 5, task_id: 4, task_type: 'AGENT_DATA_NEW',      address: '5678 Oak Ave, Scottsdale, AZ 85260', result: 'not_relevant', contact_name: 'David Kim',     contact_phone: '(602) 555-0213', price_offered: false, wants_visit: false, notes: 'Only buys commercial', called_at: new Date(Date.now() - 1000*60*75).toISOString() },
];

export const MOCK_EOD = {
  date: new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
  totalCalls: 14,
  answered: 8,
  noAnswer: 4,
  hotLeads: 3,
  notABuyer: 2,
  interested: 3,
  priceOffered: 2,
  wantsVisit: 1,
  dealsNeedingAttention: [
    { id: 2, address: '5678 Oak Ave, Scottsdale, AZ 85260' },
    { id: 1, address: '1234 Elm Street, Phoenix, AZ 85001' },
  ],
};
