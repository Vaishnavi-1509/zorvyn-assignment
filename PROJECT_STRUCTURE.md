# Project File Structure & Overview

Complete listing of all project files with descriptions.

## Root Files

| File | Purpose |
|------|---------|
| `index.js` | Main Express application entry point |
| `package.json` | Project dependencies and scripts |
| `.env` | Environment configuration (created from .env.example) |
| `.env.example` | Environment template |
| `.gitignore` | Git ignore patterns |
| `jest.config.js` | Jest testing configuration |

## Documentation

| File | Purpose |
|------|---------|
| `README.md` | Complete API documentation and setup guide |
| `QUICKSTART.md` | 3-minute quick start guide |
| `API_TESTING.md` | Curl command examples for testing |
| `ASSIGNMENT.md` | How this project meets assignment requirements |
| `PROJECT_STRUCTURE.md` | This file |

## Directory: `/config`

Database configuration and initialization.

| File | Purpose |
|------|---------|
| `database.js` | SQLite database setup, schema creation, and connection |

**Key Functions:**
- Initializes all database tables on startup
- Creates indexes for performance
- Exports db connection for models to use

## Directory: `/models`

Business logic and database operations (Data Access Layer).

| File | Purpose |
|------|---------|
| `User.js` | User model with CRUD operations and auth methods |
| `FinancialRecord.js` | Financial record model with filtering and analytics |
| `Role.js` | Role and permission management |

**User.js Features:**
- Create users with hashed passwords
- Find users by ID or email
- Verify passwords with bcryptjs
- Get user permissions
- Change user roles

**FinancialRecord.js Features:**
- Create, read, update, and soft-delete records
- Complex filtering by type, category, date
- Analytics: stats, category breakdown, monthly trends, recent activity

**Role.js Features:**
- Create and manage roles
- Assign permissions to roles
- Check permission membership

## Directory: `/middleware`

Request interceptors for authentication, authorization, and validation.

| File | Purpose |
|------|---------|
| `auth.js` | JWT verification and role-based authorization |
| `validation.js` | Input validation using Joi schemas |

**auth.js Features:**
- `authenticateToken()` - Verify JWT tokens
- `authorizeRole()` - Check user role membership
- `authorizePermission()` - Check specific permission

**validation.js Features:**
- Joi schema definitions for all endpoints
- `validate()` middleware for body validation
- `validateQuery()` middleware for query parameter validation
- Detailed error messages for validation failures

## Directory: `/routes`

API endpoint definitions and request handling.

| File | Purpose |
|------|---------|
| `auth.js` | Authentication endpoints (register, login, profile) |
| `users.js` | User management (list, get, update, change role) |
| `records.js` | Financial records CRUD and filtering |
| `dashboard.js` | Analytics and summary endpoints |

**auth.js Endpoints:**
- POST `/auth/register` - Create new user
- POST `/auth/login` - Authenticate and get token
- GET `/auth/me` - Get current user profile

**users.js Endpoints:**
- GET `/users` - List all users (admin only)
- GET `/users/:userId` - Get specific user
- PUT `/users/:userId` - Update user
- PUT `/users/:userId/role` - Change role (admin only)
- PUT `/users/:userId/activate` - Activate user (admin only)
- PUT `/users/:userId/deactivate` - Deactivate user (admin only)

**records.js Endpoints:**
- POST `/records` - Create record (analyst+ only)
- GET `/records` - List records with filtering
- GET `/records/my-records/list` - List own records
- GET `/records/:recordId` - Get single record
- PUT `/records/:recordId` - Update record (analyst+ only)
- DELETE `/records/:recordId` - Soft delete record (analyst+ only)

**dashboard.js Endpoints:**
- GET `/dashboard/summary/overview` - Summary statistics
- GET `/dashboard/summary/categories` - Category breakdown
- GET `/dashboard/summary/monthly-trends` - Monthly trends
- GET `/dashboard/summary/recent-activity` - Recent transactions
- GET `/dashboard/summary/dashboard` - Comprehensive dashboard

