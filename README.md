# Finance Dashboard Backend API

A comprehensive backend system for a finance dashboard with role-based access control, financial record management, and analytics.

## Features

### Core Features
- **User & Role Management** - Create users, assign roles, manage permissions
- **Financial Records** - CRUD operations for transactions (income/expense)
- **Dashboard Analytics** - Summary data, category breakdown, monthly trends
- **Access Control** - Role-based permissions (Viewer, Analyst, Admin)
- **Input Validation** - Comprehensive validation using Joi
- **Error Handling** - Structured error responses with appropriate HTTP status codes

### Additional Features
- **JWT Authentication** - Token-based authentication for API access
- **Pagination** - Support for limit/offset pagination
- **Soft Delete** - Records are soft-deleted and can be restored
- **Unit Tests** - Jest-based test suite
- **Database Seeding** - Pre-populate with sample users and data

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** SQLite
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Validation:** Joi
- **Testing:** Jest
- **Environment:** dotenv

## Project Structure

```
finance-dashboard-backend/
├── config/
│   └── database.js              # SQLite database configuration
├── models/
│   ├── User.js                  # User model with auth methods
│   ├── FinancialRecord.js        # Financial record model
│   └── Role.js                  # Role and permission management
├── routes/
│   ├── auth.js                  # Authentication endpoints
│   ├── users.js                 # User management endpoints
│   ├── records.js               # Financial records endpoints
│   └── dashboard.js             # Dashboard/analytics endpoints
├── middleware/
│   ├── auth.js                  # Authentication & authorization middleware
│   └── validation.js            # Input validation middleware
├── scripts/
│   └── seed.js                  # Database seeding script
├── __tests__/
│   └── models/
│       └── User.test.js         # User model tests
├── index.js                     # Main Express app
├── .env.example                 # Environment variables template
├── package.json                 # Dependencies
└── README.md                    # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone/Navigate to project directory**
   ```bash
   cd finance-dashboard-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   
   # Edit .env with your configuration (optional, defaults are provided)
   ```

4. **Seed the database with sample data**
   ```bash
   npm run seed
   ```

5. **Start the server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

The API will be available at `http://localhost:3000`

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}

Response: 201 Created
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "viewer"
  }
}
```

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "viewer"
  }
}
```

#### Get Current User
```
GET /auth/me
Authorization: Bearer <token>

Response: 200 OK
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "viewer",
    "permissions": ["view:dashboard", "view:records"]
  }
}
```

### User Management Endpoints (Admin Only)

#### Get All Users
```
GET /users?limit=10&offset=0
Authorization: Bearer <token>

Response: 200 OK
{
  "users": [...],
  "pagination": { "limit": 10, "offset": 0 }
}
```

#### Get User by ID
```
GET /users/:userId
Authorization: Bearer <token>
```

#### Update User
```
PUT /users/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "status": "active" | "inactive",
  "password": "newpassword123"
}
```

#### Change User Role (Admin Only)
```
PUT /users/:userId/role
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "analyst" | "admin" | "viewer"
}
```

#### Deactivate User (Admin Only)
```
PUT /users/:userId/deactivate
Authorization: Bearer <token>
```

#### Activate User (Admin Only)
```
PUT /users/:userId/activate
Authorization: Bearer <token>
```

### Financial Records Endpoints

#### Create Record (Analyst/Admin Only)
```
POST /records
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1500.50,
  "type": "income" | "expense",
  "category": "Salary",
  "date": "2024-01-15",
  "description": "Monthly salary"
}

Response: 201 Created
{
  "message": "Financial record created successfully",
  "record": {
    "id": 1,
    "user_id": 1,
    "amount": 1500.50,
    "type": "income",
    "category": "Salary",
    "date": "2024-01-15",
    "description": "Monthly salary",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

#### Get All Records
```
GET /records?limit=20&offset=0&type=income&category=Salary&startDate=2024-01-01&endDate=2024-12-31
Authorization: Bearer <token>

Response: 200 OK
{
  "records": [...],
  "pagination": { "limit": 20, "offset": 0 },
  "filters": { "type": "income" }
}
```

#### Get My Records
```
GET /records/my-records/list?limit=20&offset=0
Authorization: Bearer <token>
```

#### Get Record by ID
```
GET /records/:recordId
Authorization: Bearer <token>
```

#### Update Record (Analyst/Admin Only)
```
PUT /records/:recordId
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 1600.00,
  "description": "Updated description"
}
```

#### Delete Record (Analyst/Admin Only)
```
DELETE /records/:recordId
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Record deleted successfully"
}
```

### Dashboard Endpoints

#### Get Overview Summary
```
GET /dashboard/summary/overview
Authorization: Bearer <token>

Response: 200 OK
{
  "type": "summary",
  "period": "all-time",
  "data": {
    "total_income": 15000.50,
    "total_expenses": 3500.25,
    "net_balance": 11500.25,
    "total_records": 45,
    "category_count": 8
  }
}
```

#### Get Category Breakdown
```
GET /dashboard/summary/categories
Authorization: Bearer <token>

Response: 200 OK
{
  "type": "category_breakdown",
  "data": [
    {
      "category": "Salary",
      "type": "income",
      "count": 12,
      "total": 60000
    },
    {
      "category": "Groceries",
      "type": "expense",
      "count": 24,
      "total": 1200
    }
  ]
}
```

#### Get Monthly Trends
```
GET /dashboard/summary/monthly-trends?months=12
Authorization: Bearer <token>

Response: 200 OK
{
  "type": "monthly_trends",
  "period": "last_12_months",
  "data": [
    {
      "month": "2024-01",
      "income": 5000,
      "expenses": 1200,
      "net": 3800
    }
  ]
}
```

#### Get Recent Activity
```
GET /dashboard/summary/recent-activity?limit=10
Authorization: Bearer <token>

