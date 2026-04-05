const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(email, password, name, roleName = 'viewer') {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT id FROM roles WHERE name = ?`,
        [roleName],
        async (err, role) => {
          if (err) {
            return reject(err);
          }

          if (!role) {
            return reject(new Error(`Role ${roleName} not found`));
          }

          const hashedPassword = await bcrypt.hash(password, 10);

          db.run(
            `INSERT INTO users (email, password, name, role_id, status) VALUES (?, ?, ?, ?, ?)`,
            [email, hashedPassword, name, role.id, 'active'],
            (err) => {
              if (err) {
                return reject(err);
              }
              User.findByEmail(email).then(resolve).catch(reject);
            }
          );
        }
      );
    });
  }

  static async findById(userId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT u.*, r.name as role_name FROM users u 
         LEFT JOIN roles r ON u.role_id = r.id 
         WHERE u.id = ?`,
        [userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findByEmail(email) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT u.*, r.name as role_name FROM users u 
         LEFT JOIN roles r ON u.role_id = r.id 
         WHERE u.email = ?`,
        [email],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findAll(limit = 10, offset = 0) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT u.id, u.email, u.name, u.status, r.name as role_name, u.created_at 
         FROM users u 
         LEFT JOIN roles r ON u.role_id = r.id 
         ORDER BY u.created_at DESC 
         LIMIT ? OFFSET ?`,
        [limit, offset],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  static async update(userId, updates) {
    return new Promise((resolve, reject) => {
      const fields = [];
      const values = [];

      if (updates.name !== undefined) {
        fields.push('name = ?');
        values.push(updates.name);
      }
      if (updates.status !== undefined) {
        fields.push('status = ?');
        values.push(updates.status);
      }
      if (updates.password !== undefined) {
        fields.push('password = ?');
        bcrypt.hash(updates.password, 10).then((hash) => {
          values.push(hash);
        });
      }

      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(userId);

      const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;

      db.run(query, values, (err) => {
        if (err) reject(err);
        else User.findById(userId).then(resolve).catch(reject);
      });
    });
  }

  static async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  static async getUserPermissions(userId) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT DISTINCT p.name FROM users u 
         LEFT JOIN roles r ON u.role_id = r.id 
         LEFT JOIN role_permissions rp ON r.id = rp.role_id 
         LEFT JOIN permissions p ON rp.permission_id = p.id 
         WHERE u.id = ? AND p.name IS NOT NULL`,
        [userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows.map((r) => r.name));
        }
      );
    });
  }

  static async changeRole(userId, newRoleName) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT id FROM roles WHERE name = ?`,
        [newRoleName],
        (err, role) => {
          if (err) return reject(err);
          if (!role) return reject(new Error(`Role ${newRoleName} not found`));

          db.run(
            `UPDATE users SET role_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
            [role.id, userId],
            (err) => {
              if (err) reject(err);
              else User.findById(userId).then(resolve).catch(reject);
            }
          );
        }
      );
    });
  }
}

module.exports = User;
