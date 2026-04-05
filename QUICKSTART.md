# Quick Start Guide

Get the Finance Dashboard Backend running in 3 minutes.

## Prerequisites
- Node.js v14+ installed
- npm installed

## Installation Steps

### 1. Navigate to project directory
```bash
cd finance-dashboard-backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Initialize database with sample data
```bash
npm run seed
```

Output will show:
```
Database seeded successfully!

Sample Users:
  Admin:   admin@finance.local / admin123456
  Analyst: analyst@finance.local / analyst123456
  Viewer:  viewer@finance.local / viewer123456
```

### 4. Start the server
```bash
npm start
```

You should see:
```
========================================
Finance Dashboard Backend API
Server running on http://localhost:3000
========================================
```

## Server is Ready!

### Test the Server

Open a new terminal and run:
```bash
curl http://localhost:3000/health
```

Expected Response:
```json
{"status":"ok","message":"Finance Backend API is running"}
```

## Login & Get Authentication Token

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"analyst@finance.local","password":"analyst123456"}'
```

You'll receive a response with a `token`. Copy this token.

## Create Your First Financial Record

Using the token you received:
```bash
curl -X POST http://localhost:3000/api/records \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "amount": 5000,
    "type": "income",
    "category": "Salary",
    "date": "2024-01-15",
    "description": "Monthly salary"
  }'
```

## View Dashboard Summary

```bash
curl http://localhost:3000/api/dashboard/summary/overview \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Response example:
```json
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

## Run Tests

```bash
npm test
```

For watch mode:
```bash
npm run test:watch
```

## Need More Help?

- **Full API Documentation**: See [README.md](README.md)
- **API Testing Examples**: See [API_TESTING.md](API_TESTING.md)
- **Assignment Requirements**: See [ASSIGNMENT.md](ASSIGNMENT.md)

## Reset Database

If you need to start fresh:
```bash
# Stop the server (Ctrl+C)

# Delete the database
rm finance.db

# Reseed
npm run seed

# Restart
npm start
```

## Available Roles & Permissions

### Viewer Account
- **Email**: viewer@finance.local
- **Password**: viewer123456
- **Can**: View dashboard and records
- **Cannot**: Create or modify records

### Analyst Account
- **Email**: analyst@finance.local
- **Password**: analyst123456
- **Can**: View, create, update, delete own records
- **Cannot**: Manage users

### Admin Account
- **Email**: admin@finance.local
- **Password**: admin123456
- **Can**: Everything (full system access)

## Development Mode

For auto-reload during development:
```bash
npm run dev
```

This uses nodemon to automatically restart the server when files change.

## Troubleshooting

### Port Already in Use
Change the port in `.env`:
```env
PORT=3001
```

Then restart the server.

### Database Error
Delete `finance.db` and re-run `npm run seed`

### Authentication Failed
- Verify token format: `Authorization: Bearer <token>`
- Token expires after 7 days (check `.env` for `JWT_EXPIRY`)
- Login again to get a fresh token

### Permission Denied
Your account role might not have access to that endpoint. Try with admin account.

## Next Steps

1. Explore the full API using curl commands from [API_TESTING.md](API_TESTING.md)
2. Integrate with a frontend application
3. Review the codebase architecture in [README.md](README.md#project-structure)
4. Run tests with `npm test`
5. Check [ASSIGNMENT.md](ASSIGNMENT.md) to see how requirements are met

---

**Happy coding!** 🎉
