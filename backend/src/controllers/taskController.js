const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/database');

const createTask = async (req, res) => {
  try {
    const { boardId, projectId, title, description, priority, due_date, assigned_to } = req.body;
    if (!boardId || !projectId || !title)
      return res.status(400).json({ message: 'Data tidak lengkap' });

    const [lastTask] = await pool.query(
      'SELECT MAX(position) as maxPos FROM tasks WHERE board_id = ?', [boardId]
    );
    const position = (lastTask[0].maxPos ?? -1) + 1;
    const taskId = uuidv4();

    await pool.query(
      `INSERT INTO tasks (id, board_id, project_id, title, description, priority, position, due_date, assigned_to, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [taskId, boardId, projectId, title, description || null, priority || 'medium',
       position, due_date || null, assigned_to || null, req.user.id]
    );

    const [task] = await pool.query(
      `SELECT t.*, u.name as assigned_to_name FROM tasks t
       LEFT JOIN users u ON t.assigned_to = u.id WHERE t.id = ?`, [taskId]
    );

    res.status(201).json({ message: 'Tugas berhasil dibuat', task: task[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { title, description, priority, status, due_date, assigned_to, board_id, position } = req.body;

    await pool.query(
      `UPDATE tasks SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        priority = COALESCE(?, priority),
        status = COALESCE(?, status),
        due_date = COALESCE(?, due_date),
        assigned_to = COALESCE(?, assigned_to),
        board_id = COALESCE(?, board_id),
        position = COALESCE(?, position)
       WHERE id = ?`,
      [title, description, priority, status, due_date, assigned_to, board_id, position, taskId]
    );

    const [task] = await pool.query(
      `SELECT t.*, u.name as assigned_to_name, u.avatar as assigned_avatar
       FROM tasks t LEFT JOIN users u ON t.assigned_to = u.id WHERE t.id = ?`, [taskId]
    );

    res.json({ message: 'Tugas berhasil diperbarui', task: task[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const moveTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { newBoardId, newPosition, oldBoardId } = req.body;

    // Update positions in old board
    await pool.query(
      `UPDATE tasks SET position = position - 1 
       WHERE board_id = ? AND position > (SELECT position FROM (SELECT position FROM tasks WHERE id = ?) AS t)`,
      [oldBoardId, taskId]
    );

    // Make space in new board
    await pool.query(
      'UPDATE tasks SET position = position + 1 WHERE board_id = ? AND position >= ?',
      [newBoardId, newPosition]
    );

    // Move the task
    await pool.query(
      'UPDATE tasks SET board_id = ?, position = ? WHERE id = ?',
      [newBoardId, newPosition, taskId]
    );

    res.json({ message: 'Tugas berhasil dipindahkan' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    await pool.query('DELETE FROM tasks WHERE id = ?', [taskId]);
    res.json({ message: 'Tugas berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getTaskComments = async (req, res) => {
  try {
    const { taskId } = req.params;
    const [comments] = await pool.query(
      `SELECT tc.*, u.name as user_name, u.avatar FROM task_comments tc
       JOIN users u ON tc.user_id = u.id WHERE tc.task_id = ? ORDER BY tc.created_at ASC`,
      [taskId]
    );
    res.json({ comments });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const addComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { content } = req.body;
    const commentId = uuidv4();
    await pool.query(
      'INSERT INTO task_comments (id, task_id, user_id, content) VALUES (?, ?, ?, ?)',
      [commentId, taskId, req.user.id, content]
    );
    const [comment] = await pool.query(
      `SELECT tc.*, u.name as user_name FROM task_comments tc
       JOIN users u ON tc.user_id = u.id WHERE tc.id = ?`, [commentId]
    );
    res.status(201).json({ comment: comment[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createTask, updateTask, moveTask, deleteTask, getTaskComments, addComment };
