# ⚡ Quick Start Guide

Get the Aakar Project Management System running in 5 minutes!

## 🚀 Fast Setup (SQLite - Development)

### 1. Backend (Terminal 1)

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

✅ Backend running at `http://localhost:8000`

### 2. Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend running at `http://localhost:5173`

### 3. Create User

Visit `http://localhost:8000/docs` → `/api/v1/auth/register`

```json
{
  "username": "admin",
  "email": "admin@aakar.com",
  "password": "admin123",
  "full_name": "Admin",
  "role": "admin"
}
```

### 4. Login & Use!

Open `http://localhost:5173` and login!

---

## 🐘 PostgreSQL Setup (Production)

### 1. Install PostgreSQL

**Windows:** Download from [postgresql.org](https://www.postgresql.org/download/windows/)  
**Linux:** `sudo apt install postgresql`  
**Mac:** `brew install postgresql`

### 2. Create Database

```bash
psql -U postgres
CREATE DATABASE aakar_pm_db;
CREATE USER aakar_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE aakar_pm_db TO aakar_user;
\q
```

### 3. Configure Backend

Create `backend/.env`:

```env
DATABASE_URL=postgresql://aakar_user:your_password@localhost:5432/aakar_pm_db
SECRET_KEY=your-secret-key-here
CORS_ORIGINS=http://localhost:5173
```

### 4. Update Config

Edit `backend/app/core/config.py`:

```python
DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://aakar_user:your_password@localhost:5432/aakar_pm_db")
```

### 5. Run Migrations

```bash
cd backend
alembic upgrade head
```

### 6. Start Backend

```bash
uvicorn app.main:app --reload --port 8000
```

Done! 🎉

---

## 📋 Default Credentials

- **Username:** admin
- **Password:** admin123

**⚠️ Change these in production!**

---

## 🔗 Important URLs

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs
- **Database:** SQLite (dev) or PostgreSQL (prod)

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Change port in backend
uvicorn app.main:app --reload --port 8001

# Change port in frontend
# Edit frontend/vite.config.ts
```

### Database Connection Error
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify credentials in `.env`
- Check database exists: `psql -U postgres -l`

### Module Not Found
```bash
# Backend
pip install -r requirements.txt

# Frontend
npm install
```

---

## 📚 Next Steps

1. Read [README.md](README.md) for full documentation
2. Check [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed setup
3. Explore API at `http://localhost:8000/docs`

---

**Need Help?** Check the main README.md for detailed documentation!

