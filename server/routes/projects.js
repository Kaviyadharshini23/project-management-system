const express = require('express');
const router = express.Router();
const { 
  getProjects, 
  getProject, 
  createProject, 
  updateProject, 
  deleteProject,
  addTeamMembers,
  removeTeamMember,
  getProjectStats 
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');

// Public route for stats (protected but all users can access)
router.get('/stats', protect, getProjectStats);

// All project routes require authentication
router.use(protect);

// Admin only routes
router.route('/')
  .get(getProjects)
  .post(authorize('admin'), createProject);

router.route('/:id')
  .get(getProject)
  .put(authorize('admin'), updateProject)
  .delete(authorize('admin'), deleteProject);

// Team management routes (admin only)
router.put('/:id/team', authorize('admin'), addTeamMembers);
router.put('/:id/team/remove', authorize('admin'), removeTeamMember);

module.exports = router;

