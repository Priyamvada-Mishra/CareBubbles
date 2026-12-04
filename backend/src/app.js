const express      = require('express');
const cors         = require('cors');
const morgan       = require('morgan');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const { errorHandler, notFound } = require('./middleware/errorHandler');
const { authenticate, authorize } = require('./middleware/auth');

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,   // required for cookies
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// ── Public auth routes ────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));

// ── Scoped portal routes (patient + doctor) ───────────────────
app.use('/api/portal', require('./routes/portal'));

// ── Admin/Management routes — require admin role ──────────────
const adminAuth = [authenticate, authorize('admin')];

app.use('/api/patients',      ...adminAuth, require('./routes/patients'));
app.use('/api/doctors',       ...adminAuth, require('./routes/doctors'));
app.use('/api/departments',   authenticate, require('./routes/departments'));  // doctors can read
app.use('/api/appointments',  ...adminAuth, require('./routes/appointments'));
app.use('/api/admissions',    ...adminAuth, require('./routes/admissions'));
app.use('/api/rooms',         ...adminAuth, require('./routes/rooms'));
app.use('/api/diagnoses',     authenticate, authorize('admin','doctor'), require('./routes/diagnoses'));
app.use('/api/medicines',     authenticate, require('./routes/medicines'));    // readable by all auth users
app.use('/api/prescriptions', authenticate, authorize('admin','doctor'), require('./routes/prescriptions'));
app.use('/api/laboratory',    authenticate, authorize('admin','doctor'), require('./routes/laboratory'));
app.use('/api/payments',      ...adminAuth, require('./routes/payments'));
app.use('/api/dashboard',     ...adminAuth, require('./routes/dashboard'));
app.use('/api/dbms-queries',  ...adminAuth, require('./routes/dbmsQueries'));

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
