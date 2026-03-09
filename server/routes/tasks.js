const express = require('express');
const router = express.Router();
const { 
  getTasks, 
  getTask, 
  createTask, 
  updateTask, 
  deleteTask,
  getTasksByProject,
  getMyTasks,
  updateTaskStatus
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// Public routes (for authenticated users)
router.get('/my-tasks', getMyTasks);
router.get('/project/:projectId', getTasksByProject);

// Task routes
router.route('/')
  .get(getTasks)
  .post(authorize('admin'), createTask);

router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(authorize('admin'), deleteTask);

// Status update route
router.put('/:id/status', updateTaskStatus);

module.exports = router;

