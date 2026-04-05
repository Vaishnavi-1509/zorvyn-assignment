const Joi = require('joi');

const schemas = {
  register: Joi.object({
    email: Joi.string().email({ tlds: { allow: false } }).required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().min(2).required(),
  }),

  login: Joi.object({
    email: Joi.string().email({ tlds: { allow: false } }).required(),
    password: Joi.string().required(),
  }),

  updateUser: Joi.object({
    name: Joi.string().min(2),
    status: Joi.string().valid('active', 'inactive'),
    password: Joi.string().min(6),
  }).min(1),

  changeRole: Joi.object({
    role: Joi.string().required(),
  }),

  createFinancialRecord: Joi.object({
    amount: Joi.number().positive().required(),
    type: Joi.string().valid('income', 'expense').required(),
    category: Joi.string().min(2).required(),
    date: Joi.date().iso().required(),
    description: Joi.string().allow('').max(500),
  }),

  updateFinancialRecord: Joi.object({
    amount: Joi.number().positive(),
    type: Joi.string().valid('income', 'expense'),
    category: Joi.string().min(2),
    date: Joi.date().iso(),
    description: Joi.string().allow('').max(500),
  }).min(1),

  queryParams: Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(20),
    offset: Joi.number().integer().min(0).default(0),
    type: Joi.string().valid('income', 'expense'),
    category: Joi.string(),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso(),
  }),
};

const validate = (schemaKey) => {
  return (req, res, next) => {
    const schema = schemas[schemaKey];

    if (!schema) {
      return res.status(500).json({ error: 'Validation schema not found' });
    }

    const dataToValidate = req.body;
    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    req.validated = value;
    next();
  };
};

// Query validation middleware
const validateQuery = (schemaKey) => {
  return (req, res, next) => {
    const schema = schemas[schemaKey];

    if (!schema) {
      return res.status(500).json({ error: 'Validation schema not found' });
    }

    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    req.query = value;
    next();
  };
};

module.exports = {
  validate,
  validateQuery,
  schemas,
};
