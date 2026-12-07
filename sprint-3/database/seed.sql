-- Skill Swap Seed Data (MySQL 8.0+)
-- Semua akun dummy menggunakan password: password123

USE skill_swap;

SET FOREIGN_KEY_CHECKS = 0;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Seed Users (Password: password123)
INSERT INTO users (id, name, email, password_hash, university, major, semester, bio, avatar_url) VALUES
(1, 'Alya Putri', 'alya@ui.ac.id', '$2a$10$rQejGj1mnJQtFr9DnUSYAOSuTzbXcyLi4vHTi.07qnockRa1w/U6u', 'Universitas Indonesia', 'Ilmu Komputer', 5, 'Antusias di pengembangan web React dan desain produk. Sedang persiapan beasiswa ke luar negeri sehingga ingin melatih TOEFL dan public speaking.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alya'),
(2, 'Bima Pratama', 'bima@itb.ac.id', '$2a$10$rQejGj1mnJQtFr9DnUSYAOSuTzbXcyLi4vHTi.07qnockRa1w/U6u', 'Institut Teknologi Bandung', 'Desain Komunikasi Visual', 6, 'Product designer kampus yang suka eksplorasi micro-interaction di Figma. Lagi belajar coding frontend biar bisa bikin prototipe interaktif sendiri.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bima'),
(3, 'Citra Dewi', 'citra@ugm.ac.id', '$2a$10$rQejGj1mnJQtFr9DnUSYAOSuTzbXcyLi4vHTi.07qnockRa1w/U6u', 'Universitas Gadjah Mada', 'Sastra Inggris', 4, 'Tutor bahasa Inggris paruh waktu dengan skor IELTS 8.0. Tertarik masuk ke dunia data analytics menggunakan Python dan SQL.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Citra'),
(4, 'Dimas Saputra', 'dimas@its.ac.id', '$2a$10$rQejGj1mnJQtFr9DnUSYAOSuTzbXcyLi4vHTi.07qnockRa1w/U6u', 'Institut Teknologi Sepuluh Nopember', 'Sistem Informasi', 6, 'Backend developer dan asisten lab basis data. Ingin memperdalam skill video editing dan desain antarmuka untuk portofolio proyek.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dimas'),
(5, 'Eka Larasati', 'eka@binus.ac.id', '$2a$10$rQejGj1mnJQtFr9DnUSYAOSuTzbXcyLi4vHTi.07qnockRa1w/U6u', 'Universitas Bina Nusantara', 'Manajemen Bisnis', 5, 'Aktif di himpunan kewirausahaan dan kompetisi business case. Siap berbagi tips pitch deck dan copywriting yang persuasif.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Eka'),
(6, 'Farhan Hakim', 'farhan@telkomuniversity.ac.id', '$2a$10$rQejGj1mnJQtFr9DnUSYAOSuTzbXcyLi4vHTi.07qnockRa1w/U6u', 'Telkom University', 'Teknik Telekomunikasi', 7, 'Content creator kampus dan frontend enthusiast. Sedang membangun SaaS kecil dan ingin belajar arsitektur backend Node.js.', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Farhan');

-- 2. Seed Master Skills
INSERT INTO skills (id, name, category) VALUES
(1, 'React.js', 'Teknologi'),
(2, 'Node.js & Express', 'Teknologi'),
(3, 'Python Data Science', 'Teknologi'),
(4, 'SQL & Database', 'Teknologi'),
(5, 'Tailwind CSS', 'Teknologi'),
(6, 'JavaScript ES6+', 'Teknologi'),
(7, 'UI/UX Design', 'Desain'),
(8, 'Figma Prototyping', 'Desain'),
(9, 'Adobe Illustrator', 'Desain'),
(10, 'Video Editing', 'Desain'),
(11, 'Public Speaking', 'Bahasa & Komunikasi'),
(12, 'TOEFL & IELTS Prep', 'Bahasa & Komunikasi'),
(13, 'Academic Writing', 'Bahasa & Komunikasi'),
(14, 'Digital Marketing', 'Bisnis'),
(15, 'Copywriting', 'Bisnis'),
(16, 'Pitch Deck & Presentasi', 'Bisnis'),
(17, 'Excel Analisis Data', 'Akademik');

-- 3. Seed User Skills (OFFERED / WANTED)
INSERT INTO user_skills (user_id, skill_id, type, proficiency_level) VALUES
-- Alya (1)
(1, 1, 'OFFERED', 'Advanced'),
(1, 7, 'OFFERED', 'Intermediate'),
(1, 3, 'OFFERED', 'Intermediate'),
(1, 11, 'WANTED', 'Beginner'),
(1, 12, 'WANTED', 'Intermediate'),
(1, 8, 'WANTED', 'Beginner'),

-- Bima (2) - 100% Mutual Match dengan Alya
(2, 8, 'OFFERED', 'Expert'),
(2, 9, 'OFFERED', 'Advanced'),
(2, 11, 'OFFERED', 'Advanced'),
(2, 1, 'WANTED', 'Beginner'),
(2, 5, 'WANTED', 'Beginner'),
(2, 6, 'WANTED', 'Beginner'),

-- Citra (3) - 100% Mutual Match dengan Alya
(3, 12, 'OFFERED', 'Expert'),
(3, 13, 'OFFERED', 'Advanced'),
(3, 11, 'OFFERED', 'Intermediate'),
(3, 3, 'WANTED', 'Beginner'),
(3, 4, 'WANTED', 'Beginner'),
(3, 17, 'WANTED', 'Beginner'),

-- Dimas (4) - 100% Mutual Match dengan Farhan
(4, 4, 'OFFERED', 'Expert'),
(4, 2, 'OFFERED', 'Advanced'),
(4, 17, 'OFFERED', 'Advanced'),
(4, 7, 'WANTED', 'Beginner'),
(4, 10, 'WANTED', 'Beginner'),
(4, 15, 'WANTED', 'Beginner'),

-- Eka (5)
(5, 14, 'OFFERED', 'Advanced'),
(5, 15, 'OFFERED', 'Advanced'),
(5, 16, 'OFFERED', 'Expert'),
(5, 7, 'WANTED', 'Beginner'),
(5, 10, 'WANTED', 'Intermediate'),
(5, 1, 'WANTED', 'Beginner'),

-- Farhan (6) - 100% Mutual Match dengan Dimas & Bima
(6, 10, 'OFFERED', 'Advanced'),
(6, 5, 'OFFERED', 'Advanced'),
(6, 6, 'OFFERED', 'Intermediate'),
(6, 2, 'WANTED', 'Intermediate'),
(6, 16, 'WANTED', 'Beginner'),
(6, 8, 'WANTED', 'Beginner');

-- 4. Seed Swap Requests
INSERT INTO swap_requests (id, requester_id, target_id, offered_skill_id, wanted_skill_id, message, schedule_note, status, requester_confirmed, target_confirmed) VALUES
(1, 1, 3, 3, 12, 'Halo Citra! Aku bisa bantu ajarin Python Pandas dasar untuk analisis data, boleh tukar dengan latihan speaking IELTS?', 'Rabu & Jumat malam via Zoom (19.30 WIB)', 'COMPLETED', TRUE, TRUE),
(2, 2, 1, 8, 1, 'Hai Alya, aku lihat kamu cari Figma Prototyping. Aku bisa share workflow auto-layout & component di Figma, tukar belajar dasar React hooks ya!', 'Sabtu pagi jam 10.00 WIB via Google Meet', 'ACCEPTED', FALSE, FALSE),
(3, 6, 1, 5, 7, 'Halo Alya! Mau barter belajar Tailwind CSS utility patterns dengan dasar-dasar UX Research & wireframe?', 'Fleksibel sore hari Senin-Kamis', 'PENDING', FALSE, FALSE),
(4, 4, 6, 2, 10, 'Halo Farhan, yuk barter materi REST API Node.js + Express dengan teknik editing Premiere Pro / CapCut PC.', 'Minggu siang jam 13.00 WIB', 'COMPLETED', TRUE, TRUE),
(5, 5, 4, 15, 4, 'Halo Dimas, aku bisa bantu copywriting untuk landing page portofoliomu, boleh ajarin aku query SQL dasar?', 'Selasa malam jam 20.00 WIB', 'PENDING', FALSE, FALSE);

-- 5. Seed Reviews
INSERT INTO reviews (swap_request_id, reviewer_id, reviewee_id, rating, comment) VALUES
(1, 1, 3, 5, 'Citra sangat sabar dalam mengoreksi pronunciation dan struktur jawaban IELTS Speaking. Materinya terstruktur banget!'),
(1, 3, 1, 5, 'Penjelasan Alya tentang Python & Pandas gampang dipahami bahkan buat anak non-IT seperti saya. Recommended partner!'),
(4, 4, 6, 4, 'Farhan ngajarin shortcut dan alur color grading yang praktis. Langsung kepakai buat video demo tugas kuliah.'),
(4, 6, 4, 5, 'Dimas jago banget jelasin konsep middleware dan koneksi MySQL di Express. Kode langsung jalan tanpa error!');
