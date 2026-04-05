const User = require('../../models/User');
const db = require('../../config/database');
const path = require('path');

// Use in-memory database for tests
process.env.DB_PATH = ':memory:';

describe('User Model', () => {
  beforeAll((done) => {
    // Initialize test database
    db.serialize(() => {
      db.run(`
        CREATE TABLE users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          name TEXT NOT NULL,
          role_id INTEGER NOT NULL,
          status TEXT DEFAULT 'active',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (role_id) REFERENCES roles(id)
        )
      `);

      db.run(`
        CREATE TABLE roles (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL,
          description TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      db.run(`
        CREATE TABLE permissions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL,
          description TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      db.run(`
        CREATE TABLE role_permissions (
          role_id INTEGER NOT NULL,
          permission_id INTEGER NOT NULL,
          PRIMARY KEY (role_id, permission_id),
          FOREIGN KEY (role_id) REFERENCES roles(id),
          FOREIGN KEY (permission_id) REFERENCES permissions(id)
        )
      `);

      // Insert test role
      db.run(
        `INSERT INTO roles (id, name, description) VALUES (?, ?, ?)`,
        [1, 'viewer', 'View only'],
        done
      );
    });
  });

  test('should create a new user', async () => {
    const user = await User.create(
      'test@example.com',
      'password123',
      'Test User',
      'viewer'
    );

    expect(user).toBeDefined();
    expect(user.email).toBe('test@example.com');
    expect(user.name).toBe('Test User');
  });

  test('should find user by email', async () => {
    const user = await User.findByEmail('test@example.com');

    expect(user).toBeDefined();
    expect(user.email).toBe('test@example.com');
  });

  test('should find user by id', async () => {
    const user = await User.findByEmail('test@example.com');
    const foundUser = await User.findById(user.id);

    expect(foundUser).toBeDefined();
    expect(foundUser.id).toBe(user.id);
  });

  test('should verify password correctly', async () => {
    const user = await User.findByEmail('test@example.com');
    const isValid = await User.verifyPassword('password123', user.password);

    expect(isValid).toBe(true);
  });

  test('should reject invalid password', async () => {
    const user = await User.findByEmail('test@example.com');
    const isValid = await User.verifyPassword('wrongpassword', user.password);

    expect(isValid).toBe(false);
  });

  test('should not create user with duplicate email', async () => {
    try {
      await User.create('test@example.com', 'password123', 'Another User', 'viewer');
      expect(false).toBe(true); // Should not reach here
    } catch (error) {
      expect(error).toBeDefined();
    }
  });
});
