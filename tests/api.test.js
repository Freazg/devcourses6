process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../server');
const { sequelize, User, Category, Course } = require('../models');

let adminToken;

beforeAll(async () => {
  await sequelize.sync({ force: true });
  const admin = await User.create({
    name: 'Test Admin', email: 'test@admin.com', password: 'Admin123!', role: 'admin',
  });
  const cat = await Category.create({ name: 'Test Cat', slug: 'test-cat' });
  await Course.create({ title: 'Test Course', duration_h: 10, level: 'beginner', category_id: cat.id });

  const login = await request(app).post('/auth/login').send({ email: 'test@admin.com', password: 'Admin123!' });
  adminToken = login.body.token;
});

afterAll(async () => { await sequelize.close(); });

describe('Auth API', () => {
  it('POST /auth/register → 201', async () => {
    const r = await request(app).post('/auth/register').send({
      name: 'New User', email: 'newuser@test.com', password: 'Strong123!',
    });
    expect(r.statusCode).toBe(201);
    expect(r.body).toHaveProperty('token');
  });

  it('POST /auth/login → 200', async () => {
    const r = await request(app).post('/auth/login').send({ email: 'test@admin.com', password: 'Admin123!' });
    expect(r.statusCode).toBe(200);
    expect(r.body).toHaveProperty('token');
  });

  it('POST /auth/login (wrong pwd) → 401', async () => {
    const r = await request(app).post('/auth/login').send({ email: 'test@admin.com', password: 'wrong' });
    expect(r.statusCode).toBe(401);
  });

  it('GET /auth/me з токеном → 200', async () => {
    const r = await request(app).get('/auth/me').set('Authorization', `Bearer ${adminToken}`);
    expect(r.statusCode).toBe(200);
    expect(r.body).toHaveProperty('email', 'test@admin.com');
  });
});

describe('Categories API', () => {
  it('GET /categories → 200', async () => {
    const r = await request(app).get('/categories');
    expect(r.statusCode).toBe(200);
    expect(Array.isArray(r.body)).toBe(true);
  });

  it('POST /categories без токена → 401', async () => {
    const r = await request(app).post('/categories').send({ name: 'X', slug: 'x' });
    expect(r.statusCode).toBe(401);
  });

  it('POST /categories як admin → 201', async () => {
    const r = await request(app).post('/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'DevOps Pro', slug: 'devops-pro' });
    expect(r.statusCode).toBe(201);
    expect(r.body).toHaveProperty('id');
  });
});

describe('Courses API', () => {
  it('GET /courses → пагінований об\'єкт', async () => {
    const r = await request(app).get('/courses');
    expect(r.statusCode).toBe(200);
    expect(r.body).toHaveProperty('data');
    expect(r.body).toHaveProperty('total');
    expect(r.body).toHaveProperty('page', 1);
  });

  it('GET /courses підтримує фільтр ?level=beginner', async () => {
    const r = await request(app).get('/courses?level=beginner');
    expect(r.statusCode).toBe(200);
    r.body.data.forEach(c => expect(c.level).toBe('beginner'));
  });

  it('POST /courses як admin → 201', async () => {
    const r = await request(app).post('/courses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'New Test Course', duration_h: 20, level: 'intermediate', price: 1000 });
    expect(r.statusCode).toBe(201);
    expect(r.body).toHaveProperty('id');
  });

  it('PUT /courses/:id → 200', async () => {
    const r = await request(app).put('/courses/1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 999 });
    expect(r.statusCode).toBe(200);
  });

  it('кешування: HIT після другого запиту', async () => {
    const r1 = await request(app).get('/courses?page=99');
    const r2 = await request(app).get('/courses?page=99');
    expect(r1.headers['x-cache']).toBe('MISS');
    expect(r2.headers['x-cache']).toBe('HIT');
  });
});

describe('System', () => {
  it('GET /health → 200', async () => {
    const r = await request(app).get('/health');
    expect(r.statusCode).toBe(200);
    expect(r.body).toHaveProperty('status', 'ok');
  });

  it('GET /api-docs.json → OpenAPI spec', async () => {
    const r = await request(app).get('/api-docs.json');
    expect(r.statusCode).toBe(200);
    expect(r.body).toHaveProperty('openapi');
    expect(r.body).toHaveProperty('paths');
  });
});
