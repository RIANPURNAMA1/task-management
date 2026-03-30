export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'owner' | 'admin' | 'manager' | 'member';
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  owner_id: string;
  my_role: string;
  member_count: number;
  project_count: number;
}

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  color: string;
  status: 'active' | 'archived' | 'completed';
  task_count: number;
  done_count: number;
  created_by: string;
  created_by_name: string;
  created_at: string;
}

export interface Board {
  id: string;
  project_id: string;
  name: string;
  color: string;
  position: number;
  tasks: Task[];
}

export interface Task {
  id: string;
  board_id: string;
  project_id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  position: number;
  due_date?: string;
  assigned_to?: string;
  assigned_to_name?: string;
  assigned_avatar?: string;
  created_by: string;
  created_at: string;
}

export interface Channel {
  id: string;
  workspace_id: string;
  name: string;
  type: 'group' | 'direct';
  message_count: number;
  last_message?: string;
  last_message_at?: string;
}

export interface Message {
  id: string;
  channel_id: string;
  user_id: string;
  user_name: string;
  avatar?: string;
  content: string;
  created_at: string;
}

export interface Comment {
  id: string;
  task_id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
}

export interface ActivityStat {
  id: string;
  name: string;
  avatar?: string;
  total_tasks: number;
  done_tasks: number;
  late_tasks: number;
}
