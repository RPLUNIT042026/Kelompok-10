const express = require('express');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/skills - Daftar master skill
router.get('/', async (req, res, next) => {
  try {
    const { category, q } = req.query;
    let query = 'SELECT id, name, category FROM skills WHERE 1=1';
    const params = [];

    if (category && category !== 'Semua') {
      query += ' AND category = ?';
      params.push(category);
    }
    if (q && q.trim()) {
      query += ' AND name LIKE ?';
      params.push(`%${q.trim()}%`);
    }

    query += ' ORDER BY category ASC, name ASC';
    const [rows] = await pool.query(query, params);
    return res.json({ success: true, skills: rows });
  } catch (err) {
    return next(err);
  }
});

// GET /api/skills/my - Skill milik user yang login
router.get('/my', authenticateToken, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT us.id AS user_skill_id, us.type, us.proficiency_level,
              s.id AS skill_id, s.name, s.category
       FROM user_skills us
       JOIN skills s ON s.id = us.skill_id
       WHERE us.user_id = ?
       ORDER BY us.type ASC, s.name ASC`,
      [req.user.id]
    );

    return res.json({
      success: true,
      offered: rows.filter((r) => r.type === 'OFFERED'),
      wanted: rows.filter((r) => r.type === 'WANTED'),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/skills/my - Tambah keahlian OFFERED atau WANTED
router.post('/my', authenticateToken, async (req, res, next) => {
  try {
    const {
      skill_id,
      skill_name,
      category = 'Teknologi',
      type,
      proficiency_level = 'Intermediate',
    } = req.body;

    if (!type || !['OFFERED', 'WANTED'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Tipe keahlian harus OFFERED atau WANTED.',
      });
    }

    const allowedLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
    const level = allowedLevels.includes(proficiency_level) ? proficiency_level : 'Intermediate';

    let targetSkillId = skill_id ? Number(skill_id) : null;

    if (!targetSkillId) {
      if (!skill_name || !skill_name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Pilih skill yang tersedia atau masukkan nama skill baru.',
        });
      }
      const cleanName = skill_name.trim();
      const [found] = await pool.query('SELECT id FROM skills WHERE LOWER(name) = LOWER(?)', [cleanName]);
      if (found.length > 0) {
        targetSkillId = found[0].id;
      } else {
        const [inserted] = await pool.query(
          'INSERT INTO skills (name, category) VALUES (?, ?)',
          [cleanName, String(category || 'Lainnya').trim()]
        );
        targetSkillId = inserted.insertId;
      }
    }

    const [dup] = await pool.query(
      'SELECT id FROM user_skills WHERE user_id = ? AND skill_id = ? AND type = ?',
      [req.user.id, targetSkillId, type]
    );

    if (dup.length > 0) {
      return res.status(409).json({
        success: false,
        message: `Skill ini sudah terdaftar pada daftar ${type}.`,
      });
    }

    const [insertRes] = await pool.query(
      'INSERT INTO user_skills (user_id, skill_id, type, proficiency_level) VALUES (?, ?, ?, ?)',
      [req.user.id, targetSkillId, type, level]
    );

    const [created] = await pool.query(
      `SELECT us.id AS user_skill_id, us.type, us.proficiency_level,
              s.id AS skill_id, s.name, s.category
       FROM user_skills us
       JOIN skills s ON s.id = us.skill_id
       WHERE us.id = ?`,
      [insertRes.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Keahlian berhasil ditambahkan.',
      skill: created[0],
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/skills/my/:id - Perbarui level keahlian
router.put('/my/:id', authenticateToken, async (req, res, next) => {
  try {
    const { proficiency_level } = req.body;
    const allowedLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
    if (!allowedLevels.includes(proficiency_level)) {
      return res.status(400).json({
        success: false,
        message: 'Level keahlian tidak valid.',
      });
    }

    const [result] = await pool.query(
      'UPDATE user_skills SET proficiency_level = ? WHERE id = ? AND user_id = ?',
      [proficiency_level, req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Keahlian tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Level keahlian berhasil diperbarui.',
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/skills/my/:id - Hapus keahlian user
router.delete('/my/:id', authenticateToken, async (req, res, next) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM user_skills WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Keahlian tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'Keahlian berhasil dihapus.',
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
