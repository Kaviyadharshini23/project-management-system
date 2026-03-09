import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectsAPI, tasksAPI } from '../services/api';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Chip,
  alpha
} from '@mui/material';
import {
  Folder as ProjectIcon,
  Assignment as TaskIcon,
  CheckCircle as CheckIcon,
  Pending as PendingIcon,
  Warning as WarningIcon
} from '@mui/icons-material';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const StatCard = ({ title, value, icon, color, gradient }) => (
  <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 4,
        background: gradient
      }}
    />
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, mb: 1 }}>
            {title}
          </Typography>
          <Typography variant="h3" sx={{ fontWeight: 700, color: '#1e293b' }}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: `linear-gradient(135deg, ${alpha(color, 0.15)}, ${alpha(color, 0.05)})`,
            color: color
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchData();
  }, [isAdmin, user]);

  const fetchData = async () => {
    try {
      let statsData;
      let projectsData;

      if (isAdmin) {
        const [statsRes, projectsRes] = await Promise.all([
          projectsAPI.getProjectStats(),
          projectsAPI.getProjects()
        ]);
        statsData = statsRes.data.stats;
        projectsData = projectsRes.data.projects || [];
      } else {
        const [myTasksRes, allProjectsRes] = await Promise.all([
          tasksAPI.getMyTasks(),
          projectsAPI.getProjects()
        ]);
        
        const myTasks = myTasksRes.data.tasks || [];
        
        statsData = {
          totalTasks: myTasks.length,
          completedTasks: myTasks.filter(t => t.status === 'Completed').length,
          pendingTasks: myTasks.filter(t => t.status === 'Pending').length,
          inProgressTasks: myTasks.filter(t => t.status === 'In Progress').length,
          highPriority: myTasks.filter(t => t.priority === 'High').length,
          mediumPriority: myTasks.filter(t => t.priority === 'Medium').length,
          lowPriority: myTasks.filter(t => t.priority === 'Low').length,
          overallProgress: myTasks.length > 0 
            ? Math.round((myTasks.filter(t => t.status === 'Completed').length / myTasks.length) * 100) 
            : 0,
          overdueTasks: myTasks.filter(t => new Date(t.deadline) < new Date() && t.status !== 'Completed').length,
          totalProjects: 0
        };
        
        projectsData = allProjectsRes.data.projects || [];
      }
      
      setStats(statsData);
      setProjects(projectsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (!isAdmin) {
        try {
          const allTasksRes = await tasksAPI.getTasks({});
          const allTasks = allTasksRes.data.tasks || [];
          const myTasks = allTasks.filter(t => 
            t.assignedTo?._id === user?.id || 
            t.assignedTo === user?.id
          );
          
          setStats({
            totalTasks: myTasks.length,
            completedTasks: myTasks.filter(t => t.status === 'Completed').length,
            pendingTasks: myTasks.filter(t => t.status === 'Pending').length,
            inProgressTasks: myTasks.filter(t => t.status === 'In Progress').length,
            highPriority: myTasks.filter(t => t.priority === 'High').length,
            mediumPriority: myTasks.filter(t => t.priority === 'Medium').length,
            lowPriority: myTasks.filter(t => t.priority === 'Low').length,
            overallProgress: myTasks.length > 0 
              ? Math.round((myTasks.filter(t => t.status === 'Completed').length / myTasks.length) * 100) 
              : 0,
            overdueTasks: myTasks.filter(t => new Date(t.deadline) < new Date() && t.status !== 'Completed').length,
            totalProjects: 0
          });
        } catch (err) {
          console.error('Error fetching fallback data:', err);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  const pieData = [
    { name: 'Completed', value: stats?.completedTasks || 0, color: '#10b981' },
    { name: 'In Progress', value: stats?.inProgressTasks || 0, color: '#3b82f6' },
    { name: 'Pending', value: stats?.pendingTasks || 0, color: '#f59e0b' }
  ];

  const priorityData = [
    { name: 'High', value: stats?.highPriority || 0, color: '#ef4444' },
    { name: 'Medium', value: stats?.mediumPriority || 0, color: '#f59e0b' },
    { name: 'Low', value: stats?.lowPriority || 0, color: '#10b981' }
  ];

  const statCards = [
    {
      title: isAdmin ? 'Total Projects' : 'My Projects',
      value: stats?.totalProjects || 0,
      icon: <ProjectIcon sx={{ fontSize: 28 }} />,
      color: '#667eea',
      gradient: 'linear-gradient(90deg, #667eea, #764ba2)'
    },
    {
      title: isAdmin ? 'Total Tasks' : 'My Tasks',
      value: stats?.totalTasks || 0,
      icon: <TaskIcon sx={{ fontSize: 28 }} />,
      color: '#8b5cf6',
      gradient: 'linear-gradient(90deg, #8b5cf6, #a855f7)'
    },
    {
      title: 'Completed',
      value: stats?.completedTasks || 0,
      icon: <CheckIcon sx={{ fontSize: 28 }} />,
      color: '#10b981',
      gradient: 'linear-gradient(90deg, #10b981, #34d399)'
    },
    {
      title: 'Pending',
      value: stats?.pendingTasks || 0,
      icon: <PendingIcon sx={{ fontSize: 28 }} />,
      color: '#f59e0b',
      gradient: 'linear-gradient(90deg, #f59e0b, #fbbf24)'
    }
  ];

  return (
    <Box>
      {/* Welcome Banner */}
      <Paper
        sx={{
          p: 4,
          mb: 4,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            right: -50,
            top: -50,
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.1)'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            right: 100,
            bottom: -30,
            width: 100,
            height: 100,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.05)'
          }}
        />
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Welcome back, {user?.name}!
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9 }}>
          {isAdmin 
            ? 'Here\'s an overview of all your projects and tasks.'
            : 'Here\'s your personal task overview and progress.'}
        </Typography>
        <Chip 
          label={isAdmin ? 'Administrator' : 'Team Member'} 
          sx={{ 
            mt: 2, 
            bgcolor: 'rgba(255, 255, 255, 0.2)', 
            color: 'white',
            fontWeight: 600
          }} 
        />
      </Paper>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <StatCard {...stat} />
          </Grid>
        ))}
      </Grid>

      {/* Progress and Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: 'linear-gradient(90deg, #667eea, #764ba2)'
              }}
            />
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Overall Progress
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', py: 2 }}>
              <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                <CircularProgress
                  variant="determinate"
                  value={stats?.overallProgress || 0}
                  size={140}
                  thickness={4}
                  sx={{ 
                    color: '#667eea',
                    '& .MuiCircularProgress-circle': {
                      strokeLinecap: 'round'
                    }
                  }}
                />
                <CircularProgress
                  variant="determinate"
                  value={100}
                  size={140}
                  thickness={4}
                  sx={{
                    color: '#e2e8f0',
                    position: 'absolute',
                    left: 0,
                    zIndex: -1
                  }}
                />
                <Box
                  sx={{
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: 0,
                    position: 'absolute',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column'
                  }}
                >
                  <Typography variant="h3" component="div" sx={{ fontWeight: 700, color: '#1e293b' }}>
                    {stats?.overallProgress || 0}%
                  </Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, fontWeight: 500 }}>
                Task Completion Rate
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: 'linear-gradient(90deg, #10b981, #34d399)'
              }}
            />
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Task Status
            </Typography>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value) => <span style={{ color: '#64748b', fontWeight: 500 }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%', position: 'relative', overflow: 'hidden' }}>
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 3,
                background: 'linear-gradient(90deg, #f59e0b, #fbbf24)'
              }}
            />
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Priority Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value) => <span style={{ color: '#64748b', fontWeight: 500 }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Project Progress - Only show for admin */}
      {isAdmin && (
        <Paper sx={{ p: 3, position: 'relative', overflow: 'hidden' }}>
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: 'linear-gradient(90deg, #8b5cf6, #a855f7)'
            }}
          />
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Project Progress Overview
          </Typography>
          {projects.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={projects.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="title" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: 8, 
                    border: 'none', 
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)' 
                  }}
                />
                <Legend />
                <Bar dataKey="totalTasks" name="Total Tasks" fill="#667eea" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completedTasks" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              No projects yet. Create your first project!
            </Typography>
          )}
        </Paper>
      )}

      {/* Overdue Tasks Warning */}
      {stats?.overdueTasks > 0 && (
        <Paper 
          sx={{ 
            p: 3, 
            mt: 3, 
            bgcolor: '#fef2f2',
            border: '1px solid #fecaca',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 3,
              background: 'linear-gradient(90deg, #ef4444, #f87171)'
            }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <WarningIcon sx={{ color: '#ef4444', fontSize: 28 }} />
            <Box>
              <Typography variant="h6" sx={{ color: '#dc2626', fontWeight: 600 }}>
                Attention Required
              </Typography>
              <Typography variant="body2" sx={{ color: '#7f1d1d' }}>
                You have {stats.overdueTasks} overdue task{stats.overdueTasks > 1 ? 's' : ''}. Please review and update their status.
              </Typography>
            </Box>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default Dashboard;

