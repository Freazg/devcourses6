const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title:       'DevCourses API — Підсумковий проєкт (ЛР №6)',
      version:     '1.0.0',
      description: `
Підсумковий проєкт з дисципліни **WEB-орієнтовані технології. Backend розробки**.

Об'єднує всі попередні лабораторні: REST API на Express, MySQL+Sequelize ORM,
JWT-аутентифікацію, кешування, rate-limiting, валідацію та Helmet-безпеку.

**Демо-адмін:** \`admin@devcourses.ua\` / \`Admin123!\`
`,
      contact:     { name: 'Сас Євгеній Олександрович', email: 'sas.yevhenii@kpi.ua' },
      license:     { name: 'ISC', url: 'https://opensource.org/licenses/ISC' },
    },
    servers: [
      { url: 'http://localhost:3006',                    description: 'Local development' },
      { url: 'https://devcourses-api.onrender.com',      description: 'Production (Render)' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
    tags: [
      { name: 'Auth',       description: 'Реєстрація, вхід, профіль' },
      { name: 'Categories', description: 'CRUD категорій курсів' },
      { name: 'Courses',    description: 'CRUD курсів (з JOIN категорій)' },
      { name: 'System',     description: 'Health-check, моніторинг' },
    ],
  },
  apis: ['./routes/*.js', './models/*.js'],
};

module.exports = swaggerJsdoc(options);
