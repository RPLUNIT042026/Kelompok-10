const express = require('express');
const pool = require('../config/db');
const { authenticateToken, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * Mengambil seluruh user (selain excludeUserId) beserta skill dan statistik rating.
 */
async function fetchAllPartnersWithSkills(excludeUserId = null) {
  let userSql = `
    SELECT u.id, u.name, u.email, u.university, u.major, u.semester, u.bio, u.avatar_url,
           COALESCE(ROUND(AVG(r.rating), 1), 0) AS avg_rating,
           COUNT(DISTINCT r.id) AS review_count,
           (
             SELECT COUNT(*)
             FROM swap_requests sr
             WHERE (sr.requester_id = u.id OR sr.target_id = u.id)
               AND sr.status = 'COMPLETED'
           ) AS completed_swaps
    FROM users u
    LEFT JOIN reviews r ON r.reviewee_id = u.id
  `;
  const params = [];
  if (excludeUserId) {
    userSql += ' WHERE u.id != ?';
    params.push(excludeUserId);
  }
  userSql += ' GROUP BY u.id ORDER BY u.id ASC';

  const [users] = await pool.query(userSql, params);
  if (users.length === 0) return [];

  const userIds = users.map((u) => u.id);
  const [skillRows] = await pool.query(
    `SELECT us.user_id, us.id AS user_skill_id, us.type, us.proficiency_level,
            s.id AS skill_id, s.name, s.category
     FROM user_skills us
     JOIN skills s ON s.id = us.skill_id
     WHERE us.user_id IN (?)
     ORDER BY s.name ASC`,
    [userIds]
  );

  const skillMap = new Map();
  for (const row of skillRows) {
    if (!skillMap.has(row.user_id)) {
      skillMap.set(row.user_id, { offered: [], wanted: [] });
    }
    const bucket = skillMap.get(row.user_id);
    if (row.type === 'OFFERED') {
      bucket.offered.push(row);
    } else {
      bucket.wanted.push(row);
    }
  }

  return users.map((u) => {
    const userSkills = skillMap.get(u.id) || { offered: [], wanted: [] };
    return {
      ...u,
      avg_rating: Number(u.avg_rating) || 0,
      review_count: Number(u.review_count) || 0,
      completed_swaps: Number(u.completed_swaps) || 0,
      offered_skills: userSkills.offered,
      wanted_skills: userSkills.wanted,
    };
  });
}

/**
 * Algoritma Bidirectional Skill Matching:
 * Mencocokkan User A (pengguna saat ini) dan User B (kandidat partner) secara dua arah:
 * - B.OFFERED ∩ A.WANTED (apa yang B bisa ajarkan ke A)
 * - A.OFFERED ∩ B.WANTED (apa yang A bisa ajarkan ke B)
 */
function computeBidirectionalMatch(currentUserSkills, partner) {
  const myOfferedIds = new Set(currentUserSkills.offered.map((s) => s.skill_id));
  const myWantedIds = new Set(currentUserSkills.wanted.map((s) => s.skill_id));

  // Skill yang ditawarkan partner B dan dicari oleh user A
  const skillsTheyTeachMe = partner.offered_skills.filter((s) => myWantedIds.has(s.skill_id));

  // Skill yang dicari partner B dan ditawarkan oleh user A
  const skillsITeachThem = partner.wanted_skills.filter((s) => myOfferedIds.has(s.skill_id));

  const isMutualMatch = skillsTheyTeachMe.length > 0 && skillsITeachThem.length > 0;
  const hasPartialMatch = skillsTheyTeachMe.length > 0 || skillsITeachThem.length > 0;

  let matchScore = 0;
  if (isMutualMatch) {
    matchScore = 100;
  } else if (hasPartialMatch) {
    matchScore = 60;
  }

  return {
    ...partner,
    is_mutual_match: isMutualMatch,
    match_score: matchScore,
    match_details: {
      skills_they_teach_me: skillsTheyTeachMe,
      skills_i_teach_them: skillsITeachThem,
    },
  };
}

async function getCurrentUserSkills(userId) {
  const [rows] = await pool.query(
    `SELECT us.type, us.proficiency_level, s.id AS skill_id, s.name, s.category
     FROM user_skills us
     JOIN skills s ON s.id = us.skill_id
     WHERE us.user_id = ?`,
    [userId]
  );
  return {
    offered: rows.filter((r) => r.type === 'OFFERED'),
    wanted: rows.filter((r) => r.type === 'WANTED'),
  };
}

// GET /api/matches/recommendations - Rekomendasi Bidirectional Match untuk user login
router.get('/recommendations', authenticateToken, async (req, res, next) => {
  try {
    const mySkills = await getCurrentUserSkills(req.user.id);
    const partners = await fetchAllPartnersWithSkills(req.user.id);

    const evaluated = partners
      .map((partner) => computeBidirectionalMatch(mySkills, partner))
      .filter((p) => p.match_score > 0)
      .sort((a, b) => {
        if (a.is_mutual_match !== b.is_mutual_match) {
          return a.is_mutual_match ? -1 : 1;
        }
        const totalMatchesA =
          a.match_details.skills_they_teach_me.length + a.match_details.skills_i_teach_them.length;
        const totalMatchesB =
          b.match_details.skills_they_teach_me.length + b.match_details.skills_i_teach_them.length;
        if (totalMatchesB !== totalMatchesA) {
          return totalMatchesB - totalMatchesA;
        }
        return b.avg_rating - a.avg_rating;
      });

    return res.json({
      success: true,
      my_skills_summary: {
        offered_count: mySkills.offered.length,
        wanted_count: mySkills.wanted.length,
      },
      mutual_count: evaluated.filter((p) => p.is_mutual_match).length,
      recommendations: evaluated,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/matches/explore - Eksplorasi partner dengan filter pencarian, kategori, dan mutual toggle
router.get('/explore', optionalAuth, async (req, res, next) => {
  try {
    const { q = '', category = 'Semua', onlyMutual = 'false' } = req.query;
    const currentUserId = req.user ? req.user.id : null;

    const partners = await fetchAllPartnersWithSkills(currentUserId);
    let mySkills = { offered: [], wanted: [] };
    if (currentUserId) {
      mySkills = await getCurrentUserSkills(currentUserId);
    }

    let results = partners.map((partner) =>
      currentUserId
        ? computeBidirectionalMatch(mySkills, partner)
        : {
            ...partner,
            is_mutual_match: false,
            match_score: 0,
            match_details: { skills_they_teach_me: [], skills_i_teach_them: [] },
          }
    );

    if (q && q.trim()) {
      const needle = q.trim().toLowerCase();
      results = results.filter((p) => {
        const inProfile =
          p.name.toLowerCase().includes(needle) ||
          p.university.toLowerCase().includes(needle) ||
          p.major.toLowerCase().includes(needle) ||
          (p.bio && p.bio.toLowerCase().includes(needle));
        const inSkills =
          p.offered_skills.some((s) => s.name.toLowerCase().includes(needle)) ||
          p.wanted_skills.some((s) => s.name.toLowerCase().includes(needle));
        return inProfile || inSkills;
      });
    }

    if (category && category !== 'Semua') {
      results = results.filter(
        (p) =>
          p.offered_skills.some((s) => s.category === category) ||
          p.wanted_skills.some((s) => s.category === category)
      );
    }

    if (onlyMutual === 'true') {
      results = results.filter((p) => p.is_mutual_match);
    }

    results.sort((a, b) => {
      if (a.is_mutual_match !== b.is_mutual_match) {
        return a.is_mutual_match ? -1 : 1;
      }
      if (b.match_score !== a.match_score) {
        return b.match_score - a.match_score;
      }
      return b.avg_rating - a.avg_rating;
    });

    return res.json({
      success: true,
      total: results.length,
      partners: results,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/matches/users/:id - Detail partner & ulasannya
router.get('/users/:id', optionalAuth, async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    const partners = await fetchAllPartnersWithSkills(null);
    const partner = partners.find((p) => p.id === targetId);

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partner tidak ditemukan.',
      });
    }

    let enriched = {
      ...partner,
      is_mutual_match: false,
      match_score: 0,
      match_details: { skills_they_teach_me: [], skills_i_teach_them: [] },
    };

    if (req.user && req.user.id !== targetId) {
      const mySkills = await getCurrentUserSkills(req.user.id);
      enriched = computeBidirectionalMatch(mySkills, partner);
    }

    const [reviews] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at,
              u.id AS reviewer_id, u.name AS reviewer_name, u.university AS reviewer_university, u.avatar_url AS reviewer_avatar
       FROM reviews r
       JOIN users u ON u.id = r.reviewer_id
       WHERE r.reviewee_id = ?
       ORDER BY r.created_at DESC`,
      [targetId]
    );

    return res.json({
      success: true,
      partner: enriched,
      reviews,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
