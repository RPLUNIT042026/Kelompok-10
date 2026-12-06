const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'skill_swap_super_secret_key_2026';

/**
 * Middleware wajib untuk memverifikasi JWT token pada Authorization header.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token autentikasi tidak ditemukan.',
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid atau sudah kedaluwarsa.',
    });
  }
}

/**
 * Middleware opsional: melampirkan req.user jika token valid tersedia.
 */
function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return next();
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch (_err) {
    req.user = null;
  }
  return next();
}

module.exports = {
  authenticateToken,
  optionalAuth,
  JWT_SECRET,
};
