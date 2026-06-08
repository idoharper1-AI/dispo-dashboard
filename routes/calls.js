const router = require('express').Router();
const { requireAuth, requireManager } = require('../middleware/auth');
const { logCall, getRecentCalls, getTaskCalls, getEODSummary, sendEODToSlack } = require('../controllers/callController');

router.post('/', requireAuth, logCall);
router.get('/', requireManager, getRecentCalls);
router.get('/eod-summary', requireAuth, getEODSummary);
router.post('/eod-summary/send', requireAuth, sendEODToSlack);
router.get('/task/:taskId', requireAuth, getTaskCalls);

module.exports = router;
