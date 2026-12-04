const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { authenticate, authorize } = require('../middleware/auth');
const c = require('../controllers/authController');

// Rate limit login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login',              loginLimiter, c.login);
router.post('/register',           c.registerPatient);
router.post('/logout',             authenticate, c.logout);
router.get ('/me',                 authenticate, c.me);
router.post('/forgot-password',    c.forgotPassword);
router.post('/reset-password',     c.resetPassword);
router.post('/create-doctor-account', authenticate, authorize('admin'), c.createDoctorAccount);
router.put ('/change-password',    authenticate, c.changePassword);

module.exports = router;
