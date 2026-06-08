/**
 * slackService.js – All Slack notifications go through this file.
 * Uses Slack Incoming Webhooks (no SDK needed).
 *
 * To add a new notification type: add a new function below.
 * To change message format: edit the buildXxxBlocks() helper functions.
 * ENV required: SLACK_WEBHOOK_URL
 */

const axios = require('axios');

async function send(payload) {
  if (!process.env.SLACK_WEBHOOK_URL) {
    console.log('[Slack] No webhook configured. Would have sent:', JSON.stringify(payload).slice(0, 200));
    return;
  }
  try {
    await axios.post(process.env.SLACK_WEBHOOK_URL, payload);
  } catch (err) {
    console.error('[Slack] send error:', err.response?.data || err.message);
  }
}

/**
 * 🔥 Hot lead alert – sent when a call is logged as Interested, Price Offered, or Wants Visit.
 */
async function sendHotLeadAlert({ address, contactName, contactPhone, result, notes, priceOffered, wantsVisit }) {
  const flags = [
    priceOffered && '💰 Price was offered',
    wantsVisit && '🏠 Buyer wants to visit',
  ].filter(Boolean);

  const payload = {
    text: `🔥 Hot Lead Alert – ${address}`,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: '🔥 Hot Lead Alert' },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*Deal:*\n${address}` },
          { type: 'mrkdwn', text: `*Contact:*\n${contactName || 'Unknown'} ${contactPhone ? `(${contactPhone})` : ''}` },
          { type: 'mrkdwn', text: `*Result:*\n${formatResult(result)}` },
          { type: 'mrkdwn', text: `*Logged in GHL:*\n✓` },
        ],
      },
      flags.length
        ? { type: 'section', text: { type: 'mrkdwn', text: flags.join(' | ') } }
        : null,
      notes
        ? { type: 'section', text: { type: 'mrkdwn', text: `*Notes:*\n${notes}` } }
        : null,
    ].filter(Boolean),
  };

  await send(payload);
}

/**
 * 📋 EOD Summary – sent at end of VA shift or manually by manager.
 */
async function sendEODSummary({ date, totalCalls, answered, hotLeads, noAnswer, notABuyer, dealsNeedingAttention }) {
  const payload = {
    text: `📋 VA End of Shift Summary – ${date}`,
    blocks: [
      {
        type: 'header',
        text: { type: 'plain_text', text: `📋 VA End of Shift Summary – ${date}` },
      },
      {
        type: 'section',
        fields: [
          { type: 'mrkdwn', text: `*📞 Calls Made:*\n${totalCalls}` },
          { type: 'mrkdwn', text: `*✅ Answered:*\n${answered}` },
          { type: 'mrkdwn', text: `*🔕 No Answer:*\n${noAnswer}` },
          { type: 'mrkdwn', text: `*🔥 Hot Leads:*\n${hotLeads}` },
          { type: 'mrkdwn', text: `*🚫 Not a Buyer:*\n${notABuyer}` },
        ],
      },
      dealsNeedingAttention?.length
        ? {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*⚠️ Deals Needing Attention:*\n${dealsNeedingAttention.map(d => `• ${d.address}`).join('\n')}`,
            },
          }
        : null,
    ].filter(Boolean),
  };

  await send(payload);
}

function formatResult(result) {
  const map = {
    answered: 'Answered',
    no_answer: 'No Answer',
    interested: 'Interested ✅',
    not_relevant: 'Not Relevant',
    not_a_buyer: 'Not a Buyer',
  };
  return map[result] || result;
}

module.exports = { sendHotLeadAlert, sendEODSummary };
