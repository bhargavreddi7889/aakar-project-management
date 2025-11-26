# Commercial Project Management System - Backend API

FastAPI-based backend that replaces Excel + VBA macro system with modern REST API.

## 🏗️ Architecture

- **Framework**: FastAPI 0.104+
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Authentication**: JWT tokens
- **Validation**: Pydantic schemas
- **Business Logic**: Service layer (converted from VBA macros)

## 📁 Project Structure

```
backend/
├── app/
│   ├── api/v1/endpoints/     # API route handlers
│   │   ├── auth.py           # Authentication
│   │   ├── projects.py       # Project management
│   │   ├── ra_bills.py       # RA Billing
│   │   ├── gst_entries.py    # GST entries
│   │   └── reports.py        # Reports & summaries
│   ├── core/                 # Core functionality
│   │   ├── config.py         # Configuration
│   │   └── security.py       # Auth & security
│   ├── db/                   # Database
│   │   ├── base.py           # Base model
│   │   └── session.py        # DB session
│   ├── models/               # SQLAlchemy models
│   │   ├── user.py
│   │   ├── project.py
│   │   ├── ra_bill.py
│   │   └── gst_entry.py
│   ├── schemas/              # Pydantic schemas
│   │   ├── user.py
│   │   ├── project.py
│   │   ├── ra_bill.py
│   │   └── gst_entry.py
│   ├── services/             # Business logic (VBA → Python)
│   │   ├── calculation_service.py    # All calculations
│   │   ├── validation_service.py     # Validations
│   │   └── report_service.py         # Reports
│   └── main.py               # Application entry point
└── requirements.txt
```

## 🚀 Setup & Installation

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update:

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/project_management

# Security
SECRET_KEY=your-secret-key-minimum-32-characters
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 3. Setup Database

```bash
# Create PostgreSQL database
createdb project_management

# Tables will be created automatically on first run
# For migrations, use Alembic:
alembic init alembic
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

### 4. Run Development Server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API will be available at: `http://localhost:8000`
Interactive docs: `http://localhost:8000/docs`

## 🔐 Authentication

### Register
```bash
POST /api/v1/auth/register
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "full_name": "Full Name"
}
```

### Login
```bash
POST /api/v1/auth/login
Form Data:
  username: username
  password: password123

Response:
{
  "access_token": "eyJ...",
  "token_type": "bearer"
}
```

### Use Token
Add header to all authenticated requests:
```
Authorization: Bearer eyJ...
```

## 📊 API Endpoints

### Projects
- `POST /api/v1/projects/` - Create project
- `GET /api/v1/projects/` - List projects
- `GET /api/v1/projects/{id}` - Get project
- `PUT /api/v1/projects/{id}` - Update project
- `DELETE /api/v1/projects/{id}` - Delete project
- `GET /api/v1/projects/{id}/summary` - Project summary

### RA Bills
- `POST /api/v1/ra-bills/` - Create RA bill (auto-calculates all amounts)
- `GET /api/v1/ra-bills/` - List bills
- `GET /api/v1/ra-bills/{id}` - Get bill
- `PUT /api/v1/ra-bills/{id}` - Update bill
- `POST /api/v1/ra-bills/{id}/payment` - Record payment
- `DELETE /api/v1/ra-bills/{id}` - Delete bill

### GST Entries
- `POST /api/v1/gst-entries/` - Create GST entry
- `GET /api/v1/gst-entries/` - List entries
- `GET /api/v1/gst-entries/{id}` - Get entry
- `PUT /api/v1/gst-entries/{id}` - Update entry
- `DELETE /api/v1/gst-entries/{id}` - Delete entry

### Reports
- `GET /api/v1/reports/dashboard` - Dashboard stats
- `GET /api/v1/reports/projects-summary` - All projects summary
- `GET /api/v1/reports/gst-summary` - GST summary
- `GET /api/v1/reports/outstanding-bills` - Outstanding bills

## 💼 Business Logic (VBA Conversion)

### RA Bill Calculation Logic

The `CalculationService` converts VBA calculation macros to Python:

```python
# VBA Formula:
# Net Pay = Gross - Retention - Advance - Other Deductions + GST

# Python Implementation:
calculations = CalculationService.calculate_ra_bill(
    gross_amount=100000,
    retention_percent=10,
    advance_deduction=5000,
    other_deductions=1000,
    is_interstate=False  # CGST+SGST vs IGST
)

# Returns:
# {
#   "retention_amount": 10000,
#   "amount_before_gst": 84000,
#   "cgst_amount": 7560,
#   "sgst_amount": 7560,
#   "total_gst": 15120,
#   "net_payable": 99120
# }
```

### GST Calculation

```python
# Intrastate: CGST (9%) + SGST (9%)
# Interstate: IGST (18%)

gst = CalculationService.calculate_gst(
    taxable_amount=100000,
    is_interstate=False
)
```

### Validations

```python
# All VBA validation logic converted to ValidationService
ValidationService.validate_project_code(db, "PRJ001")
ValidationService.validate_bill_number(db, "BILL001")
ValidationService.validate_retention_percent(10.5)
ValidationService.validate_payment_amount(bill, payment)
```

## 🧪 Testing

```bash
# Run tests
pytest

# With coverage
pytest --cov=app tests/
```

## 📝 Database Models

### Project
- Project master data
- Contract values
- GST configuration
- Status tracking

### RABill
- Running Account bills
- Auto-calculated amounts (retention, GST, net pay)
- Payment tracking
- Links to projects

### GSTEntry
- Input/Output GST transactions
- Invoice tracking
- GST calculations
- Links to projects and bills

### User
- Authentication
- Role-based access
- Activity tracking

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Role-based access control
- SQL injection prevention (SQLAlchemy ORM)
- Input validation (Pydantic)
- CORS configuration

## 📈 Performance

- Connection pooling (SQLAlchemy)
- Async capabilities (FastAPI)
- Pagination support
- Efficient queries with ORM
- Response caching ready

## 🚢 Production Deployment

```bash
# Use Gunicorn with Uvicorn workers
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000

# Or use Docker
docker build -t project-management-api .
docker run -p 8000:8000 project-management-api
```

## 📚 Additional Resources

- FastAPI Docs: https://fastapi.tiangolo.com/
- SQLAlchemy Docs: https://docs.sqlalchemy.org/
- Pydantic Docs: https://docs.pydantic.dev/

