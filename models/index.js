const sequelize = require('../config/database');
const User      = require('./User');
const Category  = require('./Category');
const Course    = require('./Course');

module.exports = { sequelize, User, Category, Course };
