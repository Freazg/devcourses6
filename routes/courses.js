const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { Course, Category } = require('../models');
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
 *   - name: Courses
 *     description: Курси платформи DevCourses (CRUD з JOIN категорій)
 *
 * /courses:
 *   get:
 *     summary: Список курсів з пагінацією, фільтром і JOIN категорії
 *     tags: [Courses]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10, maximum: 100 }
 *       - in: query
 *         name: level
 *         schema: { type: string, enum: [beginner, intermediate, advanced] }
 *       - in: query
 *         name: category_id
 *         schema: { type: integer }
 *       - in: query
 *         name: search
 *         schema: { type: string, example: "Node" }
 *     responses:
 *       200:
 *         description: Пагінований список курсів
 */
router.get('/',
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('level').optional().isIn(['beginner', 'intermediate', 'advanced']),
  query('category_id').optional().isInt({ min: 1 }).toInt(),
  query('search').optional().isString().trim().escape(),
  cacheMiddleware(60),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;

      const page  = req.query.page  || 1;
      const limit = req.query.limit || 10;
      const where = {};
      if (req.query.level)       where.level       = req.query.level;
      if (req.query.category_id) where.category_id = req.query.category_id;
      if (req.query.search)      where.title       = { [Op.like]: `%${req.query.search}%` };

      const { count, rows } = await Course.findAndCountAll({
        where, limit, offset: (page - 1) * limit,
        include: [{ model: Category, attributes: ['id', 'name', 'slug'] }],
        order: [['createdAt', 'DESC']],
      });

      res.json({
        page, limit, total: count, totalPages: Math.ceil(count / limit),
        data: rows,
      });
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /courses/{id}:
 *   get:
 *     summary: Один курс із даними категорії
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Курс знайдено }
 *       404: { description: Курс не знайдено }
 */
router.get('/:id',
  param('id').isInt({ min: 1 }).toInt(),
  cacheMiddleware(120),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;
      const course = await Course.findByPk(req.params.id, {
        include: [{ model: Category, attributes: ['id', 'name', 'slug'] }],
      });
      if (!course) return res.status(404).json({ error: 'Course not found' });
      res.json(course);
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /courses:
 *   post:
 *     summary: Створити курс (тільки admin)
 *     tags: [Courses]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, duration_h]
 *             properties:
 *               title:       { type: string,  example: "Node.js Advanced" }
 *               description: { type: string,  example: "Поглиблений курс Node.js" }
 *               duration_h:  { type: integer, example: 60 }
 *               level:       { type: string, enum: [beginner, intermediate, advanced] }
 *               price:       { type: number,  example: 2500 }
 *               category_id: { type: integer, example: 1 }
 *     responses:
 *       201: { description: Курс створено }
 *       401: { description: Не авторизований }
 *       403: { description: Не адмін }
 */
router.post('/',
  authMiddleware, adminOnly,
  body('title').isString().isLength({ min: 3, max: 150 }).trim(),
  body('description').optional().isString().trim(),
  body('duration_h').isInt({ min: 0 }),
  body('level').optional().isIn(['beginner', 'intermediate', 'advanced']),
  body('price').optional().isFloat({ min: 0 }),
  body('category_id').optional().isInt({ min: 1 }),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;
      const course = await Course.create(req.body);
      invalidate('/courses');
      res.status(201).json(course);
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /courses/{id}:
 *   put:
 *     summary: Оновити курс (тільки admin)
 *     tags: [Courses]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Курс оновлено }
 */
router.put('/:id',
  authMiddleware, adminOnly,
  param('id').isInt({ min: 1 }).toInt(),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;
      const course = await Course.findByPk(req.params.id);
      if (!course) return res.status(404).json({ error: 'Course not found' });
      await course.update(req.body);
      invalidate('/courses', `/courses/${req.params.id}`);
      res.json(course);
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /courses/{id}:
 *   delete:
 *     summary: Видалити курс (тільки admin)
 *     tags: [Courses]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Курс видалено }
 */
router.delete('/:id',
  authMiddleware, adminOnly,
  param('id').isInt({ min: 1 }).toInt(),
  async (req, res, next) => {
    try {
      if (!validate(req, res)) return;
      const course = await Course.findByPk(req.params.id);
      if (!course) return res.status(404).json({ error: 'Course not found' });
      await course.destroy();
      invalidate('/courses', `/courses/${req.params.id}`);
      res.json({ message: 'Course deleted', id: req.params.id });
    } catch (err) { next(err); }
  }
);

module.exports = router;
