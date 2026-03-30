# 🔵 Cicle App Clone

Aplikasi manajemen proyek & komunikasi tim — mirip [Cicle.app](https://cicle.app) — dibangun dengan:

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite
- **Backend**: Node.js + Express.js
- **Database**: MySQL 8
- **Realtime**: Socket.io (chat & task sync)
- **Drag & Drop**: @dnd-kit/core + @dnd-kit/sortable

---

## ✨ Fitur Utama

| Fitur | Keterangan |
|---|---|
| 🔐 Auth | Login & Register dengan JWT |
| 🏢 Workspace | Multi-workspace per user |
| 📁 Proyek | Buat & kelola proyek dengan warna custom |
| 📋 Kanban Board | Drag & drop kartu antar kolom |
| 📝 List View | Tampilan list alternatif |
| 🗂️ Task Detail | Edit tugas, assign anggota, deadline, komentar |
| 💬 Chat | Realtime group chat per workspace (Socket.io) |
| 👥 Anggota Tim | Kelola role: Owner/Admin/Manager/Member |
| 📊 Laporan Aktivitas | Progress & kinerja per anggota |

---

## 🚀 Cara Menjalankan

### 1. Persiapan Database MySQL

```sql
-- Buka MySQL client Anda, lalu:
mysql -u root -p < backend/database.sql
```

Atau jalankan isi file `backend/database.sql` secara manual di MySQL Workbench / phpMyAdmin / TablePlus.

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Konfigurasi environment
cp .env .env.local
# Edit .env: isi DB_PASSWORD sesuai MySQL Anda

# Jalankan server
npm run dev
# Server berjalan di http://localhost:5000
```

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Jalankan dev server
npm run dev
# App berjalan di http://localhost:3000
```

---

## ⚙️ Konfigurasi Backend (.env)

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=ISI_PASSWORD_MYSQL_ANDA
DB_NAME=cicle_app
JWT_SECRET=cicle_super_secret_jwt_key_2024
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000
```

---

## 👤 Akun Demo (dari seed data)

| Email | Password | Role |
|---|---|---|
| admin@cicle.app | password | Owner |
| budi@cicle.app | password | Manager |
| sari@cicle.app | password | Member |

> **Catatan**: Password "password" di seed data menggunakan hash dari Laravel (`$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi`). Anda juga bisa register akun baru dari halaman login.

---

## 📂 Struktur Project

```
cicle-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # MySQL pool connection
│   │   ├── controllers/
│   │   │   ├── authController.js    # Login, register, profile
│   │   │   ├── workspaceController.js
│   │   │   ├── projectController.js # CRUD proyek + boards
│   │   │   ├── taskController.js    # CRUD tugas + drag&drop
│   │   │   └── chatController.js    # Channel & messages
│   │   ├── middleware/
│   │   │   └── auth.js              # JWT middleware
│   │   ├── routes/
│   │   │   └── index.js             # Semua route API
│   │   └── index.js                 # Express + Socket.io server
│   ├── database.sql                 # Schema + seed data
│   ├── .env                         # Environment variables
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Board/
    │   │   │   ├── BoardColumn.tsx   # Kolom Kanban + droppable
    │   │   │   ├── ProjectBoard.tsx  # Board utama + DnD context
    │   │   │   └── NewProjectModal.tsx
    │   │   ├── Task/
    │   │   │   ├── TaskCard.tsx      # Kartu tugas + sortable
    │   │   │   └── TaskDetail.tsx    # Modal detail + komentar
    │   │   ├── Sidebar/
    │   │   │   └── Sidebar.tsx       # Nav + workspace switcher
    │   │   └── Header/
    │   │       └── Header.tsx
    │   ├── context/
    │   │   └── AuthContext.tsx       # Auth state global
    │   ├── layouts/
    │   │   └── WorkspaceLayout.tsx   # Shell dengan sidebar
    │   ├── pages/
    │   │   ├── AuthPage.tsx          # Login / Register
    │   │   ├── Dashboard.tsx         # Overview + stats
    │   │   ├── ChatPage.tsx          # Realtime chat
    │   │   ├── MembersPage.tsx       # Daftar anggota
    │   │   └── ActivityPage.tsx      # Laporan kinerja
    │   ├── types/index.ts            # TypeScript interfaces
    │   ├── utils/api.ts              # Axios instance
    │   ├── RootApp.tsx               # Top-level router
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css                 # Tailwind + custom styles
    ├── index.html
    ├── vite.config.ts
    ├── tailwind.config.js
    └── package.json
```

---

## 🗄️ Skema Database

```
users           → id, name, email, password, avatar, role
workspaces      → id, name, owner_id
workspace_members → workspace_id, user_id, role
projects        → id, workspace_id, name, color, status
boards          → id, project_id, name, color, position
tasks           → id, board_id, title, priority, position, due_date, assigned_to
task_comments   → id, task_id, user_id, content
channels        → id, workspace_id, name, type
channel_members → channel_id, user_id
messages        → id, channel_id, user_id, content
notifications   → id, user_id, type, title, is_read
```

---

## 🔌 API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile

GET    /api/workspaces
GET    /api/workspaces/:id/members
GET    /api/workspaces/:id/activity
GET    /api/workspaces/:id/projects
POST   /api/workspaces/:id/projects

GET    /api/projects/:id/boards

POST   /api/tasks
PUT    /api/tasks/:id
PUT    /api/tasks/:id/move          ← drag & drop
DELETE /api/tasks/:id
GET    /api/tasks/:id/comments
POST   /api/tasks/:id/comments

GET    /api/workspaces/:id/channels
POST   /api/workspaces/:id/channels
GET    /api/channels/:id/messages
POST   /api/channels/:id/messages
```

---

## 🧩 Socket.io Events

| Event | Arah | Keterangan |
|---|---|---|
| `join_channel` | client→server | Bergabung ke room channel |
| `send_message` | client→server | Kirim pesan |
| `receive_message` | server→client | Terima pesan baru |
| `join_project` | client→server | Bergabung ke room proyek |
| `task_updated` | client→server | Broadcast perubahan task |
| `task_changed` | server→client | Terima update task |

---

## 🛠️ Tech Stack Detail

| Layer | Teknologi |
|---|---|
| Frontend Framework | React 18 + TypeScript |
| Build Tool | Vite 4 |
| Styling | Tailwind CSS 3 |
| Routing | React Router v6 |
| Drag & Drop | @dnd-kit/core + sortable |
| HTTP Client | Axios |
| Date Utils | date-fns |
| Icons | Lucide React |
| Backend | Node.js + Express 4 |
| Database | MySQL 8 + mysql2 |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Realtime | Socket.io 4 |

---

## 📝 Catatan Pengembangan Lanjutan

- [ ] Upload avatar pengguna
- [ ] Notifikasi push (web push API)
- [ ] Kalender terintegrasi Google Calendar
- [ ] Mobile responsive penuh
- [ ] Dark mode
- [ ] Export laporan ke PDF/Excel
- [ ] Integrasi Google Drive untuk file storage
- [ ] Role-based access control lebih detail

---

**Dibuat dengan ❤️ sebagai clone dari [Cicle.app](https://cicle.app)**
