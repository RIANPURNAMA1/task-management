# 🐳 Docker Setup — Cicle App

Panduan lengkap menjalankan Cicle App dengan Docker.

---

## Struktur Docker

```
cicle-app/
├── docker-compose.yml          # Production (nginx + express + mysql)
├── docker-compose.dev.yml      # Development (vite HMR + nodemon)
├── .env.example                # Template environment variables
│
├── backend/
│   ├── Dockerfile              # Multi-stage: deps → alpine runner
│   └── .dockerignore
│
└── frontend/
    ├── Dockerfile              # Multi-stage: build React → nginx
    ├── Dockerfile.dev          # Dev: Vite dev server
    ├── nginx.conf              # Nginx: SPA + proxy /api + /socket.io
    └── .dockerignore
```

---

## 🚀 Mode Production

### 1. Siapkan environment

```bash
cd cicle-app
cp .env.example .env
```

Edit `.env` jika perlu (password, JWT secret, dll):
```env
MYSQL_ROOT_PASSWORD=cicle_root_2024
MYSQL_DATABASE=cicle_app
MYSQL_USER=cicle_user
MYSQL_PASSWORD=cicle_pass_2024
JWT_SECRET=ganti_dengan_string_acak_yang_panjang
FRONTEND_URL=http://localhost
```

### 2. Build & jalankan semua service

```bash
docker compose up --build -d
```

### 3. Cek status

```bash
docker compose ps
```

Output yang diharapkan:
```
NAME              STATUS          PORTS
cicle_mysql       healthy         0.0.0.0:3306->3306/tcp
cicle_backend     healthy
cicle_frontend    running         0.0.0.0:80->80/tcp
```

### 4. Buka browser

```
http://localhost
```

Login demo: `admin@cicle.app` / `password`

---

## 🔧 Mode Development (Hot Reload)

Mode ini mount source code sebagai volume sehingga perubahan langsung terlihat tanpa rebuild.

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

| Service   | URL                    | Keterangan               |
|-----------|------------------------|--------------------------|
| Frontend  | http://localhost:3000  | Vite dev server + HMR    |
| Backend   | http://localhost:5000  | Nodemon hot reload        |
| MySQL     | localhost:3306         | Bisa connect via TablePlus/DBeaver |

---

## 📋 Perintah Docker Berguna

### Lihat log

```bash
# Semua service
docker compose logs -f

# Per service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql
```

### Masuk ke container

```bash
# Backend shell
docker exec -it cicle_backend sh

# MySQL shell
docker exec -it cicle_mysql mysql -u cicle_user -p cicle_app
```

### Restart service tertentu

```bash
docker compose restart backend
```

### Rebuild satu service

```bash
docker compose up --build backend -d
```

### Stop semua

```bash
docker compose down
```

### Stop + hapus volume (HATI-HATI: data MySQL terhapus!)

```bash
docker compose down -v
```

---

## 🏗️ Arsitektur Docker

```
                    ┌─────────────────────────────────┐
                    │         Docker Network           │
                    │          (cicle_net)             │
                    │                                  │
Browser ──:80──────►│  [frontend/nginx]                │
                    │    • serve React build           │
                    │    • proxy /api → backend:5000   │
                    │    • proxy /socket.io → backend  │
                    │         │                        │
                    │         ▼                        │
                    │  [backend/node]  :5000           │
                    │    • Express REST API            │
                    │    • Socket.io realtime          │
                    │         │                        │
                    │         ▼                        │
                    │  [mysql]  :3306                  │
                    │    • Data persisten di volume    │
                    └─────────────────────────────────┘
```

---

## ⚙️ Detail Dockerfile

### Backend — Multi-stage

```
Stage 1 (deps):    node:20-alpine → npm ci --omit=dev
Stage 2 (runner):  node:20-alpine → copy deps + src → run as non-root user
```

Ukuran image: ~150MB

### Frontend — Multi-stage

```
Stage 1 (builder): node:20-alpine → npm ci → npm run build → /app/dist
Stage 2 (runner):  nginx:1.25-alpine → copy dist → serve
```

Ukuran image: ~25MB (sangat kecil karena hanya static files + nginx)

---

## 🔒 Catatan Keamanan Production

1. **Ganti semua password default** di `.env`
2. **JWT_SECRET** harus panjang dan acak, contoh generate:
   ```bash
   openssl rand -base64 48
   ```
3. Port MySQL (`3306`) sebaiknya **tidak di-expose** di production — hapus bagian `ports` di service `mysql`
4. Gunakan HTTPS dengan Nginx reverse proxy + Let's Encrypt di depan container ini
5. Backend berjalan sebagai **non-root user** (`cicle`) untuk keamanan

---

## 🐛 Troubleshooting

### Backend gagal connect ke MySQL

MySQL butuh waktu ~20-30 detik untuk siap. Backend sudah dikonfigurasi dengan `depends_on: condition: service_healthy` — tapi jika masih gagal:

```bash
# Cek apakah MySQL sudah healthy
docker compose ps mysql

# Restart backend setelah MySQL siap
docker compose restart backend
```

### Port 80 sudah dipakai

Edit `docker-compose.yml`, ubah port frontend:
```yaml
ports:
  - "8080:80"   # ganti 80 menjadi 8080
```

Lalu akses di `http://localhost:8080`

### Reset database (seed ulang)

```bash
# Hapus volume MySQL
docker compose down -v

# Jalankan ulang (otomatis import database.sql)
docker compose up -d
```
