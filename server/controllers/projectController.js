const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res) => {
  try {
    let projects;
    
    // If admin, show all projects
    if (req.user.role === 'admin') {
      projects = await Project.find()
        .populate('teamMembers', 'name email role')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });
    } else {
      // For team members, show projects they are assigned to
      projects = await Project.find({
        $or: [
          { teamMembers: req.user.id },
          { createdBy: req.user.id }
        ]
      })
        .populate('teamMembers', 'name email role')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });
    }

    // Calculate progress for each project
    const projectsWithProgress = await Promise.all(
      projects.map(async (project) => {
        const tasks = await Task.find({ projectId: project._id });
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.status === 'Completed').length;
        const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
        
        return {
          ...project.toObject(),
          totalTasks,
          completedTasks,
          progress
        };
      })
    );

    res.status(200).json({
      success: true,
      count: projectsWithProgress.length,
      projects: projectsWithProgress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
exports.getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('teamMembers', 'name email role')
      .populate('createdBy', 'name email');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user has access to this project
    const isTeamMember = project.teamMembers.some(
      member => member._id.toString() === req.user.id
    );
    const isCreator = project.createdBy._id.toString() === req.user.id;

    if (req.user.role !== 'admin' && !isTeamMember && !isCreator) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this project'
      });
    }

    // Get tasks for this project
    const tasks = await Task.find({ projectId: project._id })
      .populate('assignedTo', 'name email');

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.status === 'Completed').length;
    const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    res.status(200).json({
      success: true,
      project: {
        ...project.toObject(),
        totalTasks,
        completedTasks,
        progress,
        tasks
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private (Admin)
exports.createProject = async (req, res) => {
  try {
    const { title, description, teamMembers, startDate, deadline } = req.body;

    const project = await Project.create({
      title,
      description,
      teamMembers,
      startDate,
      deadline,
      createdBy: req.user.id
    });

    await project.populate('teamMembers', 'name email role');
    await project.populate('createdBy', 'name email');

    res.status(201).json({
      success: true,
      project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin)
exports.updateProject = async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('teamMembers', 'name email role')
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin)
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Delete all tasks associated with this project
    await Task.deleteMany({ projectId: req.params.id });

    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add team members to project
// @route   PUT /api/projects/:id/team
// @access  Private (Admin)
exports.addTeamMembers = async (req, res) => {
  try {
    const { teamMembers } = req.body;

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Verify all users exist
    const users = await User.find({ _id: { $in: teamMembers } });
    
    if (users.length !== teamMembers.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more users not found'
      });
    }

    project.teamMembers = [...new Set([...project.teamMembers, ...teamMembers])];
    await project.save();

    await project.populate('teamMembers', 'name email role');

    res.status(200).json({
      success: true,
      project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Remove team member from project
// @route   PUT /api/projects/:id/team/remove
// @access  Private (Admin)
exports.removeTeamMember = async (req, res) => {
  try {
    const { userId } = req.body;

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    project.teamMembers = project.teamMembers.filter(
      member => member.toString() !== userId
    );
    await project.save();

    await project.populate('teamMembers', 'name email role');

    res.status(200).json({
      success: true,
      project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get project statistics for dashboard
// @route   GET /api/projects/stats
// @access  Private
exports.getProjectStats = async (req, res) => {
  try {
    let projects;
    
    if (req.user.role === 'admin') {
      projects = await Project.find();
    } else {
      projects = await Project.find({
        $or: [
          { teamMembers: req.user.id },
          { createdBy: req.user.id }
        ]
      });
    }

    const totalProjects = projects.length;
    
    // Get all project IDs
    const projectIds = projects.map(p => p._id);
    
    // Get all tasks for these projects
    const tasks = await Task.find({ projectId: { $in: projectIds } });
    
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
    const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;

    // Calculate overall progress
    const overallProgress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // Get tasks by priority
    const highPriority = tasks.filter(t => t.priority === 'High').length;
    const mediumPriority = tasks.filter(t => t.priority === 'Medium').length;
    const lowPriority = tasks.filter(t => t.priority === 'Low').length;

    // Get overdue tasks
    const now = new Date();
    const overdueTasks = tasks.filter(t => 
      t.deadline < now && t.status !== 'Completed'
    ).length;

    res.status(200).json({
      success: true,
      stats: {
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overallProgress,
        highPriority,
        mediumPriority,
        lowPriority,
        overdueTasks
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

