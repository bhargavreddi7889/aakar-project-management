# 🏗️ Aakar Commercial Project Management System

A modern, full-stack web application that replaces Excel VBA-based project management with a scalable, multi-user system. Built for **Aakar Engineers & Contractors (AEC)** and **Aakar Infra Engineers Pvt Ltd (AIEPL)**.

![Aakar Logo](/frontend/public/logo.png)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Quick Start (SQLite)](#quick-start-sqlite)
  - [Production Setup (PostgreSQL)](#production-setup-postgresql)
- [Workflow & Usage](#workflow--usage)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## 🎯 Overview

This system modernizes the Excel VBA-based Commercial Project Management System used by Aakar Group. It handles:

- **Project Master** - Complete project lifecycle management
- **RA Billing** - Running Account bill creation and tracking
- **GST Management** - GST entry, invoice tracking, and filing status
- **Reports & Summaries** - Comprehensive project summaries and financial reports
- **Bulk Operations** - CSV import/export for bulk data management

### Key Improvements Over Excel VBA

✅ **Multi-user access** - Multiple users can work simultaneously  
✅ **Real-time data** - No file locking or version conflicts  
✅ **Auto-calculations** - All VBA logic converted to backend services  
✅ **Modern UI** - Beautiful, responsive React interface  
✅ **Data integrity** - Database constraints and validations  
✅ **Scalability** - PostgreSQL backend for enterprise use  
✅ **Export capabilities** - CSV/Excel export for all modules  

---

## ✨ Features

### 1. Project Master Module

**Functionality:**
- Add/Edit/Delete projects with complete project details
- Auto-detect company from JAN No (10/100 = AEC, 20/200 = AIEPL)
- Auto-calculate Work Duration (Days) from dates
- Auto-calculate Work Value Including GST (18%)
- Bulk upload projects via CSV
- Export project data to CSV
- JAN No uniqueness validation

**Fields:**
- JAN No (Primary Key) *
- PO / LOA No
- Work Order No
- Work Name
- Site Place
- EIC at Aakar
- Client
- EIC at Client
- Start Date as per PO
- Actual Start Date
- End Date as per PO
- Actual End Date
- Work Duration (Days) - *Auto-calculated*
- Client Billing Address
- Work Value
- Work Value Including GST - *Auto-calculated*
- Sub Contractor
- Sub Con Email / Phone
- Work Status
- BG / SD Status
- Remark

### 2. RA Billing Module

**Functionality:**
- Create RA Bills linked to Project Master via JAN No
- Auto-load project details (Client, Work Name, Site, PO/LOA, Work Order, Work Value, Company)
- Auto-calculate Net Pay = Basic Amount - Deduction
- Track multiple RA Bills per project
- Export RA Bills to CSV

**Fields:**
- JAN No * (validates against Project Master)
- RA Bill No *
- RA Bill Date *
- Basic Amount * (numeric)
- Deduction (optional)
- Net Pay - *Auto-calculated*
- Client (auto)
- Work Name (auto)
- Site Place (auto)
- PO / LOA No (auto)
- Work Order No (auto)
- Work Value (auto)
- AEC / AIEPL (auto)
- Remark

### 3. GST Status Module

**Functionality:**
- Create GST entries linked to RA Bills
- Auto-load project and RA Bill details
- Auto-calculate IGST (18% of Taxable Value)
- Auto-calculate Invoice Value (Taxable + IGST)
- Track invoice details, filing status, and payments
- Export GST entries to CSV

**Fields:**
- JAN No *
- RA Bill No * (dropdown from available RA Bills)
- Company (auto)
- Client (auto)
- Work Name (auto)
- Site Place (auto)
- RA Bill Date (auto)
- Invoice Date
- Invoice No
- Filing Month
- Taxable Value (auto from RA Bill Basic Amount)
- GST Rate (auto 18%)
- IGST - *Auto-calculated*
- Invoice Value - *Auto-calculated*
- Interest
- Payment Date
- Payment Details
- Filed Status
- Sub Vendor (auto)
- Sub Vendor Email
- Remark

### 4. Project Summary Report

**Functionality:**
- Generate comprehensive project summary by JAN No
- Display complete project details
- Show all RA Bills with totals
- Export as JSON
- Print-friendly format
- Matching Excel VBA summary format

**Includes:**
- Project header information
- All project fields
- RA Bills table with:
  - RA Bill No
  - RA Bill Date
  - Basic Amount
  - Deduction
  - Net Pay
- Totals row (sum of all amounts)

### 5. Bulk Upload

**Functionality:**
- Download CSV template
- Upload multiple projects at once
- Validate each row
- Show success/error for each project
- Auto-detect company from JAN No
- Progress tracking

### 6. Export & Download

**Available Exports:**
- Project Master → CSV
- RA Bills → CSV
- GST Entries → CSV
- Project Summary → JSON

---

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database operations
- **PostgreSQL** - Production database (SQLite for development)
- **Pydantic** - Data validation
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Alembic** - Database migrations

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **React Query** - Data fetching
- **Zustand** - State management
- **React Hook Form** - Form handling
- **Zod** - Schema validation

---

## 🏛️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │ Projects │  │ RA Bills │  │   GST    │              │
│  └──────────┘  └──────────┘  └──────────┘              │
│       │             │             │                     │
│       └─────────────┴─────────────┘                     │
│                    │                                     │
│              React Query                                 │
└────────────────────┼─────────────────────────────────────┘
                     │ HTTP/REST
┌────────────────────┼─────────────────────────────────────┐
│              Backend (FastAPI)                            │
│  ┌──────────────────────────────────────────┐            │
│  │         API Endpoints                    │            │
│  │  /projects  /ra-bills  /gst-entries     │            │
│  └──────────────────────────────────────────┘            │
│                    │                                       │
│  ┌──────────────────────────────────────────┐            │
│  │      Business Logic Services             │            │
│  │  • AakarService (Company detection)      │            │
│  │  • CalculationService (Auto-calc)        │            │
│  │  • ValidationService (Business rules)    │            │
│  │  • ReportService (Summaries)            │            │
│  │  • ExportService (CSV/JSON)             │            │
│  └──────────────────────────────────────────┘            │
│                    │                                       │
│  ┌──────────────────────────────────────────┐            │
│  │         SQLAlchemy ORM                    │            │
│  └──────────────────────────────────────────┘            │
└────────────────────┼─────────────────────────────────────┘
                     │
┌────────────────────┼─────────────────────────────────────┐
│              Database (PostgreSQL/SQLite)                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐               │
│  │ Projects │  │ RA Bills │  │   GST    │               │
│  └──────────┘  └──────────┘  └──────────┘               │
└───────────────────────────────────────────────────────────┘
```

### Key Design Principles

1. **JAN No as Primary Key** - All modules link through JAN No
2. **Auto-calculations** - All VBA formulas converted to backend services
3. **Data consistency** - Database constraints ensure integrity
4. **Separation of concerns** - UI, business logic, and data layers separated
5. **RESTful API** - Clean API design for frontend consumption

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+**
- **Node.js 18+** and npm
- **PostgreSQL 14+** (for production)
- **Git**

### Quick Start (SQLite - Development)

#### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd "web dashboard"
```

#### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# The app uses SQLite by default (no database setup needed)
# Start the server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`

#### 3. Frontend Setup

```bash
# Navigate to frontend (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

#### 4. Create Admin User

Visit `http://localhost:8000/docs` (FastAPI Swagger UI) and use the `/api/v1/auth/register` endpoint:

```json
{
  "username": "admin",
  "email": "admin@aakar.com",
  "password": "admin123",
  "full_name": "Admin User",
  "role": "admin"
}
```

Or use the login endpoint with the same credentials.

#### 5. Access the Application

1. Open `http://localhost:5173`
2. Login with your credentials
3. Start using the system!

---

### Production Setup (PostgreSQL)

#### 1. Install PostgreSQL

**Windows:**
- Download from [PostgreSQL Downloads](https://www.postgresql.org/download/windows/)
- Install and note the password for `postgres` user

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

#### 2. Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database and user
CREATE DATABASE aakar_pm_db;
CREATE USER aakar_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE aakar_pm_db TO aakar_user;
\q
```

#### 3. Configure Backend

Create `backend/.env` file:

```env
# Database
DATABASE_URL=postgresql://aakar_user:your_secure_password@localhost:5432/aakar_pm_db

# Security
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000,https://yourdomain.com
```

#### 4. Update Backend Config

Edit `backend/app/core/config.py`:

```python
DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://aakar_user:your_secure_password@localhost:5432/aakar_pm_db")
```

#### 5. Run Migrations

```bash
cd backend

# Initialize Alembic (if not already done)
alembic init alembic

# Create migration
alembic revision --autogenerate -m "Initial migration"

# Apply migration
alembic upgrade head
```

#### 6. Start Backend

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 7. Frontend Setup (Same as Development)

```bash
cd frontend
npm install
npm run dev
```

---

## 📖 Workflow & Usage

### Typical Workflow

#### 1. Add Project to Project Master

1. Navigate to **Project Master**
2. Click **"Add New Project"**
3. Enter **JAN No** (e.g., `10137` for AEC or `20245` for AIEPL)
4. Company auto-detects: `10/100` = AEC, `20/200` = AIEPL
5. Fill in project details
6. **Work Duration** and **Work Value + GST** auto-calculate
7. Click **"Save Project"**

#### 2. Create RA Bill

1. Navigate to **RA Bills**
2. Click **"New RA Bill"**
3. Enter **JAN No** - Project details auto-load
4. Enter **RA Bill No** and **RA Bill Date**
5. Enter **Basic Amount**
6. Enter **Deduction** (if any)
7. **Net Pay** auto-calculates = Basic - Deduction
8. Click **"Save RA Bill"**

#### 3. Create GST Entry

1. Navigate to **GST Entries**
2. Click **"New GST Entry"**
3. Enter **JAN No** - Project details auto-load
4. Select **RA Bill No** from dropdown
5. **Taxable Value**, **IGST**, and **Invoice Value** auto-calculate
6. Fill in invoice details, filing month, payment info
7. Click **"Save GST Entry"**

#### 4. Generate Project Summary

1. Navigate to **Project Summary**
2. Enter **JAN No**
3. Click **"Generate Summary Report"**
4. View complete project details with all RA Bills
5. Click **"Export"** to download JSON
6. Click **"Print"** for print-friendly view

#### 5. Bulk Upload Projects

1. Navigate to **Project Master**
2. Click **"Bulk Upload"**
3. Click **"Download CSV Template"**
4. Fill in project data (one project per row)
5. Upload the CSV file
6. Review success/error results

---

## 🔌 API Documentation

### Base URL
```
http://localhost:8000/api/v1
```

### Authentication
All endpoints (except `/auth/login` and `/auth/register`) require JWT token:

```
Authorization: Bearer <your-token>
```

### Key Endpoints

#### Projects
- `GET /projects/` - List all projects
- `GET /projects/by-jan/{jan_no}` - Get project by JAN No
- `POST /projects/` - Create new project
- `PUT /projects/{id}` - Update project
- `DELETE /projects/{id}` - Delete project

#### RA Bills
- `GET /ra-bills/` - List all RA Bills
- `GET /ra-bills/by-jan/{jan_no}` - Get RA Bills by JAN No
- `POST /ra-bills/` - Create new RA Bill
- `PUT /ra-bills/{id}` - Update RA Bill
- `DELETE /ra-bills/{id}` - Delete RA Bill

#### GST Entries
- `GET /gst-entries/` - List all GST entries
- `POST /gst-entries/` - Create new GST entry
- `PUT /gst-entries/{id}` - Update GST entry
- `DELETE /gst-entries/{id}` - Delete GST entry

#### Reports
- `GET /reports/project-summary-by-jan/{jan_no}` - Get project summary
- `GET /reports/dashboard` - Get dashboard statistics

#### Exports
- `GET /exports/projects/csv` - Export all projects
- `GET /exports/ra-bills/csv` - Export all RA Bills
- `GET /exports/gst-entries/csv` - Export all GST entries
- `GET /exports/project-summary/{jan_no}` - Export project summary JSON

### Interactive API Docs

Visit `http://localhost:8000/docs` for Swagger UI with interactive API testing.

---

## 🗄️ Database Schema

### Projects Table
- Primary Key: `id`
- Unique: `jan_no` (used as business key)
- Links to: RA Bills, GST Entries

### RA Bills Table
- Primary Key: `id`
- Foreign Key: `jan_no` → Projects
- Auto-calculated: `net_pay`

### GST Entries Table
- Primary Key: `id`
- Foreign Key: `jan_no` → Projects
- Foreign Key: `ra_bill_no` → RA Bills
- Auto-calculated: `igst_amount`, `invoice_value`

### Relationships
```
Projects (1) ──→ (Many) RA Bills
Projects (1) ──→ (Many) GST Entries
RA Bills (1) ──→ (Many) GST Entries
```

---

## 🚢 Deployment

### Backend Deployment

#### Using Docker (Recommended)

```dockerfile
# Dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
docker build -t aakar-pm-backend .
docker run -p 8000:8000 --env-file .env aakar-pm-backend
```

#### Using Gunicorn (Production)

```bash
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Frontend Deployment

#### Build for Production

```bash
cd frontend
npm run build
```

The `dist/` folder contains production-ready files.

#### Deploy to Vercel/Netlify

1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Add environment variables if needed

#### Using Nginx

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 🔐 Security Considerations

1. **Environment Variables** - Never commit `.env` files
2. **SECRET_KEY** - Use strong, random secret keys in production
3. **CORS** - Configure allowed origins properly
4. **Database** - Use strong passwords and limit access
5. **HTTPS** - Always use HTTPS in production
6. **JWT Expiration** - Tokens expire after 30 minutes (configurable)

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
pytest
```

### Frontend Tests

```bash
cd frontend
npm test
```

---

## 📝 VBA to Python Conversion

All VBA macro logic has been converted to Python backend services:

| VBA Module | Python Service | Location |
|------------|---------------|----------|
| `modProjects.bas` | `ProjectService` | `backend/app/services/` |
| `modBilling.bas` | `CalculationService` | `backend/app/services/calculation_service.py` |
| `modGST.bas` | `GSTService` | `backend/app/services/` |
| `modSummary.bas` | `ReportService` | `backend/app/services/report_service.py` |
| `modHelpers.bas` | Various utilities | `backend/app/services/` |
| `frmProjectEntry.frm` | `AddProjectForm` | `frontend/src/components/AddProjectForm.tsx` |
| `frmRABillEntry.frm` | `AddRABillForm` | `frontend/src/components/AddRABillForm.tsx` |
| `frmGSTEntry.frm` | `AddGSTEntryForm` | `frontend/src/components/AddGSTEntryForm.tsx` |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is proprietary software for Aakar Group.

---

## 👥 Support

For issues, questions, or contributions, please contact the development team.

---

## 🎉 Acknowledgments

- Built for **Aakar Engineers & Contractors** and **Aakar Infra Engineers Pvt Ltd**
- Modern replacement for Excel VBA-based system
- All VBA logic faithfully converted to Python backend

---

**Version:** 1.0.0  
**Last Updated:** 2025  
**Status:** Production Ready

