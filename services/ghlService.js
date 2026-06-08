/**
 * ghlService.js – All GoHighLevel API v2 calls go through this file.
 * Base URL: https://services.leadconnectorhq.com
 * Auth: Authorization: Bearer {GHL_API_KEY}
 *
 * To update GHL integration: edit only this file.
 * ENV required: GHL_API_KEY, GHL_LOCATION_ID
 *
 * GHL Pipeline stage IDs must be configured in GHL_PIPELINE_STAGES below.
 * Find them via GET /opportunities/pipelines?locationId={id}
 */

const axios = require('axios');

const BASE_URL = 'https://services.leadconnectorhq.com';

function getHeaders() {
  return {
    Authorization: `Bearer ${process.env.GHL_API_KEY}`,
    'Content-Type': 'application/json',
    Version: '2021-07-28',
  };
}

// Configure these with actual GHL pipeline stage IDs from your account
const GHL_PIPELINE_STAGES = {
  NOT_A_BUYER: process.env.GHL_STAGE_NOT_A_BUYER || '',
  PROSPECT_NEW: process.env.GHL_STAGE_PROSPECT_NEW || '',
  DISPO_CAMPAIGN: process.env.GHL_STAGE_DISPO_CAMPAIGN || '',
  AGENT_DATA: process.env.GHL_STAGE_AGENT_DATA || '',
};

/**
 * Fetch contacts for a given pipeline stage (used to populate task lead lists).
 */
async function getContactsByPipelineStage(stageId, limit = 100) {
  if (!process.env.GHL_API_KEY) return { contacts: [], mock: true };
  try {
    const { data } = await axios.get(`${BASE_URL}/contacts/`, {
      headers: getHeaders(),
      params: {
        locationId: process.env.GHL_LOCATION_ID,
        query: stageId,
        limit,
      },
    });
    return data;
  } catch (err) {
    console.error('[GHL] getContactsByPipelineStage error:', err.response?.data || err.message);
    throw new Error('GHL API error: ' + (err.response?.data?.message || err.message));
  }
}

/**
 * Get a single contact by ID.
 */
async function getContact(contactId) {
  if (!process.env.GHL_API_KEY) return null;
  try {
    const { data } = await axios.get(`${BASE_URL}/contacts/${contactId}`, {
      headers: getHeaders(),
    });
    return data.contact;
  } catch (err) {
    console.error('[GHL] getContact error:', err.response?.data || err.message);
    throw new Error('GHL API error: ' + (err.response?.data?.message || err.message));
  }
}

/**
 * Update a contact after a call is logged.
 * Sets call_result custom field, last_called_date, and notes.
 */
async function updateContactAfterCall(contactId, { result, notes, calledAt }) {
  if (!process.env.GHL_API_KEY) return null;
  try {
    const { data } = await axios.put(
      `${BASE_URL}/contacts/${contactId}`,
      {
        customFields: [
          { key: 'call_result', field_value: result },
          { key: 'last_called_date', field_value: calledAt || new Date().toISOString() },
          { key: 'call_notes', field_value: notes || '' },
        ],
      },
      { headers: getHeaders() }
    );
    return data.contact;
  } catch (err) {
    console.error('[GHL] updateContactAfterCall error:', err.response?.data || err.message);
    // Non-fatal: log but don't crash the call log
    return null;
  }
}

/**
 * Move a contact to the "Not a Buyer" pipeline stage.
 */
async function moveContactToNotABuyer(contactId, opportunityId) {
  if (!process.env.GHL_API_KEY || !GHL_PIPELINE_STAGES.NOT_A_BUYER) return null;
  try {
    const { data } = await axios.put(
      `${BASE_URL}/opportunities/${opportunityId}`,
      { stageId: GHL_PIPELINE_STAGES.NOT_A_BUYER },
      { headers: getHeaders() }
    );
    return data;
  } catch (err) {
    console.error('[GHL] moveContactToNotABuyer error:', err.response?.data || err.message);
    return null;
  }
}

/**
 * Add a tag to a contact (used for "Not Relevant").
 */
async function addTagToContact(contactId, tag) {
  if (!process.env.GHL_API_KEY) return null;
  try {
    const contact = await getContact(contactId);
    const existingTags = contact?.tags || [];
    if (existingTags.includes(tag)) return contact;

    const { data } = await axios.put(
      `${BASE_URL}/contacts/${contactId}`,
      { tags: [...existingTags, tag] },
      { headers: getHeaders() }
    );
    return data.contact;
  } catch (err) {
    console.error('[GHL] addTagToContact error:', err.response?.data || err.message);
    return null;
  }
}

/**
 * Search contacts by name, phone, or email within the location.
 */
async function searchContacts(query) {
  if (!process.env.GHL_API_KEY) return [];
  try {
    const { data } = await axios.get(`${BASE_URL}/contacts/`, {
      headers: getHeaders(),
      params: { locationId: process.env.GHL_LOCATION_ID, query, limit: 20 },
    });
    return data.contacts || [];
  } catch (err) {
    console.error('[GHL] searchContacts error:', err.response?.data || err.message);
    return [];
  }
}

module.exports = {
  getContactsByPipelineStage,
  getContact,
  updateContactAfterCall,
  moveContactToNotABuyer,
  addTagToContact,
  searchContacts,
  GHL_PIPELINE_STAGES,
};