## Directory: `/scripts`

Utility scripts for development and maintenance.

| File | Purpose |
|------|---------|
| `seed.js` | Initialize database with roles, permissions, and sample users |

**Features:**
- Creates 3 roles (viewer, analyst, admin)
- Creates 7 permissions
- Assigns permissions to roles appropriately
- Creates 3 sample users for testing
- Generates 20 sample financial records
- Prevents duplicate seeding

## Directory: `/__tests__`

Unit and integration tests.

| File | Purpose |
|------|---------|
| `models/User.test.js` | Jest tests for User model |

**Test Coverage:**
- User creation
- Email lookup
- ID lookup
- Password verification
- Duplicate user prevention

**Run Tests:**
```bash
npm test              # Run all tests once
npm run test:watch   # Run tests in watch mode
npm test -- --coverage  # Run with coverage report
```

## Database Schema

### users Table
```sql
id INTEGER PRIMARY KEY
email TEXT UNIQUE NOT NULL
password TEXT NOT NULL (hashed)
name TEXT NOT NULL
role_id INTEGER (FK to roles)
status TEXT (active|inactive)
created_at TIMESTAMP
updated_at TIMESTAMP
```

### roles Table
```sql
id INTEGER PRIMARY KEY
name TEXT UNIQUE (viewer|analyst|admin)
description TEXT
created_at TIMESTAMP
```

### permissions Table
```sql
id INTEGER PRIMARY KEY
name TEXT UNIQUE (view:dashboard, create:records, etc.)
description TEXT
created_at TIMESTAMP
```

### role_permissions Table (Junction)
```sql
role_id INTEGER (FK to roles)
permission_id INTEGER (FK to permissions)
PRIMARY KEY (role_id, permission_id)
```

### financial_records Table
```sql
id INTEGER PRIMARY KEY
user_id INTEGER (FK to users)
amount REAL NOT NULL
type TEXT (income|expense)
category TEXT NOT NULL
description TEXT
date DATE NOT NULL
is_deleted INTEGER (0|1)
created_at TIMESTAMP
updated_at TIMESTAMP
```

## npm Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `start` | `node index.js` | Start production server |
| `dev` | `nodemon index.js` | Start with auto-reload |
| `test` | `jest --coverage` | Run all tests with coverage |
| `test:watch` | `jest --watch` | Run tests in watch mode |
| `seed` | `node scripts/seed.js` | Initialize database |

## Environment Variables

`.env` file configuration:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_PATH=./finance.db

# JWT
JWT_SECRET=<your-secret-key>
JWT_EXPIRY=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

## Architecture Overview

```
Client Requests
    ↓
Express App (index.js)
    ↓
Routes (/routes/*)
    ↓
Middleware
    ├─ authentication (JWT verification)
    ├─ authorization (role/permission checking)
    └─ validation (input validation)
    ↓
Controller/Handler Logic
    ↓
Models (/models/*)
    ↓
SQLite Database (finance.db)
```

## Key Dependencies

- **express**: Web framework
- **sqlite3**: Database driver
- **jsonwebtoken**: JWT authentication
- **bcryptjs**: Password hashing
- **joi**: Input validation
- **cors**: Cross-origin requests
- **dotenv**: Environment variables
- **jest**: Testing framework
- **nodemon**: Development auto-reload


## Testing Coverage

Unit tests for:
- User creation and retrieval
- Password verification
- Duplicate prevention
- Authentication and authorization flow

## Code Quality Standards

 **Applied:**
- Clear naming conventions
- Consistent indentation (2 spaces)
- Comments for complex logic
- Error handling on all async operations
- Input validation on all endpoints
- Role-based access control
- HTTP status code standards

## Performance Optimizations

- Database indexes on frequently queried columns
- Pagination to limit response size
- Soft deletes to avoid cascading deletes
- Efficient query filtering
- Prepared statements prevent SQL injection

---

**Generated:** 2024
**Status:** Production Ready (minor-scale deployments)
**Version:** 1.0.0
