const bcrypt    = require('bcrypt');
const jwt       = require('jsonwebtoken');
const crypto    = require('crypto');
const { pool }  = require('../config/db');
const { success, created, badRequest, notFound } = require('../utils/response');
require('dotenv').config();

const SALT_ROUNDS = 12;
const TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function issueToken(user) {
  return jwt.sign(
    {
      user_id:    user.user_id,
      email:      user.email,
      role:       user.role,
      full_name:  user.full_name,
      patient_id: user.patient_id || null,
      doctor_id:  user.doctor_id  || null,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function setCookie(res, token) {
  res.cookie('cb_token', token, {
    httpOnly: true,
    secure:   process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    maxAge:   TOKEN_EXPIRY_MS,
  });
}

// ── POST /api/auth/login ──────────────────────────────────────
async function login(req, res, next) {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return badRequest(res, 'Email and password are required');

    const [[user]] = await pool.execute(
      `SELECT u.*, d.full_name AS doctor_name
       FROM users u
       LEFT JOIN doctors d ON d.doctor_id = u.doctor_id
       WHERE u.email = ?`,
      [email.toLowerCase().trim()]
    );

    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    if (user.account_status !== 'active') return res.status(403).json({ success: false, message: 'Account is inactive. Contact administration.' });

    // Verify the selected role matches the account's actual role
    if (role && user.role !== role) {
      const roleNames = { patient: 'a Patient', doctor: 'a Doctor', admin: 'Management' };
      return res.status(403).json({
        success: false,
        message: `This account is not ${roleNames[role] || 'that role'}. Please select the correct role or use the right credentials.`,
      });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const token = issueToken(user);
    setCookie(res, token);

    // Safe user object — never return password_hash
    const safeUser = {
      user_id:    user.user_id,
      email:      user.email,
      role:       user.role,
      full_name:  user.full_name,
      patient_id: user.patient_id,
      doctor_id:  user.doctor_id,
    };

    success(res, { token, user: safeUser }, 'Login successful');
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/register (patients only) ───────────────────
async function registerPatient(req, res, next) {
  try {
    const { first_name, last_name, email, password, confirm_password, date_of_birth, gender, address, phone } = req.body;

    if (!first_name || !last_name || !email || !password || !date_of_birth || !gender)
      return badRequest(res, 'All required fields must be filled');

    if (password !== confirm_password)
      return badRequest(res, 'Passwords do not match');

    if (password.length < 8)
      return badRequest(res, 'Password must be at least 8 characters');

    const emailLower = email.toLowerCase().trim();

    // Check duplicate
    const [[existing]] = await pool.execute('SELECT user_id FROM users WHERE email = ?', [emailLower]);
    if (existing) return badRequest(res, 'An account with this email already exists');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Create patient record
      const [patResult] = await conn.execute(
        `INSERT INTO patients (first_name, last_name, date_of_birth, gender, address, email)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [first_name, last_name, date_of_birth, gender, address || null, emailLower]
      );
      const patientId = patResult.insertId;

      // Add phone if provided
      if (phone) {
        await conn.execute('INSERT INTO patient_phones (patient_id, phone) VALUES (?, ?)', [patientId, phone]);
      }

      // Hash and create user account
      const hash = await bcrypt.hash(password, SALT_ROUNDS);
      const [userResult] = await conn.execute(
        `INSERT INTO users (email, password_hash, role, full_name, patient_id, account_status)
         VALUES (?, ?, 'patient', ?, ?, 'active')`,
        [emailLower, hash, `${first_name} ${last_name}`, patientId]
      );

      await conn.commit();

      const [[newUser]] = await pool.execute('SELECT * FROM users WHERE user_id = ?', [userResult.insertId]);
      const token = issueToken(newUser);
      setCookie(res, token);

      created(res, {
        token,
        user: { user_id: newUser.user_id, email: newUser.email, role: newUser.role, full_name: newUser.full_name, patient_id: patientId },
      }, 'Account created successfully');
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/logout ─────────────────────────────────────
async function logout(req, res) {
  res.clearCookie('cb_token');
  success(res, null, 'Logged out successfully');
}

// ── GET /api/auth/me ──────────────────────────────────────────
async function me(req, res, next) {
  try {
    const [[user]] = await pool.execute(
      `SELECT user_id, email, role, full_name, patient_id, doctor_id, account_status
       FROM users WHERE user_id = ?`,
      [req.user.user_id]
    );
    if (!user) return res.status(401).json({ success: false, message: 'Session invalid' });
    success(res, user);
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/forgot-password ───────────────────────────
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return badRequest(res, 'Email is required');

    // Always return success to prevent email enumeration
    const [[user]] = await pool.execute('SELECT user_id FROM users WHERE email = ?', [email.toLowerCase().trim()]);

    if (user) {
      const rawToken  = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      // Invalidate old tokens
      await pool.execute('UPDATE password_reset_tokens SET used=1 WHERE user_id=? AND used=0', [user.user_id]);

      await pool.execute(
        'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
        [user.user_id, tokenHash, expiresAt]
      );

      // In production: send email with rawToken link
      // For development: return token in response (REMOVE in production)
      if (process.env.NODE_ENV === 'development') {
        return success(res, { dev_reset_token: rawToken }, 'Reset token generated (dev mode only)');
      }
    }

    success(res, null, 'If this email is registered, you will receive a password reset link.');
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/reset-password ────────────────────────────
async function resetPassword(req, res, next) {
  try {
    const { token, new_password, confirm_password } = req.body;
    if (!token || !new_password) return badRequest(res, 'Token and new password are required');
    if (new_password !== confirm_password) return badRequest(res, 'Passwords do not match');
    if (new_password.length < 8) return badRequest(res, 'Password must be at least 8 characters');

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const [[record]] = await pool.execute(
      `SELECT * FROM password_reset_tokens
       WHERE token_hash = ? AND used = 0 AND expires_at > NOW()`,
      [tokenHash]
    );

    if (!record) return badRequest(res, 'Reset token is invalid or has expired');

    const hash = await bcrypt.hash(new_password, SALT_ROUNDS);
    await pool.execute('UPDATE users SET password_hash = ? WHERE user_id = ?', [hash, record.user_id]);
    await pool.execute('UPDATE password_reset_tokens SET used = 1 WHERE token_id = ?', [record.token_id]);

    success(res, null, 'Password reset successfully. You can now log in.');
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/create-doctor-account (admin only) ────────
async function createDoctorAccount(req, res, next) {
  try {
    const { doctor_id, email, password, full_name } = req.body;
    if (!doctor_id || !email || !password) return badRequest(res, 'doctor_id, email and password are required');

    const emailLower = email.toLowerCase().trim();
    const [[existing]] = await pool.execute('SELECT user_id FROM users WHERE email = ?', [emailLower]);
    if (existing) return badRequest(res, 'An account with this email already exists');

    const [[doctor]] = await pool.execute('SELECT * FROM doctors WHERE doctor_id = ?', [doctor_id]);
    if (!doctor) return notFound(res, 'Doctor record not found');

    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const [result] = await pool.execute(
      `INSERT INTO users (email, password_hash, role, full_name, doctor_id, account_status)
       VALUES (?, ?, 'doctor', ?, ?, 'active')`,
      [emailLower, hash, full_name || doctor.full_name, doctor_id]
    );

    // Also update doctor email if not set
    if (!doctor.email) {
      await pool.execute('UPDATE doctors SET email = ? WHERE doctor_id = ?', [emailLower, doctor_id]);
    }

    created(res, { user_id: result.insertId }, 'Doctor account created');
  } catch (err) {
    next(err);
  }
}

// ── PUT /api/auth/change-password ────────────────────────────
async function changePassword(req, res, next) {
  try {
    const { current_password, new_password, confirm_password } = req.body;
    if (!current_password || !new_password) return badRequest(res, 'Current and new passwords are required');
    if (new_password !== confirm_password) return badRequest(res, 'Passwords do not match');
    if (new_password.length < 8) return badRequest(res, 'Password must be at least 8 characters');

    const [[user]] = await pool.execute('SELECT * FROM users WHERE user_id = ?', [req.user.user_id]);
    const valid = await bcrypt.compare(current_password, user.password_hash);
    if (!valid) return badRequest(res, 'Current password is incorrect');

    const hash = await bcrypt.hash(new_password, SALT_ROUNDS);
    await pool.execute('UPDATE users SET password_hash = ? WHERE user_id = ?', [hash, req.user.user_id]);

    success(res, null, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
}

module.exports = { login, registerPatient, logout, me, forgotPassword, resetPassword, createDoctorAccount, changePassword };
