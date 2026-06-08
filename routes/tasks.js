const router = require('express').Router();
const { requireAuth, requireManager } = require('../middleware/auth');
const { getTodayTasks, updateTask, deleteTask } = require('../controllers/taskController');

router.get('/today', requireAuth, getTodayTasks);
router.patch('/:id', requireAuth, updateTask);
router.delete('/:id', requireManager, deleteTask);

module.exports = router;
