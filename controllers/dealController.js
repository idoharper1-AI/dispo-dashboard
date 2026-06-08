const Deal = require('../models/Deal');
const Task = require('../models/Task');
const { generateTasksForDeal } = require('../services/workflowEngine');
const { TASK_TYPE_MAP } = require('../config/taskTypes');

async function getDeals(req, res) {
  try {
    const deals = await Deal.findActive();
    // Attach today's task summary per deal
    const enriched = await Promise.all(
      deals.map(async d => {
        const tasks = await Task.findByDeal(d.id);
        const todayTasks = tasks.filter(t => t.assigned_date?.toISOString?.().split('T')[0] === new Date().toISOString().split('T')[0]
          || t.assigned_date === new Date().toISOString().split('T')[0]);
        const total = todayTasks.length;
        const done = todayTasks.filter(t => t.status === 'done').length;
        return { ...d, taskSummary: { total, done, tasks: todayTasks } };
      })
    );
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getDeal(req, res) {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) return res.status(404).json({ error: 'Deal not found' });
    const tasks = await Task.findByDeal(deal.id);
    res.json({ ...deal, tasks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createDeal(req, res) {
  try {
    const { address, market } = req.body;
    if (!address) return res.status(400).json({ error: 'Address required' });
    const deal = await Deal.create({ address, market });
    const tasks = await generateTasksForDeal(deal.id, deal.day_number);
    res.status(201).json({ ...deal, tasks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateDeal(req, res) {
  try {
    const updated = await Deal.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Deal not found' });

    // If day_number changed, regenerate tasks for new day
    if (req.body.day_number !== undefined) {
      await generateTasksForDeal(updated.id, updated.day_number);
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getDeals, getDeal, createDeal, updateDeal };
