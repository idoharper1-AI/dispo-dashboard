const Task = require('../models/Task');
const { unlockNextTask, reorderTasks, generateTasksForDeal } = require('../services/workflowEngine');
const Deal = require('../models/Deal');

async function getTodayTasks(req, res) {
  try {
    const tasks = await Task.findTodayForAll();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getDealTasks(req, res) {
  try {
    const tasks = await Task.findByDeal(req.params.dealId);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateTask(req, res) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Non-managers cannot update locked tasks unless manager_override
    if (req.user.role !== 'manager' && task.is_locked && !task.manager_override) {
      return res.status(403).json({ error: 'Task is locked' });
    }

    const updated = await Task.update(req.params.id, req.body);

    // If task just completed, unlock next
    if (req.body.status === 'done') {
      await unlockNextTask(req.params.id);
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function reorderDealTasks(req, res) {
  try {
    const { taskIds } = req.body;
    if (!Array.isArray(taskIds)) return res.status(400).json({ error: 'taskIds array required' });
    await reorderTasks(req.params.dealId, taskIds);
    const tasks = await Task.findByDeal(req.params.dealId);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function addTask(req, res) {
  try {
    const { task_type } = req.body;
    const dealId = req.params.dealId;
    if (!task_type) return res.status(400).json({ error: 'task_type required' });

    const existing = await Task.findByDeal(dealId);
    const maxPriority = existing.reduce((m, t) => Math.max(m, t.priority_order), 0);

    const task = await Task.create({
      deal_id: dealId,
      task_type,
      priority_order: maxPriority + 1,
      is_locked: existing.some(t => t.status !== 'done'), // locked if any pending tasks exist
    });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteTask(req, res) {
  try {
    await Task.delete(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getTodayTasks, getDealTasks, updateTask, reorderDealTasks, addTask, deleteTask };
