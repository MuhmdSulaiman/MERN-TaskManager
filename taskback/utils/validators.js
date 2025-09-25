
// utils/validators.js
const { body } = require('express-validator');

const registerValidation = [
  body('name').isString().isLength({ min: 2 }).withMessage('Name min 2 chars'),
  body('email').isEmail().withMessage('Provide valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars')
];

const loginValidation = [
  body('email').isEmail().withMessage('Provide valid email'),
  body('password').exists().withMessage('Password required')
];

const taskCreateValidation = [
  body('title').isString().isLength({ min: 1 }).withMessage('Title required'),
  body('status').optional().isIn(['pending','in-progress','done'])
];

module.exports = { registerValidation, loginValidation, taskCreateValidation };
