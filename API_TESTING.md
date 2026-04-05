# Quick API Testing Guide

This guide provides quick curl commands to test the Finance Dashboard Backend API.

## Base URL
```
http://localhost:3000/api
```

## 1. Health Check
```bash
curl http://localhost:3000/health
```
Expected Response: `{"status": "ok", "message": "Finance Backend API is running"}`

## 2. Authentication

### Register a New User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "password123",
    "name": "New User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "analyst@finance.local",
    "password": "analyst123456"
  }'
```

This returns a token. Use this token for subsequent requests:
```bash
TOKEN="<paste-token-here>"
```

### Get Current User Profile
```bash
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

## 3. User Management (Admin Only)

### Get All Users
```bash
curl http://localhost:3000/api/users?limit=10&offset=0 \
  -H "Authorization: Bearer $TOKEN"
```

### Get Specific User
```bash
curl http://localhost:3000/api/users/1 \
  -H "Authorization: Bearer $TOKEN"
```

### Change User Role (Admin Only)
```bash
curl -X PUT http://localhost:3000/api/users/2/role \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "role": "analyst"
  }'
```

### Deactivate User (Admin Only)
```bash
curl -X PUT http://localhost:3000/api/users/2/deactivate \
  -H "Authorization: Bearer $TOKEN"
```

## 4. Financial Records

### Create a Record (Analyst/Admin Only)
```bash
curl -X POST http://localhost:3000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "amount": 1500.50,
    "type": "income",
    "category": "Salary",
    "date": "2024-01-15",
    "description": "Monthly salary"
  }'
```

### Get All Records
```bash
curl "http://localhost:3000/api/records?limit=20&offset=0" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Records with Filters
```bash
curl "http://localhost:3000/api/records?type=expense&category=Groceries&startDate=2024-01-01&endDate=2024-12-31" \
  -H "Authorization: Bearer $TOKEN"
```

### Get My Records
```bash
curl "http://localhost:3000/api/records/my-records/list?limit=10" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Single Record
```bash
curl http://localhost:3000/api/records/1 \
  -H "Authorization: Bearer $TOKEN"
```

### Update Record
```bash
curl -X PUT http://localhost:3000/api/records/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "amount": 1600.00,
    "description": "Updated salary"
  }'
```

### Delete Record
```bash
curl -X DELETE http://localhost:3000/api/records/1 \
  -H "Authorization: Bearer $TOKEN"
```

## 5. Dashboard Analytics

### Get Overview Summary
```bash
curl http://localhost:3000/api/dashboard/summary/overview \
  -H "Authorization: Bearer $TOKEN"
```

### Get Category Breakdown
```bash
curl http://localhost:3000/api/dashboard/summary/categories \
  -H "Authorization: Bearer $TOKEN"
```

### Get Monthly Trends
```bash
curl "http://localhost:3000/api/dashboard/summary/monthly-trends?months=12" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Recent Activity
```bash
curl "http://localhost:3000/api/dashboard/summary/recent-activity?limit=5" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Comprehensive Dashboard
```bash
curl http://localhost:3000/api/dashboard/summary/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

## Testing with Different Roles

### Admin Testing
```bash
# Login as admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@finance.local",
    "password": "admin123456"
  }'
```

### Analyst Testing
```bash
# Login as analyst
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "analyst@finance.local",
    "password": "analyst123456"
  }'
```

### Viewer Testing
```bash
# Login as viewer (should get 403 error when trying to create records)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "viewer@finance.local",
    "password": "viewer123456"
  }'
```

## Using Postman or Insomnia

1. Import the following variables:
   - `url`: http://localhost:3000/api
   - `token`: <your-jwt-token>

2. Use Bearer token in Authorization tab: `{{token}}`

3. Test all endpoints documented in the main README.md

## Expected Behavior

- **Viewer Role**: Can view dashboard and records but cannot create/modify
- **Analyst Role**: Can view, create, update, delete own records
- **Admin Role**: Full system access including user management

## Troubleshooting

If requests fail with `Cannot GET /api/auth/login`, ensure the server is running:
```bash
npm start
```

If you get authentication errors, regenerate a token by logging in again.
