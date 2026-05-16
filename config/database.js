const { Sequelize } = require('sequelize');

const isTest = process.env.NODE_ENV === 'test';

const sequelize = isTest
  // ── Тести: in-memory SQLite (швидко, без зовнішньої БД) ────────────────────
  ? new Sequelize('sqlite::memory:', { logging: false })
  // ── Production / Dev: MySQL ───────────────────────────────────────────────
  : new Sequelize(
      process.env.DB_NAME     || 'devcourses_final',
      process.env.DB_USER     || 'root',
      process.env.DB_PASSWORD || 'password',
      {
        host:    process.env.DB_HOST    || 'localhost',
        port:    process.env.DB_PORT    || 3306,
        dialect: process.env.DB_DIALECT || 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
      }
    );

module.exports = sequelize;
