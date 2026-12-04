const { pool } = require('../config/db');
const { success } = require('../utils/response');

/**
 * Query 1: Doctors who have treated more than 50 distinct patients.
 */
async function doctorPatientCount(req, res, next) {
  try {
    const sql = `
      SELECT
        d.doctor_id,
        d.full_name            AS doctor_name,
        d.specialization,
        dep.department_name,
        COUNT(DISTINCT a.patient_id) AS distinct_patients_treated
      FROM doctors d
      JOIN appointments a ON a.doctor_id = d.doctor_id
      JOIN departments dep ON dep.department_id = d.department_id
      WHERE a.appointment_status = 'Completed'
      GROUP BY d.doctor_id, d.full_name, d.specialization, dep.department_name
      HAVING COUNT(DISTINCT a.patient_id) > 50
      ORDER BY distinct_patients_treated DESC
    `;

    const [rows] = await pool.execute(sql);
    success(res, {
      query: sql.trim(),
      description: 'Doctors who have treated more than 50 distinct patients through completed consultations.',
      results: rows,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Query 2: Department with the highest average consultation fee.
 */
async function highestAvgConsultationFee(req, res, next) {
  try {
    const sql = `
      SELECT
        dep.department_id,
        dep.department_name,
        ROUND(AVG(a.consultation_fee), 2) AS avg_consultation_fee,
        COUNT(a.appointment_id) AS completed_appointments
      FROM departments dep
      JOIN doctors d ON d.department_id = dep.department_id
      JOIN appointments a ON a.doctor_id = d.doctor_id
      WHERE a.appointment_status = 'Completed'
      GROUP BY dep.department_id, dep.department_name
      HAVING AVG(a.consultation_fee) = (
        SELECT MAX(dept_avg)
        FROM (
          SELECT AVG(a2.consultation_fee) AS dept_avg
          FROM departments dep2
          JOIN doctors d2 ON d2.department_id = dep2.department_id
          JOIN appointments a2 ON a2.doctor_id = d2.doctor_id
          WHERE a2.appointment_status = 'Completed'
          GROUP BY dep2.department_id
        ) AS sub
      )
      ORDER BY avg_consultation_fee DESC
    `;

    const [rows] = await pool.execute(sql);
    success(res, {
      query: sql.trim(),
      description: 'Department(s) with the highest average consultation fee across completed appointments.',
      results: rows,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Query 3: Patients who have consulted doctors from at least 3 different departments.
 */
async function threeDepartments(req, res, next) {
  try {
    const sql = `
      SELECT
        p.patient_id,
        CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
        p.gender,
        p.email,
        COUNT(DISTINCT dep.department_id) AS departments_consulted
      FROM patients p
      JOIN appointments a ON a.patient_id = p.patient_id
      JOIN doctors d ON d.doctor_id = a.doctor_id
      JOIN departments dep ON dep.department_id = d.department_id
      WHERE a.appointment_status = 'Completed'
      GROUP BY p.patient_id, p.first_name, p.last_name, p.gender, p.email
      HAVING COUNT(DISTINCT dep.department_id) >= 3
      ORDER BY departments_consulted DESC, p.last_name ASC
    `;

    const [rows] = await pool.execute(sql);
    success(res, {
      query: sql.trim(),
      description: 'Patients who have completed consultations with doctors from at least 3 different departments.',
      results: rows,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { doctorPatientCount, highestAvgConsultationFee, threeDepartments };