Response: 200 OK
{
  "type": "recent_activity",
  "data": [...]
}
```

#### Get Comprehensive Dashboard
```
GET /dashboard/summary/dashboard
Authorization: Bearer <token>

Response: 200 OK
{
  "type": "comprehensive_dashboard",
  "user_id": 1,
  "summary": {...},
  "category_breakdown": [...],
  "monthly_trends": [...],
  "recent_activity": [...]
}
```

## User Roles & Permissions

### Viewer
- View dashboard data
- View own records
- Cannot create/modify records
- Cannot manage users

**Permissions:** `view:dashboard`, `view:records`

### Analyst
- View dashboard data
- View own records
- Create records
- Update own records
- Delete own records
- Cannot manage users
- Cannot see other users' records

**Permissions:** `view:dashboard`, `view:records`, `create:records`, `update:records`, `delete:records`

### Admin
- Full system access
- Manage users
- Assign roles
- View all records
- Manage financial records
- Access all dashboard data

**Permissions:** All

## Default Sample Users

After running `npm run seed`, the following users are available:

| Email | Password | Role |
|-------|----------|------|
| admin@finance.local | admin123456 | Admin |
| analyst@finance.local | analyst123456 | Analyst |
| viewer@finance.local | viewer123456 | Viewer |

## Error Handling

The API uses standard HTTP status codes:

- **200 OK** - Successful request
- **201 Created** - Resource created successfully
- **400 Bad Request** - Invalid input/validation error
- **401 Unauthorized** - Missing or invalid authentication token
- **403 Forbidden** - Insufficient permissions
- **404 Not Found** - Resource not found
- **409 Conflict** - Resource conflict (e.g., duplicate email)
- **500 Internal Server Error** - Server error

### Error Response Format
```json
{
  "error": "Error message",
  "details": [
    {
      "field": "email",
      "message": "email must be a valid email"
    }
  ]
}
```

## Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage report
npm test -- --coverage
```

## Database Schema

### Users Table
- `id` - Primary key
- `email` - Unique email address
- `password` - Hashed password
- `name` - User's name
- `role_id` - Foreign key to roles
- `status` - 'active' or 'inactive'
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Roles Table
- `id` - Primary key
- `name` - Role name (unique)
- `description` - Role description
- `created_at` - Creation timestamp

### Permissions Table
- `id` - Primary key
- `name` - Permission name (unique)
- `description` - Permission description
- `created_at` - Creation timestamp

### Role-Permissions Junction Table
- `role_id` - Foreign key to roles
- `permission_id` - Foreign key to permissions

### Financial Records Table
- `id` - Primary key
- `user_id` - Foreign key to users
- `amount` - Transaction amount
- `type` - 'income' or 'expense'
- `category` - Transaction category
- `description` - Optional description
- `date` - Transaction date
- `is_deleted` - Soft delete flag
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

## Key Design Decisions

### 1. SQLite Database
- **Reason:** Lightweight, no external setup required, perfect for development and testing
- **Trade-off:** Not suitable for large-scale production; can migrate to PostgreSQL for scaling

### 2. Soft Deletes
- **Reason:** Allows for data recovery and maintains referential integrity
- **Implementation:** Financial records use `is_deleted` flag instead of hard deletion

### 3. JWT Authentication
- **Reason:** Stateless authentication suitable for REST APIs
- **Benefits:** Scalable, no session management needed, suitable for microservices

### 4. Role-Based Access Control
- **Reason:** Clear separation of concerns with permission-based system
- **Benefits:** Flexible, easily extensible with new roles/permissions

### 5. Input Validation
- **Reason:** Joi provides comprehensive schema validation
- **Benefits:** Clear error messages, automatic type coercion where appropriate

## Assumptions

1. **User Registration:** All new users start with the 'viewer' role
2. **Financial Records:** Only Analysts and Admins can create/modify records
3. **Privacy:** Users can only see their own records unless they are admins
4. **Admin Actions:** Admins cannot change their own role or deactivate themselves
5. **Soft Deletes:** Deleted records remain in database with `is_deleted=1`
6. **Date Format:** Financial record dates use ISO 8601 format (YYYY-MM-DD)

## Potential Enhancements

1. **Pagination Optimization**
   - Add total count in pagination response
   - Implement cursor-based pagination for large datasets

2. **Audit Logging**
   - Track all user actions on records
   - Maintain audit trail for compliance

3. **Advanced Filtering**
   - Full-text search on descriptions
   - Range queries for amounts
   - Complex filter combinations

4. **Rate Limiting**
   - Prevent API abuse
   - Implement per-user rate limits

5. **Export Functionality**
   - Export records to CSV/Excel
   - Generate PDF reports

6. **Notifications**
   - Email notifications for record creation
   - Monthly summary emails

7. **Budget Management**
   - Set monthly/yearly budgets
   - Alert on overspending

8. **Multi-Currency Support**
   - Support for multiple currencies
   - Conversion rates

## Troubleshooting

### Database Issues
- Delete `finance.db` file to reset the database
- Run `npm run seed` again to reinitialize

### Authentication Issues
- Ensure token is in `Authorization: Bearer <token>` format
- Check token expiry (default: 7 days)
- Clear token and login again

### Permission Denied
- Verify your user role using `/api/auth/me`
- Check API endpoint requirements

## Contributing

This is an assignment project. For improvements or bug fixes, please document the changes and include test coverage.


**API Status:** Run `GET /health` to check if the server is running.

**Built with:** Node.js, Express.js, SQLite, JWT Authentication
