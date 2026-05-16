const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { Category } = require('../models');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const { cacheMiddleware, invalidate } = require('../middleware/cache');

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
 *   - name: Categories
 *     description: Категорії курсів (CRUD)
 *
 * /categories:
 *   get:
 *     summary: Отримати список усіх категорій
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Список категорій
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Category' }
 */
router.get('/', cacheMiddleware(120), async (req, res, next) => {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    res.json(categories);
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /categories/{id}:
 *   get:
 *     summary: Отримати одну категорію за ID
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Категорія знайдена }
 *       404: { description: Категорію не знайдено }
 */
router.get('/:id',
  param('id').isInt({ min: 1 }).toInt(),
  cacheMiddleware(120),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;
      const category = await Category.findByPk(req.params.id);
      if (!category) return res.status(404).json({ error: 'Category not found' });
      res.json(category);
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /categories:
 *   post:
 *     summary: Створити нову категорію (тільки admin)
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, slug]
 *             properties:
 *               name: { type: string, example: "DevOps" }
 *               slug: { type: string, example: "devops" }
 *     responses:
 *       201: { description: Категорію створено }
 *       401: { description: Не авторизований }
 *       403: { description: Не адмін }
 */
router.post('/',
  authMiddleware, adminOnly,
  body('name').isString().isLength({ min: 2, max: 80 }).trim().escape(),
  body('slug').isString().isLength({ min: 2, max: 80 }).matches(/^[a-z0-9-]+$/),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;
      const category = await Category.create(req.body);
      invalidate('/categories');
      res.status(201).json(category);
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /categories/{id}:
 *   put:
 *     summary: Оновити категорію (тільки admin)
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Категорію оновлено }
 *       404: { description: Категорію не знайдено }
 */
router.put('/:id',
  authMiddleware, adminOnly,
  param('id').isInt({ min: 1 }).toInt(),
  body('name').optional().isString().isLength({ min: 2, max: 80 }).trim().escape(),
  body('slug').optional().matches(/^[a-z0-9-]+$/),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;
      const category = await Category.findByPk(req.params.id);
      if (!category) return res.status(404).json({ error: 'Category not found' });
      await category.update(req.body);
      invalidate('/categories', `/categories/${req.params.id}`);
      res.json(category);
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /categories/{id}:
 *   delete:
 *     summary: Видалити категорію (тільки admin)
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Категорію видалено }
 *       404: { description: Категорію не знайдено }
 */
router.delete('/:id',
  authMiddleware, adminOnly,
  param('id').isInt({ min: 1 }).toInt(),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;
      const category = await Category.findByPk(req.params.id);
      if (!category) return res.status(404).json({ error: 'Category not found' });
      await category.destroy();
      invalidate('/categories', `/categories/${req.params.id}`);
      res.json({ message: 'Category deleted', id: req.params.id });
    } catch (err) { next(err); }
  }
);

module.exports = router;
