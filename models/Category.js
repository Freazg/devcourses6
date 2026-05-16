const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     Category:
 *       type: object
 *       required: [name, slug]
 *       properties:
 *         id:   { type: integer, example: 1 }
 *         name: { type: string, example: "Backend Development" }
 *         slug: { type: string, example: "backend" }
 */
const Category = sequelize.define('Category', {
  name: { type: DataTypes.STRING(80), allowNull: false, validate: { len: [2, 80] } },
  slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
}, {
  tableName: 'categories',
  timestamps: true,
});

module.exports = Category;
