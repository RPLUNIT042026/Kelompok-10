const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { authenticateToken, JWT_SECRET } = require('../middleware/authMiddleware');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function getFullUserProfile(userId) {
  const [users] = await pool.query(
    `SELECT u.id, u.name, u.email, u.university, u.major, u.semester, u.bio, u.avatar_url, u.created_at,
            COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
            COUNT(DISTINCT r.id) AS review_count
     FROM users u
     LEFT JOIN reviews r ON r.reviewee_id = u.id
     WHERE u.id = ?
     GROUP BY u.id`,
    [userId]
  );

  if (!users.length) return null;

  const [skills] = await pool.query(
    `SELECT us.id AS user_skill_id, us.type, us.proficiency_level,
            s.id AS skill_id, s.name, s.category
     FROM user_skills us
     JOIN skills s ON s.id = us.skill_id
     WHERE us.user_id = ?
     ORDER BY us.type ASC, s.name ASC`,
    [userId]
  );

  const user = users[0];
  user.avg_rating = Number(user.avg_rating) || 0;
  user.review_count = Number(user.review_count) || 0;
  user.offered_skills = skills.filter((s) => s.type === 'OFFERED');
  user.wanted_skills = skills.filter((s) => s.type === 'WANTED');
  return user;
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, university, major, semester = 1, bio = '' } = req.body;

    if (!name || !email || !password || !university || !major) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, password, universitas, dan jurusan wajib diisi.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 6 karakter.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar. Silakan login.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const seedName = encodeURIComponent(String(name).trim().split(' ')[0] || 'Student');
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${seedName}`;

    const [result] = await pool.query(
      `INSERT INTO users (name, email, password_hash, university, major, semester, bio, avatar_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(name).trim(),
        normalizedEmail,
        passwordHash,
        String(university).trim(),
        String(major).trim(),
        Math.max(1, Math.min(14, Number(semester) || 1)),
        String(bio || '').trim(),
        avatarUrl,
      ]
    );

    const user = await getFullUserProfile(result.insertId);
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil! Selamat datang di Skill Swap.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    const dbUser = rows[0];
    const isMatch = await bcrypt.compare(password, dbUser.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    const user = await getFullUserProfile(dbUser.id);
    const token = signToken(user);

    return res.json({
      success: true,
      message: 'Login berhasil.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const user = await getFullUserProfile(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }
    return res.json({ success: true, user });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/auth/profile
router.put('/profile', authenticateToken, async (req, res, next) => {
  try {
    const { name, university, major, semester, bio, avatar_url } = req.body;
    if (!name || !university || !major) {
      return res.status(400).json({
        success: false,
        message: 'Nama, universitas, dan jurusan wajib diisi.',
      });
    }

    await pool.query(
      `UPDATE users
       SET name = ?, university = ?, major = ?, semester = ?, bio = ?, avatar_url = COALESCE(?, avatar_url)
       WHERE id = ?`,
      [
        String(name).trim(),
        String(university).trim(),
        String(major).trim(),
        Math.max(1, Math.min(14, Number(semester) || 1)),
        String(bio || '').trim(),
        avatar_url ? String(avatar_url).trim() : null,
        req.user.id,
      ]
    );

    const user = await getFullUserProfile(req.user.id);
    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      user,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
module.exports.getFullUserProfile = getFullUserProfile;
