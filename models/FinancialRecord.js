const db = require('../config/database');

class FinancialRecord {
  static async create(userId, amount, type, category, date, description = null) {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO financial_records (user_id, amount, type, category, date, description)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, amount, type, category, date, description],
        function (err) {
          if (err) reject(err);
          else FinancialRecord.findById(this.lastID).then(resolve).catch(reject);
        }
      );
    });
  }

  static async findById(recordId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0`,
        [recordId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findByUserId(userId, limit = 20, offset = 0, filters = {}) {
    return new Promise((resolve, reject) => {
      let query = `SELECT * FROM financial_records WHERE user_id = ? AND is_deleted = 0`;
      const params = [userId];

      if (filters.type) {
        query += ` AND type = ?`;
        params.push(filters.type);
      }

      if (filters.category) {
        query += ` AND category = ?`;
        params.push(filters.category);
      }

      if (filters.startDate) {
        query += ` AND date >= ?`;
        params.push(filters.startDate);
      }

      if (filters.endDate) {
        query += ` AND date <= ?`;
        params.push(filters.endDate);
      }

      query += ` ORDER BY date DESC LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static async findAll(limit = 20, offset = 0, filters = {}) {
    return new Promise((resolve, reject) => {
      let query = `SELECT * FROM financial_records WHERE is_deleted = 0`;
      const params = [];

      if (filters.userId) {
        query += ` AND user_id = ?`;
        params.push(filters.userId);
      }

      if (filters.type) {
        query += ` AND type = ?`;
        params.push(filters.type);
      }

      if (filters.category) {
        query += ` AND category = ?`;
        params.push(filters.category);
      }

      if (filters.startDate) {
        query += ` AND date >= ?`;
        params.push(filters.startDate);
      }

      if (filters.endDate) {
        query += ` AND date <= ?`;
        params.push(filters.endDate);
      }

      query += ` ORDER BY date DESC LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static async update(recordId, updates) {
    return new Promise((resolve, reject) => {
      const fields = [];
      const values = [];

      if (updates.amount !== undefined) {
        fields.push('amount = ?');
        values.push(updates.amount);
      }
      if (updates.type !== undefined) {
        fields.push('type = ?');
        values.push(updates.type);
      }
      if (updates.category !== undefined) {
        fields.push('category = ?');
        values.push(updates.category);
      }
      if (updates.date !== undefined) {
        fields.push('date = ?');
        values.push(updates.date);
      }
      if (updates.description !== undefined) {
        fields.push('description = ?');
        values.push(updates.description);
      }

      if (fields.length === 0) {
        return resolve(FinancialRecord.findById(recordId));
      }

      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(recordId);

      const query = `UPDATE financial_records SET ${fields.join(', ')} WHERE id = ?`;

      db.run(query, values, (err) => {
        if (err) reject(err);
        else FinancialRecord.findById(recordId).then(resolve).catch(reject);
      });
    });
  }

  static async softDelete(recordId) {
    return new Promise((resolve, reject) => {
      db.run(
        `UPDATE financial_records SET is_deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [recordId],
        (err) => {
          if (err) reject(err);
          else resolve({ success: true });
        }
      );
    });
  }

  static async getStats(userId = null) {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT 
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
          COUNT(*) as total_records,
          COUNT(DISTINCT category) as category_count
        FROM financial_records 
        WHERE is_deleted = 0
      `;
      const params = [];

      if (userId) {
        query += ` AND user_id = ?`;
        params.push(userId);
      }

      db.get(query, params, (err, row) => {
        if (err) reject(err);
        else {
          const stats = {
            total_income: row.total_income || 0,
            total_expenses: row.total_expenses || 0,
            net_balance:
              (row.total_income || 0) - (row.total_expenses || 0),
            total_records: row.total_records || 0,
            category_count: row.category_count || 0,
          };
          resolve(stats);
        }
      });
    });
  }

  static async getCategoryBreakdown(userId = null) {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT 
          category,
          type,
          COUNT(*) as count,
          SUM(amount) as total
        FROM financial_records 
        WHERE is_deleted = 0
      `;
      const params = [];

      if (userId) {
        query += ` AND user_id = ?`;
        params.push(userId);
      }

      query += ` GROUP BY category, type ORDER BY total DESC`;

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  static async getMonthlyTrend(userId = null, months = 12) {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT 
          strftime('%Y-%m', date) as month,
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expenses
        FROM financial_records 
        WHERE is_deleted = 0
      `;
      const params = [];

      if (userId) {
        query += ` AND user_id = ?`;
        params.push(userId);
      }

      query += ` GROUP BY strftime('%Y-%m', date) 
                 ORDER BY month DESC 
                 LIMIT ?`;
      params.push(months);

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  static async getRecentActivity(userId = null, limit = 10) {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT * FROM financial_records 
        WHERE is_deleted = 0
      `;
      const params = [];

      if (userId) {
        query += ` AND user_id = ?`;
        params.push(userId);
      }

      query += ` ORDER BY created_at DESC LIMIT ?`;
      params.push(limit);

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }
}

module.exports = FinancialRecord;
