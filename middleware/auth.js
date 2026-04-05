const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { Role } = require('../models/Role');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    try {
      const user = await User.findById(decoded.userId);
      if (!user || user.status !== 'active') {
        return res.status(403).json({ error: 'User not found or inactive' });
      }

      req.user = user;
      next();
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  });
};

const authorizeRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (allowedRoles.length === 0 || allowedRoles.includes(req.user.role_name)) {
      next();
    } else {
      res.status(403).json({
        error: 'Insufficient permissions. Required roles: ' + allowedRoles.join(', '),
      });
    }
  };
};

const authorizePermission = (requiredPermission) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    try {
      const permissions = await User.getUserPermissions(req.user.id);
      if (permissions.includes(requiredPermission)) {
        next();
      } else {
        res.status(403).json({
          error: `Permission '${requiredPermission}' required`,
        });
      }
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  };
};

module.exports = {
  authenticateToken,
  authorizeRole,
  authorizePermission,
};
