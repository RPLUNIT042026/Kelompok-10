const express = require('express');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

const SWAP_SELECT_QUERY = `
  SELECT sr.*,
         req.name AS requester_name,
         req.university AS requester_university,
         req.major AS requester_major,
         req.avatar_url AS requester_avatar,
         tgt.name AS target_name,
         tgt.university AS target_university,
         tgt.major AS target_major,
         tgt.avatar_url AS target_avatar,
         os.name AS offered_skill_name,
         os.category AS offered_skill_category,
         ws.name AS wanted_skill_name,
         ws.category AS wanted_skill_category,
         EXISTS(
           SELECT 1 FROM reviews r
           WHERE r.swap_request_id = sr.id AND r.reviewer_id = ?
         ) AS has_reviewed
  FROM swap_requests sr
  JOIN users req ON req.id = sr.requester_id
  JOIN users tgt ON tgt.id = sr.target_id
  JOIN skills os ON os.id = sr.offered_skill_id
  JOIN skills ws ON ws.id = sr.wanted_skill_id
`;

// GET /api/swaps - Semua permintaan & sesi pertukaran milik user login
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `${SWAP_SELECT_QUERY}
       WHERE sr.requester_id = ? OR sr.target_id = ?
       ORDER BY sr.updated_at DESC, sr.created_at DESC`,
      [userId, userId, userId]
    );

    const swaps = rows.map((row) => ({
      ...row,
      requester_confirmed: Boolean(row.requester_confirmed),
      target_confirmed: Boolean(row.target_confirmed),
      has_reviewed: Boolean(row.has_reviewed),
      my_role: row.requester_id === userId ? 'REQUESTER' : 'TARGET',
    }));

    return res.json({
      success: true,
      swaps,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/swaps - Ajukan pertukaran keahlian baru
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const requesterId = req.user.id;
    const {
      target_id,
      offered_skill_id,
      wanted_skill_id,
      message = '',
      schedule_note = '',
    } = req.body;

    if (!target_id || !offered_skill_id || !wanted_skill_id) {
      return res.status(400).json({
        success: false,
        message: 'Partner tujuan, skill yang ditawarkan, dan skill yang dicari wajib dipilih.',
      });
    }

    if (Number(target_id) === requesterId) {
      return res.status(400).json({
        success: false,
        message: 'Tidak dapat mengajukan pertukaran dengan diri sendiri.',
      });
    }

    const [targetUsers] = await pool.query('SELECT id FROM users WHERE id = ?', [target_id]);
    if (targetUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Partner tujuan tidak ditemukan.',
      });
    }

    const [dup] = await pool.query(
      `SELECT id FROM swap_requests
       WHERE ((requester_id = ? AND target_id = ?) OR (requester_id = ? AND target_id = ?))
         AND offered_skill_id = ? AND wanted_skill_id = ?
         AND status IN ('PENDING', 'ACCEPTED')`,
      [requesterId, target_id, target_id, requesterId, offered_skill_id, wanted_skill_id]
    );

    if (dup.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Permintaan pertukaran aktif untuk kombinasi skill ini sudah ada.',
      });
    }

    const [insertRes] = await pool.query(
      `INSERT INTO swap_requests (requester_id, target_id, offered_skill_id, wanted_skill_id, message, schedule_note, status)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING')`,
      [
        requesterId,
        Number(target_id),
        Number(offered_skill_id),
        Number(wanted_skill_id),
        String(message || '').trim(),
        String(schedule_note || '').trim() || null,
      ]
    );

    const [created] = await pool.query(
      `${SWAP_SELECT_QUERY} WHERE sr.id = ?`,
      [requesterId, insertRes.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Permintaan pertukaran berhasil dikirim!',
      swap: {
        ...created[0],
        requester_confirmed: Boolean(created[0].requester_confirmed),
        target_confirmed: Boolean(created[0].target_confirmed),
        has_reviewed: false,
        my_role: 'REQUESTER',
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/swaps/:id/respond - Terima atau Tolak permintaan pertukaran
router.patch('/:id/respond', authenticateToken, async (req, res, next) => {
  try {
    const swapId = Number(req.params.id);
    const { action } = req.body; // 'ACCEPT' | 'REJECT'
    const normalized = String(action || '').toUpperCase();

    if (!['ACCEPT', 'ACCEPTED', 'REJECT', 'REJECTED'].includes(normalized)) {
      return res.status(400).json({
        success: false,
        message: 'Aksi harus ACCEPT atau REJECT.',
      });
    }

    const newStatus = normalized.startsWith('ACCEPT') ? 'ACCEPTED' : 'REJECTED';

    const [rows] = await pool.query('SELECT * FROM swap_requests WHERE id = ?', [swapId]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Permintaan pertukaran tidak ditemukan.',
      });
    }

    const swap = rows[0];
    if (swap.target_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Hanya penerima permintaan yang dapat menerima atau menolak pertukaran ini.',
      });
    }

    if (swap.status !== 'PENDING') {
      return res.status(400).json({
        success: false,
        message: `Permintaan sudah berstatus ${swap.status}.`,
      });
    }

    await pool.query('UPDATE swap_requests SET status = ? WHERE id = ?', [newStatus, swapId]);

    const [updated] = await pool.query(
      `${SWAP_SELECT_QUERY} WHERE sr.id = ?`,
      [req.user.id, swapId]
    );

    return res.json({
      success: true,
      message:
        newStatus === 'ACCEPTED'
          ? 'Pertukaran diterima! Sesi kini aktif.'
          : 'Permintaan pertukaran ditolak.',
      swap: {
        ...updated[0],
        requester_confirmed: Boolean(updated[0].requester_confirmed),
        target_confirmed: Boolean(updated[0].target_confirmed),
        has_reviewed: Boolean(updated[0].has_reviewed),
        my_role: 'TARGET',
      },
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/swaps/:id/cancel - Batalkan permintaan PENDING oleh pengirim
router.patch('/:id/cancel', authenticateToken, async (req, res, next) => {
  try {
    const swapId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM swap_requests WHERE id = ?', [swapId]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Permintaan pertukaran tidak ditemukan.',
      });
    }

    const swap = rows[0];
    if (swap.requester_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Hanya pengaju permintaan yang dapat membatalkan.',
      });
    }

    if (swap.status !== 'PENDING') {
      return res.status(400).json({
        success: false,
        message: 'Hanya permintaan berstatus PENDING yang dapat dibatalkan.',
      });
    }

    await pool.query("UPDATE swap_requests SET status = 'CANCELLED' WHERE id = ?", [swapId]);

    return res.json({
      success: true,
      message: 'Permintaan pertukaran dibatalkan.',
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/swaps/:id/complete - Konfirmasi sesi pertukaran selesai
router.patch('/:id/complete', authenticateToken, async (req, res, next) => {
  try {
    const swapId = Number(req.params.id);
    const [rows] = await pool.query('SELECT * FROM swap_requests WHERE id = ?', [swapId]);
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sesi pertukaran tidak ditemukan.',
      });
    }

    const swap = rows[0];
    const isRequester = swap.requester_id === req.user.id;
    const isTarget = swap.target_id === req.user.id;

    if (!isRequester && !isTarget) {
      return res.status(403).json({
        success: false,
        message: 'Anda bukan peserta dalam sesi pertukaran ini.',
      });
    }

    if (swap.status !== 'ACCEPTED') {
      return res.status(400).json({
        success: false,
        message: 'Hanya sesi aktif (ACCEPTED) yang dapat dikonfirmasi selesai.',
      });
    }

    const requesterConfirmed = isRequester ? true : Boolean(swap.requester_confirmed);
    const targetConfirmed = isTarget ? true : Boolean(swap.target_confirmed);

    await pool.query(
      `UPDATE swap_requests
       SET requester_confirmed = ?, target_confirmed = ?, status = 'COMPLETED'
       WHERE id = ?`,
      [requesterConfirmed, targetConfirmed, swapId]
    );

    const [updated] = await pool.query(
      `${SWAP_SELECT_QUERY} WHERE sr.id = ?`,
      [req.user.id, swapId]
    );

    return res.json({
      success: true,
      message: 'Sesi pertukaran dikonfirmasi selesai! Sekarang kamu dapat memberikan rating & ulasan.',
      swap: {
        ...updated[0],
        requester_confirmed: Boolean(updated[0].requester_confirmed),
        target_confirmed: Boolean(updated[0].target_confirmed),
        has_reviewed: Boolean(updated[0].has_reviewed),
        my_role: isRequester ? 'REQUESTER' : 'TARGET',
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
