-- Esquema MVP - CodeQuest: rutas de lenguaje + arquitectura
CREATE DATABASE IF NOT EXISTS curso_desarrollo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE curso_desarrollo;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS user_daily_claims;
DROP TABLE IF EXISTS user_labs;
DROP TABLE IF EXISTS user_challenges;
DROP TABLE IF EXISTS user_progress;
DROP TABLE IF EXISTS user_avatar_items;
DROP TABLE IF EXISTS user_avatars;
DROP TABLE IF EXISTS avatar_items;
DROP TABLE IF EXISTS path_modules;
DROP TABLE IF EXISTS learning_paths;
DROP TABLE IF EXISTS code_labs;
DROP TABLE IF EXISTS challenges;
DROP TABLE IF EXISTS lessons;
DROP TABLE IF EXISTS levels;
DROP TABLE IF EXISTS modules;
DROP TABLE IF EXISTS languages;
DROP TABLE IF EXISTS avatars;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username        VARCHAR(40)  NOT NULL,
  email           VARCHAR(120) NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  xp_total        INT UNSIGNED NOT NULL DEFAULT 0,
  coins           INT UNSIGNED NOT NULL DEFAULT 0,
  avatar_id       INT UNSIGNED NULL,
  avatar_config   JSON NULL,
  path_id         INT UNSIGNED NULL,
  streak_days     INT UNSIGNED NOT NULL DEFAULT 0,
  last_chest_date DATE NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_path (path_id)
) ENGINE=InnoDB;

CREATE TABLE languages (
  id   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(60) NOT NULL,
  slug VARCHAR(60) NOT NULL,
  icon VARCHAR(10) NOT NULL DEFAULT '💻',
  PRIMARY KEY (id),
  UNIQUE KEY uq_languages_slug (slug)
) ENGINE=InnoDB;

