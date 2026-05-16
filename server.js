require('dotenv').config();
const express     = require('express');
const helmet      = require('helmet');
const cors        = require('cors');
const compression = require('compression');
const morgan      = require('morgan');
const swaggerUi   = require('swagger-ui-express');

const { sequelize, User, Category, Course } = require('./models');
const swaggerSpec   = require('./docs/swagger');
const logger        = require('./config/logger');
const { generalLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRouter        = require('./routes/auth');
const categoriesRouter  = require('./routes/categories');
const coursesRouter     = require('./routes/courses');
const healthRouter      = require('./routes/health');

const app  = express();
const PORT = Number(process.env.PORT) || 3006;

// ── Глобальні middleware ───────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '50kb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(generalLimiter);

// ── Маршрути ────────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.json({
  name:     'DevCourses API — Підсумковий проєкт',
  version:  '1.0.0',
  docs:     '/api-docs',
  health:   '/health',
  endpoints: {
    'POST /auth/register':       'Реєстрація',
    'POST /auth/login':          'Вхід → JWT',
    'GET  /auth/me':             'Профіль (JWT)',
    'GET  /categories':          'Список категорій',
    'POST /categories':          'Створити (admin)',
    'GET  /courses':             'Список курсів з фільтром і JOIN',
    'GET  /courses/:id':         'Один курс',
    'POST /courses':             'Створити курс (admin)',
    'GET  /health':              'Health-check',
  },
}));

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'DevCourses API Docs',
  customCss: '.swagger-ui .topbar { display: none; }',
}));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

app.use('/auth',       authRouter);
app.use('/categories', categoriesRouter);
app.use('/courses',    coursesRouter);
app.use('/health',     healthRouter);

app.use(notFound);
app.use(errorHandler);

// ── Старт + seed демо-даних ────────────────────────────────────────────────
const seedDemoData = async () => {
  const adminExists = await User.findOne({ where: { email: 'admin@devcourses.ua' } });
  if (!adminExists) {
    await User.create({ name: 'DevCourses Admin', email: 'admin@devcourses.ua', password: 'Admin123!', role: 'admin' });
    logger.info('[seed] Demo admin created: admin@devcourses.ua / Admin123!');
  }

  if (await Category.count() === 0) {
    const cats = await Category.bulkCreate([
      { name: 'Frontend',  slug: 'frontend' },
      { name: 'Backend',   slug: 'backend' },
      { name: 'DevOps',    slug: 'devops' },
      { name: 'Databases', slug: 'databases' },
    ]);
    await Course.bulkCreate([
      { title: 'HTML & CSS Basics',     duration_h: 20, level: 'beginner',     price: 0,    category_id: cats[0].id },
      { title: 'JavaScript Advanced',   duration_h: 40, level: 'intermediate', price: 1500, category_id: cats[0].id },
      { title: 'Node.js & Express',     duration_h: 35, level: 'intermediate', price: 1800, category_id: cats[1].id },
      { title: 'REST API Design',       duration_h: 25, level: 'advanced',     price: 2200, category_id: cats[1].id },
      { title: 'Docker for Beginners',  duration_h: 15, level: 'beginner',     price: 800,  category_id: cats[2].id },
      { title: 'CI/CD with GitHub Actions', duration_h: 20, level: 'advanced', price: 1200, category_id: cats[2].id },
      { title: 'MySQL Mastery',         duration_h: 30, level: 'intermediate', price: 1500, category_id: cats[3].id },
      { title: 'PostgreSQL Performance', duration_h: 25, level: 'advanced',    price: 2000, category_id: cats[3].id },
    ]);
    logger.info('[seed] 4 categories and 8 courses created');
  }
};

const start = async () => {
  try {
    await sequelize.authenticate();
    logger.info(`[db] Connected to ${sequelize.getDialect()}`);

    await sequelize.sync({ alter: process.env.NODE_ENV !== 'production' });
    logger.info('[db] Tables synchronized');

    await seedDemoData();

    app.listen(PORT, () => {
      logger.info(`[server] Running on http://localhost:${PORT}`);
      logger.info(`[server] Swagger docs: http://localhost:${PORT}/api-docs`);
      logger.info(`[server] Health: http://localhost:${PORT}/health`);
    });
  } catch (err) {
    logger.error('[server] Startup failed: ' + err.message);
    process.exit(1);
  }
};

if (require.main === module) start();

module.exports = app;
