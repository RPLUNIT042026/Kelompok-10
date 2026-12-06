const express = require('express');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/reviews - Kirim rating bintang 1-5 & ulasan untuk sesi yang sudah COMPLETED
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const reviewerId = req.user.id;
    const { swap_request_id, rating, comment = '' } = req.body;

    const parsedRating = Number(rating);
    if (!swap_request_id || !Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'ID sesi dan rating bintang (1 sampai 5) wajib valid.',
      });
    }

    const [swaps] = await pool.query('SELECT * FROM swap_requests WHERE id = ?', [swap_request_id]);
    if (swaps.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sesi pertukaran tidak ditemukan.',
      });
    }

    const swap = swaps[0];
    if (swap.requester_id !== reviewerId && swap.target_id !== reviewerId) {
      return res.status(403).json({
        success: false,
        message: 'Anda tidak memiliki akses untuk mengulas sesi ini.',
      });
    }

    if (swap.status !== 'COMPLETED') {
      return res.status(400).json({
        success: false,
        message: 'Rating hanya dapat diberikan setelah sesi selesai (COMPLETED).',
      });
    }

    const revieweeId = swap.requester_id === reviewerId ? swap.target_id : swap.requester_id;

    const [existing] = await pool.query(
      'SELECT id FROM reviews WHERE swap_request_id = ? AND reviewer_id = ?',
      [swap_request_id, reviewerId]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Anda sudah memberikan ulasan untuk sesi pertukaran ini.',
      });
    }

    const [insertRes] = await pool.query(
      `INSERT INTO reviews (swap_request_id, reviewer_id, reviewee_id, rating, comment)
       VALUES (?, ?, ?, ?, ?)`,
      [swap_request_id, reviewerId, revieweeId, parsedRating, String(comment || '').trim()]
    );

    const [created] = await pool.query(
      `SELECT r.*, u.name AS reviewer_name, u.university AS reviewer_university, u.avatar_url AS reviewer_avatar
       FROM reviews r
       JOIN users u ON u.id = r.reviewer_id
       WHERE r.id = ?`,
      [insertRes.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Terima kasih! Rating dan ulasanmu berhasil dikirim.',
      review: created[0],
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/reviews/my - Ulasan yang diterima user login
router.get('/my', authenticateToken, async (req, res, next) => {
  try {
    const [reviews] = await pool.query(
      `SELECT r.*, u.name AS reviewer_name, u.university AS reviewer_university, u.avatar_url AS reviewer_avatar
       FROM reviews r
       JOIN users u ON u.id = r.reviewer_id
       WHERE r.reviewee_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1))
        : 0;

    return res.json({
      success: true,
      avg_rating: avgRating,
      total_reviews: reviews.length,
      reviews,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/reviews/user/:userId - Ulasan untuk user tertentu
router.get('/user/:userId', async (req, res, next) => {
  try {
    const userId = Number(req.params.userId);
    const [reviews] = await pool.query(
      `SELECT r.*, u.name AS reviewer_name, u.university AS reviewer_university, u.avatar_url AS reviewer_avatar
       FROM reviews r
       JOIN users u ON u.id = r.reviewer_id
       WHERE r.reviewee_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );

    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1))
        : 0;

    return res.json({
      success: true,
      avg_rating: avgRating,
      total_reviews: reviews.length,
      reviews,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
