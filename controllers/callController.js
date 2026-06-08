const Call = require('../models/Call');
const Task = require('../models/Task');
const ghlService = require('../services/ghlService');
const slackService = require('../services/slackService');

const HOT_RESULTS = new Set(['interested']);

async function logCall(req, res) {
  try {
    const { task_id, ghl_contact_id, result, notes, price_offered, wants_visit, contact_name, contact_phone } = req.body;

    if (!task_id || !result) return res.status(400).json({ error: 'task_id and result required' });

    const task = await Task.findById(task_id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Save call to DB
    const call = await Call.create({ task_id, ghl_contact_id, result, notes, price_offered, wants_visit, contact_name, contact_phone });

    // Update task to in_progress if still pending
    if (task.status === 'pending') {
      await Task.update(task_id, { status: 'in_progress' });
    }

    // GHL: update contact (fire-and-forget)
    if (ghl_contact_id) {
      ghlService.updateContactAfterCall(ghl_contact_id, { result, notes, calledAt: call.called_at }).catch(() => {});

      if (result === 'not_a_buyer') {
        ghlService.moveContactToNotABuyer(ghl_contact_id, null).catch(() => {});
      }
      if (result === 'not_relevant') {
        ghlService.addTagToContact(ghl_contact_id, 'Not Relevant').catch(() => {});
      }
    }

    // Slack: send hot lead alert if applicable
    const isHot = HOT_RESULTS.has(result) || price_offered || wants_visit;
    if (isHot) {
      slackService.sendHotLeadAlert({
        address: task.address,
        contactName: contact_name,
        contactPhone: contact_phone,
        result,
        notes,
        priceOffered: price_offered,
        wantsVisit: wants_visit,
      }).catch(() => {});
    }

    res.status(201).json(call);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getRecentCalls(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const calls = await Call.findRecent(limit);
    res.json(calls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getTaskCalls(req, res) {
  try {
    const calls = await Call.findByTask(req.params.taskId);
    res.json(calls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getEODSummary(req, res) {
  try {
    const stats = await Call.todaySummary();
    const hotDeals = await Call.todayHotLeadDeals();
    const date = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    res.json({
      date,
      totalCalls: parseInt(stats.total_calls) || 0,
      answered: parseInt(stats.answered) || 0,
      interested: parseInt(stats.interested) || 0,
      priceOffered: parseInt(stats.price_offered) || 0,
      wantsVisit: parseInt(stats.wants_visit) || 0,
      notABuyer: parseInt(stats.not_a_buyer) || 0,
      noAnswer: parseInt(stats.no_answer) || 0,
      hotLeads: parseInt(stats.interested) || 0,
      dealsNeedingAttention: hotDeals,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function sendEODToSlack(req, res) {
  try {
    const stats = await Call.todaySummary();
    const hotDeals = await Call.todayHotLeadDeals();
    const date = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    await slackService.sendEODSummary({
      date,
      totalCalls: parseInt(stats.total_calls) || 0,
      answered: parseInt(stats.answered) || 0,
      hotLeads: parseInt(stats.interested) || 0,
      noAnswer: parseInt(stats.no_answer) || 0,
      notABuyer: parseInt(stats.not_a_buyer) || 0,
      dealsNeedingAttention: hotDeals,
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { logCall, getRecentCalls, getTaskCalls, getEODSummary, sendEODToSlack };
