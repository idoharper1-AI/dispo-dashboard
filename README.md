# Go Cash Homes – VA Management Dashboard

A full-stack dashboard for managing VA calling workflows in real estate wholesaling.

---

## Tech Stack

- **Backend**: Node.js / Express
- **Frontend**: React + Tailwind CSS (Vite)
- **Database**: PostgreSQL
- **Deploy**: Railway
- **Auth**: JWT (2 users: manager + VA)

---

## Local Development

### 1. Install dependencies

```bash
# Backend
npm install

# Frontend
cd frontend && npm install && cd ..
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your values
```

Required env vars:
| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Random secret string (min 32 chars) |
| `GHL_API_KEY` | GoHighLevel API key |
| `GHL_LOCATION_ID` | GHL location ID (prefilled) |
| `SLACK_WEBHOOK_URL` | Slack incoming webhook URL |
| `PORT` | Server port (default: 3000) |

### 3. Run database migration + seed

```bash
npm run migrate   # creates all tables
npm run seed      # creates 2 users + 2 sample deals
```

### 4. Start dev servers

```bash
# Terminal 1 – backend
npm run dev

# Terminal 2 – frontend
cd frontend && npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://localhost:3000

### Default credentials

| Role | Email | Password |
|---|---|---|
| Manager (Ido) | ido@gocashhomes.com | manager123 |
| VA | va@gocashhomes.com | va123 |

---

## Deploy to Railway

### Prerequisites
- [Railway CLI](https://docs.railway.app/develop/cli): `npm i -g @railway/cli`
- A Railway project with a PostgreSQL plugin added

### Steps

**1. Create Railway project**
```bash
railway login
railway init
```

**2. Add PostgreSQL database**

In the Railway dashboard → your project → "+ New" → "Database" → "PostgreSQL"

**3. Set environment variables**

In Railway dashboard → your service → "Variables", add:
```
JWT_SECRET=<long random string>
GHL_API_KEY=<your GHL API key>
GHL_LOCATION_ID=U5AXNsdY7BZXYvlnowvR
SLACK_WEBHOOK_URL=<your Slack webhook>
NODE_ENV=production
```

`DATABASE_URL` is auto-injected by Railway's PostgreSQL plugin.

**4. Deploy**
```bash
railway up
```

Or connect your GitHub repo in the Railway dashboard for automatic deploys on push.

**5. Run migrations on Railway**
```bash
railway run npm run migrate
railway run npm run seed
```

**6. Open your app**
```bash
railway open
```

---

## Architecture

```
go-cash-homes/
├── server.js                    # Express app entry point
├── config/
│   ├── taskTypes.js             # ← Add new task types here
│   └── workflowRules.js         # ← Change daily workflow order here
├── routes/                      # API endpoint definitions
├── controllers/                 # Thin request handlers
├── services/
│   ├── workflowEngine.js        # ← ALL workflow/priority logic here
│   ├── ghlService.js            # ← ALL GHL API calls here
│   ├── slackService.js          # ← ALL Slack messages here
│   └── scheduler.js             # Cron jobs (midnight day increment)
├── models/                      # DB query functions
├── middleware/                  # JWT auth
├── scripts/
│   ├── migrate.js               # Creates DB tables
│   └── seed.js                  # Seed data
└── frontend/
    └── src/
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── ManagerDashboard.jsx
        │   └── VADashboard.jsx
        ├── components/          # One component per file
        ├── context/             # AuthContext
        └── utils/               # api.js, taskColors.js
```

### Key design rules
- **All workflow logic** → `services/workflowEngine.js` only
- **All GHL API calls** → `services/ghlService.js` only
- **All Slack messages** → `services/slackService.js` only
- **Add a task type** → edit `config/taskTypes.js` + `frontend/src/utils/taskColors.js` (one object each)
- **Change workflow order** → edit arrays in `config/workflowRules.js` only

---

## GHL Integration Notes

After deploying, you need to configure GHL pipeline stage IDs. Find them by calling:

```
GET https://services.leadconnectorhq.com/opportunities/pipelines?locationId=U5AXNsdY7BZXYvlnowvR
Authorization: Bearer {GHL_API_KEY}
Version: 2021-07-28
```

Then add the stage IDs as env vars:
```
GHL_STAGE_NOT_A_BUYER=<stage id>
GHL_STAGE_PROSPECT_NEW=<stage id>
GHL_STAGE_DISPO_CAMPAIGN=<stage id>
GHL_STAGE_AGENT_DATA=<stage id>
```

If `GHL_API_KEY` is not set, GHL calls are silently skipped (no crash).

---

## Slack Webhook Setup

1. Go to https://api.slack.com/apps → Create New App → "From scratch"
2. Enable "Incoming Webhooks"
3. Add webhook to your desired channel
4. Copy the URL → set as `SLACK_WEBHOOK_URL` env var

Hot lead alerts fire automatically when a call is logged as:
- Result: Interested
- Price offered: toggled on
- Wants visit: toggled on

---

## Changing the Workflow

**To change task priority order:**
Edit the arrays in `config/workflowRules.js`:
```js
day1:    ['ARTEMIS_MODE', 'AI_LEAD_BOARD'],
day2plus: ['DISPO_DATA_CAMPAIGN', 'AGENT_DATA_NEW', ...],
```

**To add a new task type:**
1. Add to `config/taskTypes.js`:
```js
{ key: 'NEW_TYPE', label: 'New Type', color: 'teal', ... defaultPriority: 6 }
```
2. Add to `frontend/src/utils/taskColors.js`:
```js
NEW_TYPE: { label: 'New Type', bg: 'bg-teal-100', text: 'text-teal-800', ... }
```
3. Add `'NEW_TYPE'` to the DB enum in `scripts/migrate.js` and run a migration.
# dispo-dashboard
