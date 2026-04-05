const express = require('express');
const FinancialRecord = require('../models/FinancialRecord');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { validate, validateQuery } = require('../middleware/validation');

const router = express.Router();

router.use(authenticateToken);

router.post('/', validate('createFinancialRecord'), async (req, res) => {
  try {
    const { amount, type, category, date, description } = req.validated;

    if (!['analyst', 'admin'].includes(req.user.role_name)) {
      return res.status(403).json({ error: 'Only analysts and admins can create records' });
    }

    const record = await FinancialRecord.create(
      req.user.id,
      amount,
      type,
      category,
      date,
      description
    );

    res.status(201).json({
      message: 'Financial record created successfully',
      record,
    });
  } catch (error) {
    console.error('Create record error:', error);
    res.status(500).json({ error: 'Failed to create financial record' });
  }
});

// Get all records - different access based on role
router.get(
  '/',
  validateQuery('queryParams'),
  async (req, res) => {
    try {
      const { limit, offset, type, category, startDate, endDate } = req.query;

      let filters = { type, category, startDate, endDate };
      Object.keys(filters).forEach((key) => {
        if (!filters[key]) delete filters[key];
      });

      let records;

      if (req.user.role_name === 'admin') {
        records = await FinancialRecord.findAll(limit, offset, filters);
      } else if (['analyst', 'viewer'].includes(req.user.role_name)) {
        filters.userId = req.user.id;
        records = await FinancialRecord.findAll(limit, offset, filters);
      } else {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }

      res.json({
        records,
        pagination: { limit, offset },
        filters,
      });
    } catch (error) {
      console.error('Get records error:', error);
      res.status(500).json({ error: 'Failed to fetch records' });
    }
  }
);

// Get user's own records
router.get('/my-records/list', validateQuery('queryParams'), async (req, res) => {
  try {
    const { limit, offset, type, category, startDate, endDate } = req.query;

    const filters = { type, category, startDate, endDate };
    Object.keys(filters).forEach((key) => {
      if (!filters[key]) delete filters[key];
    });

    const records = await FinancialRecord.findByUserId(req.user.id, limit, offset, filters);

    res.json({
      records,
      pagination: { limit, offset },
      filters,
    });
  } catch (error) {
    console.error('Get my records error:', error);
    res.status(500).json({ error: 'Failed to fetch your records' });
  }
});

// Get specific record
router.get('/:recordId', async (req, res) => {
  try {
    const record = await FinancialRecord.findById(req.params.recordId);

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    if (req.user.id !== record.user_id && req.user.role_name !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    res.json({ record });
  } catch (error) {
    console.error('Get record error:', error);
    res.status(500).json({ error: 'Failed to fetch record' });
  }
});

// Update record
router.put('/:recordId', validate('updateFinancialRecord'), async (req, res) => {
  try {
    const record = await FinancialRecord.findById(req.params.recordId);

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    // Check access and role
    if (req.user.id !== record.user_id && req.user.role_name !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    if (!['analyst', 'admin'].includes(req.user.role_name)) {
      return res.status(403).json({ error: 'Only analysts and admins can update records' });
    }

    const updatedRecord = await FinancialRecord.update(req.params.recordId, req.validated);

    res.json({
      message: 'Record updated successfully',
      record: updatedRecord,
    });
  } catch (error) {
    console.error('Update record error:', error);
    res.status(500).json({ error: 'Failed to update record' });
  }
});

// Delete record (soft delete)
router.delete('/:recordId', async (req, res) => {
  try {
    const record = await FinancialRecord.findById(req.params.recordId);

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    if (req.user.id !== record.user_id && req.user.role_name !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    if (!['analyst', 'admin'].includes(req.user.role_name)) {
      return res.status(403).json({ error: 'Only analysts and admins can delete records' });
    }

    await FinancialRecord.softDelete(req.params.recordId);

    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    console.error('Delete record error:', error);
    res.status(500).json({ error: 'Failed to delete record' });
  }
});

module.exports = router;
