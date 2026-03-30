const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/database');

const getProjects = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const [projects] = await pool.query(
      `SELECT p.*, u.name as created_by_name,
       (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as task_count,
       (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'done') as done_count
       FROM projects p
       LEFT JOIN users u ON p.created_by = u.id
       WHERE p.workspace_id = ?
       ORDER BY p.created_at DESC`,
      [workspaceId]
    );
    res.json({ projects });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createProject = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const { name, description, color } = req.body;
    if (!name) return res.status(400).json({ message: 'Nama proyek wajib diisi' });

    const projectId = uuidv4();
    await pool.query(
      'INSERT INTO projects (id, workspace_id, name, description, color, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [projectId, workspaceId, name, description || null, color || '#4F46E5', req.user.id]
    );

    // Create default boards
    const defaultBoards = [
      { name: 'Backlog', color: '#6B7280', position: 0 },
      { name: 'Sedang Dikerjakan', color: '#F59E0B', position: 1 },
      { name: 'Review', color: '#3B82F6', position: 2 },
      { name: 'Selesai', color: '#10B981', position: 3 },
    ];
    for (const b of defaultBoards) {
      await pool.query(
        'INSERT INTO boards (id, project_id, name, color, position) VALUES (?, ?, ?, ?, ?)',
        [uuidv4(), projectId, b.name, b.color, b.position]
      );
    }

    const [newProject] = await pool.query('SELECT * FROM projects WHERE id = ?', [projectId]);
    res.status(201).json({ message: 'Proyek berhasil dibuat', project: newProject[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProjectBoards = async (req, res) => {
  try {
    const { projectId } = req.params;
    const [boards] = await pool.query(
      'SELECT * FROM boards WHERE project_id = ? ORDER BY position ASC',
      [projectId]
    );

    const boardsWithTasks = await Promise.all(
      boards.map(async (board) => {
        const [tasks] = await pool.query(
          `SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_avatar
           FROM tasks t
           LEFT JOIN users u ON t.assigned_to = u.id
           WHERE t.board_id = ?
           ORDER BY t.position ASC`,
          [board.id]
        );
        return { ...board, tasks };
      })
    );

    res.json({ boards: boardsWithTasks });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getProjects, createProject, getProjectBoards };
