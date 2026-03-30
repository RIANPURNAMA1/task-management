const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/database');

const getChannels = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const [channels] = await pool.query(
      `SELECT c.*, 
       (SELECT COUNT(*) FROM messages m WHERE m.channel_id = c.id) as message_count,
       (SELECT m.content FROM messages m WHERE m.channel_id = c.id ORDER BY m.created_at DESC LIMIT 1) as last_message,
       (SELECT m.created_at FROM messages m WHERE m.channel_id = c.id ORDER BY m.created_at DESC LIMIT 1) as last_message_at
       FROM channels c
       JOIN channel_members cm ON c.id = cm.channel_id
       WHERE c.workspace_id = ? AND cm.user_id = ?
       ORDER BY last_message_at DESC`,
      [workspaceId, req.user.id]
    );
    res.json({ channels });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const getMessages = async (req, res) => {
  try {
    const { channelId } = req.params;
    const [messages] = await pool.query(
      `SELECT m.*, u.name as user_name, u.avatar FROM messages m
       JOIN users u ON m.user_id = u.id
       WHERE m.channel_id = ? ORDER BY m.created_at ASC`,
      [channelId]
    );
    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { channelId } = req.params;
    const { content } = req.body;
    const msgId = uuidv4();
    await pool.query(
      'INSERT INTO messages (id, channel_id, user_id, content) VALUES (?, ?, ?, ?)',
      [msgId, channelId, req.user.id, content]
    );
    const [msg] = await pool.query(
      `SELECT m.*, u.name as user_name FROM messages m JOIN users u ON m.user_id = u.id WHERE m.id = ?`,
      [msgId]
    );
    res.status(201).json({ message: msg[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const createChannel = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    const { name, type, memberIds } = req.body;
    const channelId = uuidv4();
    await pool.query(
      'INSERT INTO channels (id, workspace_id, name, type, created_by) VALUES (?, ?, ?, ?, ?)',
      [channelId, workspaceId, name, type || 'group', req.user.id]
    );
    const members = [req.user.id, ...(memberIds || [])];
    for (const uid of [...new Set(members)]) {
      await pool.query(
        'INSERT IGNORE INTO channel_members (channel_id, user_id) VALUES (?, ?)',
        [channelId, uid]
      );
    }
    res.status(201).json({ channelId });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getChannels, getMessages, sendMessage, createChannel };
