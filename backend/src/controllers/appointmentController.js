const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getAppointments(req, res, next) {
  try {
    const { search = '', status, doctor_id, department_id, date, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = `WHERE (CONCAT(p.first_name,' ',p.last_name) LIKE ? OR d.full_name LIKE ?)`;
    const params = [`%${search}%`, `%${search}%`];

    if (status) { where += ` AND a.appointment_status = ?`; params.push(status); }
    if (doctor_id) { where += ` AND a.doctor_id = ?`; params.push(doctor_id); }
    if (department_id) { where += ` AND d.department_id = ?`; params.push(department_id); }
    if (date) { where += ` AND a.appointment_date = ?`; params.push(date); }

    const [rows] = await pool.execute(
      `SELECT a.*,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name,
              d.full_name AS doctor_name,
              dep.department_name,
              dep.department_id
       FROM appointments a
       JOIN patients p ON p.patient_id = a.patient_id
       JOIN doctors d ON d.doctor_id = a.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       ${where}
       ORDER BY a.appointment_date DESC, a.appointment_time DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total
       FROM appointments a
       JOIN patients p ON p.patient_id = a.patient_id
       JOIN doctors d ON d.doctor_id = a.doctor_id
       ${where}`,
      params
    );

    success(res, { appointments: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    next(err);
  }
}

async function getAppointmentById(req, res, next) {
  try {
    const { id } = req.params;
    const [[appt]] = await pool.execute(
      `SELECT a.*,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name, p.email AS patient_email,
              d.full_name AS doctor_name, dep.department_name
       FROM appointments a
       JOIN patients p ON p.patient_id = a.patient_id
       JOIN doctors d ON d.doctor_id = a.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       WHERE a.appointment_id = ?`,
      [id]
    );
    if (!appt) return notFound(res, 'Appointment not found');
    success(res, appt);
  } catch (err) {
    next(err);
  }
}

async function createAppointment(req, res, next) {
  try {
    const { patient_id, doctor_id, appointment_date, appointment_time, consultation_type, consultation_fee, notes } = req.body;
    if (!patient_id || !doctor_id || !appointment_date || !appointment_time)
      return badRequest(res, 'patient_id, doctor_id, appointment_date and appointment_time are required');

    const [result] = await pool.execute(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, consultation_type, consultation_fee, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [patient_id, doctor_id, appointment_date, appointment_time, consultation_type || 'General', consultation_fee || 0, notes || null]
    );
    created(res, { appointment_id: result.insertId }, 'Appointment scheduled');
  } catch (err) {
    next(err);
  }
}

async function updateAppointment(req, res, next) {
  try {
    const { id } = req.params;
    const { patient_id, doctor_id, appointment_date, appointment_time, consultation_type, appointment_status, consultation_fee, notes } = req.body;

    const [check] = await pool.execute(`SELECT appointment_id FROM appointments WHERE appointment_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Appointment not found');

    await pool.execute(
      `UPDATE appointments SET patient_id=?, doctor_id=?, appointment_date=?, appointment_time=?,
       consultation_type=?, appointment_status=?, consultation_fee=?, notes=? WHERE appointment_id=?`,
      [patient_id, doctor_id, appointment_date, appointment_time, consultation_type || 'General',
       appointment_status || 'Scheduled', consultation_fee || 0, notes || null, id]
    );
    success(res, null, 'Appointment updated');
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { appointment_status } = req.body;
    const valid = ['Scheduled', 'Completed', 'Cancelled', 'No-Show'];
    if (!valid.includes(appointment_status))
      return badRequest(res, `Status must be one of: ${valid.join(', ')}`);

    const [result] = await pool.execute(
      `UPDATE appointments SET appointment_status=? WHERE appointment_id=?`,
      [appointment_status, id]
    );
    if (!result.affectedRows) return notFound(res, 'Appointment not found');
    success(res, null, 'Status updated');
  } catch (err) {
    next(err);
  }
}

async function deleteAppointment(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.execute(`DELETE FROM appointments WHERE appointment_id = ?`, [id]);
    if (!result.affectedRows) return notFound(res, 'Appointment not found');
    success(res, null, 'Appointment cancelled');
  } catch (err) {
    next(err);
  }
}

module.exports = { getAppointments, getAppointmentById, createAppointment, updateAppointment, updateStatus, deleteAppointment };
