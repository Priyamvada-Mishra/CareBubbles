const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getPayments(req, res, next) {
  try {
    const { search = '', payment_status, payment_mode, service_type, patient_id, start_date, end_date, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const like = `%${search}%`;

    let where = `WHERE (CONCAT(p.first_name,' ',p.last_name) LIKE ? OR py.description LIKE ?)`;
    const params = [like, like];

    if (payment_status) { where += ` AND py.payment_status = ?`; params.push(payment_status); }
    if (payment_mode)   { where += ` AND py.payment_mode = ?`;   params.push(payment_mode); }
    if (service_type)   { where += ` AND py.service_type = ?`;   params.push(service_type); }
    if (patient_id)     { where += ` AND py.patient_id = ?`;     params.push(patient_id); }
    if (start_date)     { where += ` AND py.payment_date >= ?`;  params.push(start_date); }
    if (end_date)       { where += ` AND py.payment_date <= ?`;  params.push(end_date); }

    const [rows] = await pool.execute(
      `SELECT py.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM payments py
       JOIN patients p ON p.patient_id = py.patient_id
       ${where}
       ORDER BY py.payment_date DESC, py.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM payments py
       JOIN patients p ON p.patient_id = py.patient_id ${where}`,
      params
    );

    // Revenue summary
    const [[revenue]] = await pool.execute(
      `SELECT
         SUM(CASE WHEN payment_status='Paid' THEN amount ELSE 0 END) AS total_revenue,
         SUM(CASE WHEN payment_status='Paid' AND DATE(payment_date)=CURDATE() THEN amount ELSE 0 END) AS today_revenue,
         SUM(CASE WHEN payment_status='Pending' THEN amount ELSE 0 END) AS pending_amount,
         COUNT(CASE WHEN payment_status='Pending' THEN 1 END) AS pending_count
       FROM payments`
    );

    success(res, { payments: rows, total, revenue });
  } catch (err) {
    next(err);
  }
}

async function createPayment(req, res, next) {
  try {
    const { patient_id, payment_date, amount, payment_mode, payment_status, service_type, appointment_id, admission_id, lab_record_id, description } = req.body;
    if (!patient_id || !payment_date || !amount || !payment_mode || !service_type)
      return badRequest(res, 'patient_id, payment_date, amount, payment_mode and service_type are required');

    const [result] = await pool.execute(
      `INSERT INTO payments (patient_id, payment_date, amount, payment_mode, payment_status, service_type, appointment_id, admission_id, lab_record_id, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [patient_id, payment_date, amount, payment_mode, payment_status || 'Pending',
       service_type, appointment_id || null, admission_id || null, lab_record_id || null, description || null]
    );
    created(res, { payment_id: result.insertId }, 'Payment recorded');
  } catch (err) {
    next(err);
  }
}

async function updatePayment(req, res, next) {
  try {
    const { id } = req.params;
    const { payment_status, payment_mode, amount, description } = req.body;

    const [check] = await pool.execute(`SELECT payment_id FROM payments WHERE payment_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Payment not found');

    await pool.execute(
      `UPDATE payments SET payment_status=?, payment_mode=?, amount=?, description=? WHERE payment_id=?`,
      [payment_status || 'Pending', payment_mode, amount, description || null, id]
    );
    success(res, null, 'Payment updated');
  } catch (err) {
    next(err);
  }
}

module.exports = { getPayments, createPayment, updatePayment };
