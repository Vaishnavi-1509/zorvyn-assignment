const express = require('express');
const FinancialRecord = require('../models/FinancialRecord');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

// Get dashboard summary (user's own or all if admin)
router.get('/summary/overview', async (req, res) => {
  try {
    const userId =
      req.user.role_name === 'admin' ? null : req.user.id;

    const stats = await FinancialRecord.getStats(userId);

    res.json({
      type: 'summary',
      period: 'all-time',
      data: {
        total_income: stats.total_income,
        total_expenses: stats.total_expenses,
        net_balance: stats.net_balance,
        total_records: stats.total_records,
        category_count: stats.category_count,
      },
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// Get category breakdown
router.get('/summary/categories', async (req, res) => {
  try {
    const userId =
      req.user.role_name === 'admin' ? null : req.user.id;

    const categories = await FinancialRecord.getCategoryBreakdown(userId);

    res.json({
      type: 'category_breakdown',
      data: categories.map((cat) => ({
        category: cat.category,
        type: cat.type,
        count: cat.count,
        total: cat.total,
      })),
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch category breakdown' });
  }
});

// Get monthly trends
router.get('/summary/monthly-trends', async (req, res) => {
  try {
    const months = req.query.months ? parseInt(req.query.months) : 12;

    const userId =
      req.user.role_name === 'admin' ? null : req.user.id;

    const trends = await FinancialRecord.getMonthlyTrend(userId, months);

    res.json({
      type: 'monthly_trends',
      period: `last_${months}_months`,
      data: trends.map((trend) => ({
        month: trend.month,
        income: trend.income || 0,
        expenses: trend.expenses || 0,
        net: (trend.income || 0) - (trend.expenses || 0),
      })),
    });
  } catch (error) {
    console.error('Get trends error:', error);
    res.status(500).json({ error: 'Failed to fetch monthly trends' });
  }
});

// Get recent activity
router.get('/summary/recent-activity', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 10;

    const userId =
      req.user.role_name === 'admin' ? null : req.user.id;

    const recent = await FinancialRecord.getRecentActivity(userId, limit);

    res.json({
      type: 'recent_activity',
      data: recent,
    });
  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({ error: 'Failed to fetch recent activity' });
  }
});

// Get comprehensive dashboard data (combines all summaries)
router.get('/summary/dashboard', async (req, res) => {
  try {
    const userId =
      req.user.role_name === 'admin' ? null : req.user.id;

    const [stats, categories, trends, recent] = await Promise.all([
      FinancialRecord.getStats(userId),
      FinancialRecord.getCategoryBreakdown(userId),
      FinancialRecord.getMonthlyTrend(userId, 12),
      FinancialRecord.getRecentActivity(userId, 5),
    ]);

    res.json({
      type: 'comprehensive_dashboard',
      user_id: userId || 'all',
      summary: {
        total_income: stats.total_income,
        total_expenses: stats.total_expenses,
        net_balance: stats.net_balance,
        total_records: stats.total_records,
        category_count: stats.category_count,
      },
      category_breakdown: categories.map((cat) => ({
        category: cat.category,
        type: cat.type,
        count: cat.count,
        total: cat.total,
      })),
      monthly_trends: trends.map((trend) => ({
        month: trend.month,
        income: trend.income || 0,
        expenses: trend.expenses || 0,
        net: (trend.income || 0) - (trend.expenses || 0),
      })),
      recent_activity: recent,
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

module.exports = router;
