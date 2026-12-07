-- Skill Swap Database Schema (MySQL 8.0+)
-- Platform Barter Keahlian Antarmahasiswa

CREATE DATABASE IF NOT EXISTS skill_swap
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE skill_swap;

-- Drop tables in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS swap_requests;
DROP TABLE IF EXISTS user_skills;
DROP TABLE IF EXISTS skills;
DROP TABLE IF EXISTS users;

-- 1. Tabel Users (Profil Mahasiswa)
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  university VARCHAR(120) NOT NULL,
  major VARCHAR(120) NOT NULL,
  semester TINYINT UNSIGNED DEFAULT 1,
  bio TEXT,
  avatar_url VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_university (university),
  INDEX idx_users_major (major)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabel Master Skills
CREATE TABLE skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(60) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_skills_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabel User Skills (Relasi M:N dengan tipe OFFERED / WANTED)
CREATE TABLE user_skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  skill_id INT NOT NULL,
  type ENUM('OFFERED', 'WANTED') NOT NULL,
  proficiency_level ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert') DEFAULT 'Intermediate',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_skills_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_skills_skill
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
  UNIQUE KEY uq_user_skill_type (user_id, skill_id, type),
  INDEX idx_user_skills_lookup (type, skill_id, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabel Swap Requests (Permintaan Barter & Sesi Aktif)
CREATE TABLE swap_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  requester_id INT NOT NULL,
  target_id INT NOT NULL,
  offered_skill_id INT NOT NULL,
  wanted_skill_id INT NOT NULL,
  message TEXT,
  schedule_note VARCHAR(255) DEFAULT NULL,
  status ENUM('PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  requester_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  target_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_swap_requester
    FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_swap_target
    FOREIGN KEY (target_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_swap_offered_skill
    FOREIGN KEY (offered_skill_id) REFERENCES skills(id) ON DELETE CASCADE,
  CONSTRAINT fk_swap_wanted_skill
    FOREIGN KEY (wanted_skill_id) REFERENCES skills(id) ON DELETE CASCADE,
  INDEX idx_swap_requester (requester_id, status),
  INDEX idx_swap_target (target_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabel Reviews (Rating Bintang 1-5 & Ulasan Pasca-Sesi)
CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  swap_request_id INT NOT NULL,
  reviewer_id INT NOT NULL,
  reviewee_id INT NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT fk_reviews_swap
    FOREIGN KEY (swap_request_id) REFERENCES swap_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_reviewer
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_reviewee
    FOREIGN KEY (reviewee_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_review_per_swap_reviewer (swap_request_id, reviewer_id),
  INDEX idx_reviews_reviewee (reviewee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
