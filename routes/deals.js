const router = require('express').Router();
const { requireAuth, requireManager } = require('../middleware/auth');
const { getDeals, getDeal, createDeal, updateDeal } = require('../controllers/dealController');
const { getDealTasks, reorderDealTasks, addTask } = require('../controllers/taskController');

router.get('/', requireAuth, getDeals);
router.get('/:id', requireAuth, getDeal);
router.post('/', requireManager, createDeal);
router.patch('/:id', requireManager, updateDeal);

// Task sub-routes for a deal
router.get('/:dealId/tasks', requireAuth, getDealTasks);
router.post('/:dealId/tasks', requireManager, addTask);
router.put('/:dealId/tasks/reorder', requireManager, reorderDealTasks);

module.exports = router;
