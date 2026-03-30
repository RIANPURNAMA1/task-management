const { pool } = require('../config/database');

const getWorkspaces = async (req, res) => {
  try {
    const [workspaces] = await pool.query(
      `SELECT w.*, wm.role as my_role,
       (SELECT COUNT(*) FROM workspace_members WHERE workspace_id = w.id) as member_count,
       (SELECT COUNT(*) FROM projects WHERE workspace_id = w.id) as project_count
       FROM workspaces w
       JOIN workspace_members wm ON w.id = wm.workspace_id
       WHERE wm.user_id = ?`,
      [req.user.id]
    );
    res.json({ workspaces });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getWorkspaceMembers = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const [members] = await pool.query(
      `SELECT u.id, u.name, u.email, u.avatar, wm.role, wm.joined_at
       FROM workspace_members wm
       JOIN users u ON wm.user_id = u.id
       WHERE wm.workspace_id = ?`,
      [workspaceId]
    );
    res.json({ members });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getActivityReport = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const [stats] = await pool.query(
      `SELECT 
        u.id, u.name, u.avatar,
        COUNT(t.id) as total_tasks,
        SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as done_tasks,
        SUM(CASE WHEN t.status != 'done' AND t.due_date < CURDATE() THEN 1 ELSE 0 END) as late_tasks
       FROM workspace_members wm
       JOIN users u ON wm.user_id = u.id
       LEFT JOIN tasks t ON t.assigned_to = u.id AND t.project_id IN (
         SELECT id FROM projects WHERE workspace_id = ?
       )
       WHERE wm.workspace_id = ?
       GROUP BY u.id, u.name, u.avatar`,
      [workspaceId, workspaceId]
    );
    res.json({ stats });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getWorkspaces, getWorkspaceMembers, getActivityReport };
