-- ============================================
-- CICLE APP - MySQL Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS cicle_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cicle_app;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(500) DEFAULT NULL,
  role ENUM('owner', 'admin', 'member') DEFAULT 'member',
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Workspaces (setara "tim/perusahaan")
CREATE TABLE IF NOT EXISTS workspaces (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Workspace members
CREATE TABLE IF NOT EXISTS workspace_members (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  workspace_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  role ENUM('owner', 'admin', 'manager', 'member') DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_member (workspace_id, user_id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  workspace_id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  color VARCHAR(20) DEFAULT '#4F46E5',
  status ENUM('active', 'archived', 'completed') DEFAULT 'active',
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Boards (Kolom Kanban)
CREATE TABLE IF NOT EXISTS boards (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  project_id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  color VARCHAR(20) DEFAULT '#6B7280',
  position INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  board_id VARCHAR(36) NOT NULL,
  project_id VARCHAR(36) NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  status ENUM('todo', 'in_progress', 'review', 'done') DEFAULT 'todo',
  position INT NOT NULL DEFAULT 0,
  due_date DATE DEFAULT NULL,
  assigned_to VARCHAR(36) DEFAULT NULL,
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Task comments
CREATE TABLE IF NOT EXISTS task_comments (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  task_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Task labels
CREATE TABLE IF NOT EXISTS labels (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  project_id VARCHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(20) NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS task_labels (
  task_id VARCHAR(36) NOT NULL,
  label_id VARCHAR(36) NOT NULL,
  PRIMARY KEY (task_id, label_id),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (label_id) REFERENCES labels(id) ON DELETE CASCADE
);

-- Chat channels
CREATE TABLE IF NOT EXISTS channels (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  workspace_id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  type ENUM('group', 'direct') DEFAULT 'group',
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Channel members
CREATE TABLE IF NOT EXISTS channel_members (
  channel_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  last_read TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (channel_id, user_id),
  FOREIGN KEY (channel_id) REFERENCES channels(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  channel_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  content TEXT NOT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (channel_id) REFERENCES channels(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  is_read TINYINT(1) DEFAULT 0,
  reference_id VARCHAR(36),
  reference_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- SEED DATA (untuk testing)
-- ============================================

-- Default admin user (password: Admin123!)
INSERT INTO users (id, name, email, password, role) VALUES
('usr-001', 'Admin Cicle', 'admin@cicle.app', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'owner'),
('usr-002', 'Budi Santoso', 'budi@cicle.app', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'member'),
('usr-003', 'Sari Dewi', 'sari@cicle.app', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'member');

INSERT INTO workspaces (id, name, description, owner_id) VALUES
('ws-001', 'PT. Maju Bersama', 'Workspace utama perusahaan', 'usr-001');

INSERT INTO workspace_members (workspace_id, user_id, role) VALUES
('ws-001', 'usr-001', 'owner'),
('ws-001', 'usr-002', 'manager'),
('ws-001', 'usr-003', 'member');

INSERT INTO projects (id, workspace_id, name, description, color, created_by) VALUES
('proj-001', 'ws-001', 'Website Redesign', 'Redesign website perusahaan', '#4F46E5', 'usr-001'),
('proj-002', 'ws-001', 'Mobile App', 'Pengembangan aplikasi mobile', '#059669', 'usr-001');

INSERT INTO boards (id, project_id, name, color, position) VALUES
('board-001', 'proj-001', 'Backlog', '#6B7280', 0),
('board-002', 'proj-001', 'Sedang Dikerjakan', '#F59E0B', 1),
('board-003', 'proj-001', 'Review', '#3B82F6', 2),
('board-004', 'proj-001', 'Selesai', '#10B981', 3);

INSERT INTO tasks (id, board_id, project_id, title, description, priority, status, position, assigned_to, created_by) VALUES
('task-001', 'board-001', 'proj-001', 'Desain wireframe halaman utama', 'Buat wireframe untuk halaman beranda', 'high', 'todo', 0, 'usr-002', 'usr-001'),
('task-002', 'board-001', 'proj-001', 'Riset kompetitor', 'Analisis 5 kompetitor utama', 'medium', 'todo', 1, 'usr-003', 'usr-001'),
('task-003', 'board-002', 'proj-001', 'Develop komponen header', 'Buat komponen header responsif', 'high', 'in_progress', 0, 'usr-002', 'usr-001'),
('task-004', 'board-002', 'proj-001', 'Integrasi API', 'Hubungkan frontend dengan backend API', 'urgent', 'in_progress', 1, 'usr-001', 'usr-001'),
('task-005', 'board-003', 'proj-001', 'Testing halaman login', 'QA untuk flow login dan register', 'medium', 'review', 0, 'usr-003', 'usr-001'),
('task-006', 'board-004', 'proj-001', 'Setup project repository', 'Inisialisasi Git repository', 'low', 'done', 0, 'usr-001', 'usr-001');