CREATE TABLE modules (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  language_id INT UNSIGNED NOT NULL,
  title       VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  kind        ENUM('language', 'architecture') NOT NULL DEFAULT 'language',
  order_index INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_modules_language (language_id, order_index),
  CONSTRAINT fk_modules_language FOREIGN KEY (language_id) REFERENCES languages (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE levels (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_id        INT UNSIGNED NOT NULL,
  title            VARCHAR(120) NOT NULL,
  description      TEXT NOT NULL,
  order_index      INT UNSIGNED NOT NULL DEFAULT 0,
  xp_reward        INT UNSIGNED NOT NULL DEFAULT 0,
  coin_reward      INT UNSIGNED NOT NULL DEFAULT 0,
  required_level_id INT UNSIGNED NULL,
  PRIMARY KEY (id),
  KEY idx_levels_module (module_id, order_index),
  CONSTRAINT fk_levels_module FOREIGN KEY (module_id) REFERENCES modules (id) ON DELETE CASCADE,
  CONSTRAINT fk_levels_required FOREIGN KEY (required_level_id) REFERENCES levels (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE lessons (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  level_id         INT UNSIGNED NOT NULL,
  title            VARCHAR(120) NOT NULL,
  content_markdown TEXT NOT NULL,
  order_index      INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_lessons_level (level_id, order_index),
  CONSTRAINT fk_lessons_level FOREIGN KEY (level_id) REFERENCES levels (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE challenges (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  lesson_id      INT UNSIGNED NOT NULL,
  type           ENUM('multiple_choice', 'code_fill', 'order_code') NOT NULL,
  question       TEXT NOT NULL,
  options_json   JSON NULL,
  correct_answer VARCHAR(255) NOT NULL,
  explanation    TEXT NOT NULL,
  PRIMARY KEY (id),
  KEY idx_challenges_lesson (lesson_id),
  CONSTRAINT fk_challenges_lesson FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE avatars (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(60) NOT NULL,
  price_coins INT UNSIGNED NOT NULL DEFAULT 0,
  asset_url   VARCHAR(255) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- Piezas del estudio de avatar: pelo, ropa, armadura, accesorios y aura.
CREATE TABLE avatar_items (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug        VARCHAR(60) NOT NULL,
  category    ENUM('hair', 'outfit', 'armor', 'accessory', 'aura', 'pet') NOT NULL,
  name        VARCHAR(80) NOT NULL,
  price_coins INT UNSIGNED NOT NULL DEFAULT 0,
  icon        VARCHAR(10) NOT NULL DEFAULT '✨',
  sort_order  INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_avatar_items_slug (slug),
  KEY idx_avatar_items_category (category, sort_order)
) ENGINE=InnoDB;

CREATE TABLE user_avatar_items (
  user_id  INT UNSIGNED NOT NULL,
  item_id  INT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, item_id),
  CONSTRAINT fk_uavatar_items_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_uavatar_items_item FOREIGN KEY (item_id) REFERENCES avatar_items (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Laboratorio de código asociado a cada nivel (se ejecuta en el backend).
CREATE TABLE code_labs (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  level_id        INT UNSIGNED NOT NULL,
  title           VARCHAR(120) NOT NULL,
  instructions    TEXT NOT NULL,
  starter_code    TEXT NOT NULL,
  solution_code   TEXT NOT NULL,
  expected_output TEXT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_code_labs_level (level_id),
  CONSTRAINT fk_code_labs_level FOREIGN KEY (level_id) REFERENCES levels (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Una ruta es una combinación: lenguaje + (arquitectura opcional).
CREATE TABLE learning_paths (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  language_id  INT UNSIGNED NOT NULL,
  architecture VARCHAR(40) NULL,
  title        VARCHAR(120) NOT NULL,
  description  TEXT NOT NULL,
  icon         VARCHAR(10) NOT NULL DEFAULT '🗺️',
  order_index  INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_paths_language (language_id, order_index),
  CONSTRAINT fk_paths_language FOREIGN KEY (language_id) REFERENCES languages (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Un módulo puede compartirse entre varias rutas (p. ej. los módulos de lenguaje).
CREATE TABLE path_modules (
  path_id    INT UNSIGNED NOT NULL,
  module_id  INT UNSIGNED NOT NULL,
  order_index INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (path_id, module_id),
  KEY idx_path_modules_order (path_id, order_index),
  CONSTRAINT fk_path_modules_path FOREIGN KEY (path_id) REFERENCES learning_paths (id) ON DELETE CASCADE,
  CONSTRAINT fk_path_modules_module FOREIGN KEY (module_id) REFERENCES modules (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE user_avatars (
  user_id  INT UNSIGNED NOT NULL,
  avatar_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, avatar_id),
  CONSTRAINT fk_user_avatars_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_user_avatars_avatar FOREIGN KEY (avatar_id) REFERENCES avatars (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE user_progress (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id      INT UNSIGNED NOT NULL,
  level_id     INT UNSIGNED NOT NULL,
  status       ENUM('locked', 'available', 'completed') NOT NULL DEFAULT 'locked',
  score        INT UNSIGNED NOT NULL DEFAULT 0,
  attempts     INT UNSIGNED NOT NULL DEFAULT 0,
  completed_at DATETIME NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_progress_user_level (user_id, level_id),
  CONSTRAINT fk_progress_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_progress_level FOREIGN KEY (level_id) REFERENCES levels (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Registra el resultado de cada challenge por usuario. Evita premiar dos veces
-- el mismo challenge y permite saber cuántos challenges únicos van correctos.
CREATE TABLE user_challenges (
  user_id      INT UNSIGNED NOT NULL,
  challenge_id INT UNSIGNED NOT NULL,
  is_correct   TINYINT(1) NOT NULL DEFAULT 0,
  answered_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, challenge_id),
  CONSTRAINT fk_uchallenges_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_uchallenges_challenge FOREIGN KEY (challenge_id) REFERENCES challenges (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Laboratorios completados: cada laboratorio premia una sola vez.
CREATE TABLE user_labs (
  user_id      INT UNSIGNED NOT NULL,
  lab_id       INT UNSIGNED NOT NULL,
  completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, lab_id),
  CONSTRAINT fk_ulabs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_ulabs_lab FOREIGN KEY (lab_id) REFERENCES code_labs (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Recompensas diarias ya reclamadas (cofre y misiones).
CREATE TABLE user_daily_claims (
  user_id     INT UNSIGNED NOT NULL,
  claim_date  DATE NOT NULL,
  claim_key   VARCHAR(40) NOT NULL,
  xp_reward   INT UNSIGNED NOT NULL DEFAULT 0,
  coin_reward INT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, claim_date, claim_key),
  CONSTRAINT fk_daily_claims_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

ALTER TABLE users
  ADD CONSTRAINT fk_users_avatar FOREIGN KEY (avatar_id) REFERENCES avatars (id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_users_path FOREIGN KEY (path_id) REFERENCES learning_paths (id) ON DELETE SET NULL;
