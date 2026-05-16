-- DevCourses — Підсумковий проєкт (ЛР №6)
-- SQL-схема бази даних MySQL

CREATE DATABASE IF NOT EXISTS devcourses_final
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE devcourses_final;

-- ── Users ─────────────────────────────────────────────────────────────────
CREATE TABLE users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(120)  NOT NULL UNIQUE,
  password   VARCHAR(255)  NOT NULL,
  role       ENUM('user','admin') NOT NULL DEFAULT 'user',
  createdAt  DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updatedAt  DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- ── Categories ────────────────────────────────────────────────────────────
CREATE TABLE categories (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(80)   NOT NULL,
  slug       VARCHAR(80)   NOT NULL UNIQUE,
  createdAt  DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updatedAt  DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── Courses (One-to-Many з Category) ─────────────────────────────────────
CREATE TABLE courses (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(150) NOT NULL,
  description  TEXT,
  duration_h   INT          DEFAULT 0,
  level        ENUM('beginner','intermediate','advanced') DEFAULT 'beginner',
  price        DECIMAL(10,2) DEFAULT 0.00,
  category_id  INT          NULL,
  createdAt    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updatedAt    DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_category (category_id),
  INDEX idx_level    (level)
);

-- ── Seed-дані ─────────────────────────────────────────────────────────────
INSERT INTO categories (name, slug) VALUES
  ('Frontend',  'frontend'),
  ('Backend',   'backend'),
  ('DevOps',    'devops'),
  ('Databases', 'databases');

INSERT INTO courses (title, duration_h, level, price, category_id) VALUES
  ('HTML & CSS Basics',         20, 'beginner',     0,    1),
  ('JavaScript Advanced',       40, 'intermediate', 1500, 1),
  ('Node.js & Express',         35, 'intermediate', 1800, 2),
  ('REST API Design',           25, 'advanced',     2200, 2),
  ('Docker for Beginners',      15, 'beginner',     800,  3),
  ('CI/CD with GitHub Actions', 20, 'advanced',     1200, 3),
  ('MySQL Mastery',             30, 'intermediate', 1500, 4),
  ('PostgreSQL Performance',    25, 'advanced',     2000, 4);

-- ── Демо-адмін: пароль "Admin123!" (bcrypt cost=10) ──────────────────────
-- Хеш генерується автоматично в seedDemoData() при старті server.js
