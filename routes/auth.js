const express = require('express');
const { body, validationResult } = require('express-validator');
const { User }     = require('../models');
const { signToken, authMiddleware } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

const validate = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ error: 'Validation failed', details: errors.array() });
    return false;
  }
  return true;
};

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Реєстрація, аутентифікація та профіль користувача
 *
 * /auth/register:
 *   post:
 *     summary: Реєстрація нового користувача
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:     { type: string, example: "Євгеній Сас" }
 *               email:    { type: string, format: email, example: "user@kpi.ua" }
 *               password: { type: string, format: password, minLength: 6, example: "Strong123!" }
 *     responses:
 *       201: { description: Користувача створено, повернуто JWT }
 *       400: { description: Помилка валідації }
 *       409: { description: Email вже існує }
 */
router.post('/register',
  authLimiter,
  body('name').isString().isLength({ min: 2, max: 100 }).trim().escape(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;

      const exists = await User.findOne({ where: { email: req.body.email } });
      if (exists) return res.status(409).json({ error: 'Email already registered' });

      const user = await User.create(req.body);
      const token = signToken({ sub: user.id, email: user.email, role: user.role });

      res.status(201).json({ user, token });
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Аутентифікація користувача
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:    { type: string, format: email,    example: "admin@devcourses.ua" }
 *               password: { type: string, format: password, example: "Admin123!" }
 *     responses:
 *       200: { description: Успішний вхід, повернуто JWT }
 *       401: { description: Невалідні креди }
 */
router.post('/login',
  authLimiter,
  body('email').isEmail().normalizeEmail(),
  body('password').isString().notEmpty(),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;

      const user = await User.scope('withPassword').findOne({ where: { email: req.body.email } });
      if (!user || !(await user.validatePassword(req.body.password)))
        return res.status(401).json({ error: 'Invalid credentials' });

      const token = signToken({ sub: user.id, email: user.email, role: user.role });
      const safeUser = await User.findByPk(user.id);

      res.json({ user: safeUser, token });
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Профіль поточного користувача
 *     tags: [Auth]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Дані користувача }
 *       401: { description: Невалідний токен }
 */
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.sub);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) { next(err); }
});

module.exports = router;
