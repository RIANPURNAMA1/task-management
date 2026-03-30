const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { register, login, getProfile } = require('../controllers/authController');
const { getWorkspaces, getWorkspaceMembers, getActivityReport } = require('../controllers/workspaceController');
const { getProjects, createProject, getProjectBoards } = require('../controllers/projectController');
const { createTask, updateTask, moveTask, deleteTask, getTaskComments, addComment } = require('../controllers/taskController');
const { getChannels, getMessages, sendMessage, createChannel } = require('../controllers/chatController');

// Auth
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/profile', auth, getProfile);

// Workspaces
router.get('/workspaces', auth, getWorkspaces);
router.get('/workspaces/:workspaceId/members', auth, getWorkspaceMembers);
router.get('/workspaces/:workspaceId/activity', auth, getActivityReport);

// Projects
router.get('/workspaces/:workspaceId/projects', auth, getProjects);
router.post('/workspaces/:workspaceId/projects', auth, createProject);
router.get('/projects/:projectId/boards', auth, getProjectBoards);

// Tasks
router.post('/tasks', auth, createTask);
router.put('/tasks/:taskId', auth, updateTask);
router.put('/tasks/:taskId/move', auth, moveTask);
router.delete('/tasks/:taskId', auth, deleteTask);
router.get('/tasks/:taskId/comments', auth, getTaskComments);
router.post('/tasks/:taskId/comments', auth, addComment);

// Chat
router.get('/workspaces/:workspaceId/channels', auth, getChannels);
router.post('/workspaces/:workspaceId/channels', auth, createChannel);
router.get('/channels/:channelId/messages', auth, getMessages);
router.post('/channels/:channelId/messages', auth, sendMessage);

module.exports = router;
