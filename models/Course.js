const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Category   = require('./Category');

/**
 * @swagger
 * components:
 *   schemas:
 *     Course:
 *       type: object
 *       required: [title, duration_h, level]
 *       properties:
 *         id:          { type: integer, example: 1 }
 *         title:       { type: string,  example: "Node.js для початківців" }
 *         description: { type: string,  example: "Курс з основ Node.js та Express" }
 *         duration_h:  { type: integer, example: 40 }
 *         level:       { type: string, enum: [beginner, intermediate, advanced] }
 *         category_id: { type: integer, example: 1 }
 *         price:       { type: number,  example: 1200.50 }
 */
const Course = sequelize.define('Course', {
  title:       { type: DataTypes.STRING(150), allowNull: false, validate: { len: [3, 150] } },
  description: { type: DataTypes.TEXT },
  duration_h:  { type: DataTypes.INTEGER, defaultValue: 0, validate: { min: 0 } },
  level:       { type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'), defaultValue: 'beginner' },
  price:       { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  category_id: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'courses',
  timestamps: true,
  indexes: [
    { fields: ['category_id'] },     // оптимізація для JOIN/фільтра
    { fields: ['level'] },
  ],
});

// ── Асоціація One-to-Many ────────────────────────────────────────────────────
Category.hasMany(Course,    { foreignKey: 'category_id', onDelete: 'SET NULL' });
Course.belongsTo(Category,  { foreignKey: 'category_id' });

module.exports = Course;
