const mongoose = require('mongoose');

// Project Schema
const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a project title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a project description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  teamMembers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  startDate: {
    type: Date,
    required: [true, 'Please provide a start date']
  },
  deadline: {
    type: Date,
    required: [true, 'Please provide a deadline']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual for project progress calculation
projectSchema.virtual('progress', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'projectId',
  transform: (doc) => doc || undefined
});

module.exports = mongoose.model('Project', projectSchema);

