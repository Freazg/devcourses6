const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required: [name, email, password]
 *       properties:
 *         id:    { type: integer, example: 1 }
 *         name:  { type: string, example: "Євгеній Сас" }
 *         email: { type: string, format: email, example: "user@kpi.ua" }
 *         role:  { type: string, enum: [user, admin], default: user }
 *         createdAt: { type: string, format: date-time }
 */
const User = sequelize.define('User', {
  name:     { type: DataTypes.STRING(100), allowNull: false, validate: { len: [2, 100] } },
  email:    { type: DataTypes.STRING(120), allowNull: false, unique: true, validate: { isEmail: true } },
  password: { type: DataTypes.STRING(255), allowNull: false },
  role:     { type: DataTypes.ENUM('user', 'admin'), defaultValue: 'user' },
}, {
  tableName: 'users',
  timestamps: true,
  defaultScope:  { attributes: { exclude: ['password'] } },
  scopes:        { withPassword: { attributes: { include: ['password'] } } },
  hooks: {
    beforeCreate: async (user) => { user.password = await bcrypt.hash(user.password, 10); },
    beforeUpdate: async (user) => {
      if (user.changed('password')) user.password = await bcrypt.hash(user.password, 10);
    },
  },
});

User.prototype.validatePassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = User;
