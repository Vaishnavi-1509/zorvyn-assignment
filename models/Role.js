const db = require('../config/database');

class Role {
  static async create(name, description = '') {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO roles (name, description) VALUES (?, ?)`,
        [name, description],
        function (err) {
          if (err) reject(err);
          else Role.findById(this.lastID).then(resolve).catch(reject);
        }
      );
    });
  }

  static async findById(roleId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM roles WHERE id = ?`,
        [roleId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findByName(name) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM roles WHERE name = ?`,
        [name],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findAll() {
    return new Promise((resolve, reject) => {
      db.all(`SELECT * FROM roles`, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static async assignPermissions(roleId, permissionIds) {
    return new Promise((resolve, reject) => {
      db.run(
        `DELETE FROM role_permissions WHERE role_id = ?`,
        [roleId],
        (err) => {
          if (err) return reject(err);

          let completed = 0;

          if (permissionIds.length === 0) {
            return resolve(Role.getPermissions(roleId));
          }

          permissionIds.forEach((permId) => {
            db.run(
              `INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)`,
              [roleId, permId],
              (err) => {
                if (err) return reject(err);
                completed++;
                if (completed === permissionIds.length) {
                  Role.getPermissions(roleId).then(resolve).catch(reject);
                }
              }
            );
          });
        }
      );
    });
  }

  static async getPermissions(roleId) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT p.* FROM permissions p 
         INNER JOIN role_permissions rp ON p.id = rp.permission_id 
         WHERE rp.role_id = ?`,
        [roleId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  static async hasPermission(roleId, permissionName) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT 1 FROM permissions p 
         INNER JOIN role_permissions rp ON p.id = rp.permission_id 
         WHERE rp.role_id = ? AND p.name = ?`,
        [roleId, permissionName],
        (err, row) => {
          if (err) reject(err);
          else resolve(!!row);
        }
      );
    });
  }
}

class Permission {
  static async create(name, description = '') {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO permissions (name, description) VALUES (?, ?)`,
        [name, description],
        function (err) {
          if (err) reject(err);
          else Permission.findById(this.lastID).then(resolve).catch(reject);
        }
      );
    });
  }

  static async findById(permId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM permissions WHERE id = ?`,
        [permId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findByName(name) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM permissions WHERE name = ?`,
        [name],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findAll() {
    return new Promise((resolve, reject) => {
      db.all(`SELECT * FROM permissions`, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
}

module.exports = { Role, Permission };
