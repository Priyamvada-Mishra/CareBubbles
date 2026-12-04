const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getDiagnoses(req, res, next) {
  try {
    const { patient_id, doctor_id, severity, search = '', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const like = `%${search}%`;

    let where = `WHERE (CONCAT(p.first_name,' ',p.last_name) LIKE ? OR dg.diagnosis_description LIKE ?)`;
    const params = [like, like];

    if (patient_id) { where += ` AND dg.patient_id = ?`; params.push(patient_id); }
    if (doctor_id) { where += ` AND dg.doctor_id = ?`; params.push(doctor_id); }
    if (severity) { where += ` AND dg.severity = ?`; params.push(severity); }

    const [rows] = await pool.execute(
      `SELECT dg.*,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name,
              d.full_name AS doctor_name, dep.department_name
       FROM diagnoses dg
       JOIN patients p ON p.patient_id = dg.patient_id
       JOIN doctors d ON d.doctor_id = dg.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       ${where}
       ORDER BY dg.diagnosis_date DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM diagnoses dg
       JOIN patients p ON p.patient_id = dg.patient_id
       JOIN doctors d ON d.doctor_id = dg.doctor_id ${where}`,
      params
    );

    success(res, { diagnoses: rows, total });
  } catch (err) {
    next(err);
  }
}

async function createDiagnosis(req, res, next) {
  try {
    const { patient_id, doctor_id, diagnosis_date, diagnosis_description, severity } = req.body;
    if (!patient_id || !doctor_id || !diagnosis_date || !diagnosis_description)
      return badRequest(res, 'patient_id, doctor_id, diagnosis_date and diagnosis_description are required');

    const [result] = await pool.execute(
      `INSERT INTO diagnoses (patient_id, doctor_id, diagnosis_date, diagnosis_description, severity)
       VALUES (?, ?, ?, ?, ?)`,
      [patient_id, doctor_id, diagnosis_date, diagnosis_description, severity || 'Mild']
    );
    created(res, { diagnosis_id: result.insertId }, 'Diagnosis recorded');
  } catch (err) {
    next(err);
  }
}

async function updateDiagnosis(req, res, next) {
  try {
    const { id } = req.params;
    const { diagnosis_date, diagnosis_description, severity } = req.body;

    const [check] = await pool.execute(`SELECT diagnosis_id FROM diagnoses WHERE diagnosis_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Diagnosis not found');

    await pool.execute(
      `UPDATE diagnoses SET diagnosis_date=?, diagnosis_description=?, severity=? WHERE diagnosis_id=?`,
      [diagnosis_date, diagnosis_description, severity || 'Mild', id]
    );
    success(res, null, 'Diagnosis updated');
  } catch (err) {
    next(err);
  }
}

module.exports = { getDiagnoses, createDiagnosis, updateDiagnosis };
