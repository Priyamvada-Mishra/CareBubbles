const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Verifies the JWT from the Authorization header or cookie.
 * Attaches req.user = { user_id, email, role, patient_id, doctor_id }
 */
function authenticate(req, res, next) {
  try {
    let token = null;

    // 1. Try Authorization: Bearer <token>
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }

    // 2. Try cookie
    if (!token && req.cookies && req.cookies.cb_token) {
      token = req.cookies.cb_token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired — please log in again' });
    }
    return res.status(401).json({ success: false, message: 'Invalid authentication token' });
  }
}

/**
 * Restrict access to specific roles.
 * Usage: authorize('admin'), authorize('admin', 'doctor')
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to access this resource' });
    }
    next();
  };
}

module.exports = { authenticate, authorize };
