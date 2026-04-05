const express = require('express');
const User = require('../models/User');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { validate, validateQuery } = require('../middleware/validation');

const router = express.Router();

router.use(authenticateToken);

router.get('/', authorizeRole(['admin']), validateQuery('queryParams'), async (req, res) => {
  try {
    const { limit, offset } = req.query;
    const users = await User.findAll(limit, offset);

    res.json({
      users,
      pagination: { limit, offset },
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID (admin or self)
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user.id !== parseInt(userId) && req.user.role_name !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Update user profile
router.put('/:userId', validate('updateUser'), async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user.id !== parseInt(userId) && req.user.role_name !== 'admin') {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedUser = await User.update(userId, req.validated);
    res.json({
      message: 'User updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Change user role (admin only)
router.put('/:userId/role', authorizeRole(['admin']), validate('changeRole'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.validated;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (req.user.id === parseInt(userId)) {
      return res.status(400).json({ error: 'Cannot change your own role' });
    }

    const updatedUser = await User.changeRole(userId, role);
    res.json({
      message: `User role changed to ${role}`,
      user: updatedUser,
    });
  } catch (error) {
    if (error.message.includes('not found')) {
      return res.status(400).json({ error: error.message });
    }
    console.error('Change role error:', error);
    res.status(500).json({ error: 'Failed to change user role' });
  }
});

// Deactivate user (admin only)
router.put('/:userId/deactivate', authorizeRole(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (req.user.id === parseInt(userId)) {
      return res.status(400).json({ error: 'Cannot deactivate your own account' });
    }

    const updatedUser = await User.update(userId, { status: 'inactive' });
    res.json({
      message: 'User deactivated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
});

// Reactivate user (admin only)
router.put('/:userId/activate', authorizeRole(['admin']), async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedUser = await User.update(userId, { status: 'active' });
    res.json({
      message: 'User activated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Activate user error:', error);
    res.status(500).json({ error: 'Failed to activate user' });
  }
});

module.exports = router;
