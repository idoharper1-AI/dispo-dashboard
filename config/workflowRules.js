/**
 * workflowRules.js – Defines daily workflow priority order as plain arrays.
 * To change task order: edit the arrays below only.
 * To change blocking behavior: edit the BLOCKING_ENABLED flag.
 *
 * The workflowEngine.js reads these arrays to build the task queue for each deal.
 */

const WORKFLOW_RULES = {
  // Day 1: VA is building the initial list (Artemis must complete before AI Lead Board)
  day1: ['ARTEMIS_MODE', 'AI_LEAD_BOARD'],

  // Day 2+: Full calling workflow
  day2plus: [
    'DISPO_DATA_CAMPAIGN',
    'AGENT_DATA_NEW',
    'ARTEMIS_MODE',       // leftover from Day 1 if incomplete
    'PROSPECT_PIPELINE_NEW',
    'AI_LEAD_BOARD',
  ],
};

// When true, VA must complete each task before the next unlocks
// (unless manager_override is set on the task)
const BLOCKING_ENABLED = true;

module.exports = { WORKFLOW_RULES, BLOCKING_ENABLED };
