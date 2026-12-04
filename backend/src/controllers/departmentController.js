const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getDepartments(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT d.*,
              COUNT(DISTINCT dr.doctor_id) AS doctor_count,
              COUNT(DISTINCT a.appointment_id) AS total_appointments,
              ROUND(AVG(CASE WHEN a.appointment_status='Completed' THEN a.consultation_fee END),2) AS avg_consultation_fee
       FROM departments d
       LEFT JOIN doctors dr ON dr.department_id = d.department_id
       LEFT JOIN appointments a ON a.doctor_id = dr.doctor_id
       GROUP BY d.department_id
       ORDER BY d.department_name`
    );
    success(res, rows);
  } catch (err) {
    next(err);
  }
}

async function getDepartmentById(req, res, next) {
  try {
    const { id } = req.params;
    const [[dept]] = await pool.execute(
      `SELECT d.*,
              COUNT(DISTINCT dr.doctor_id) AS doctor_count
       FROM departments d
       LEFT JOIN doctors dr ON dr.department_id = d.department_id
       WHERE d.department_id = ?
       GROUP BY d.department_id`,
      [id]
    );
    if (!dept) return notFound(res, 'Department not found');

    const [doctors] = await pool.execute(
      `SELECT * FROM doctors WHERE department_id = ? ORDER BY full_name`, [id]
    );

    success(res, { department: dept, doctors });
  } catch (err) {
    next(err);
  }
}

async function createDepartment(req, res, next) {
  try {
    const { department_name, location, contact_number } = req.body;
    if (!department_name) return badRequest(res, 'department_name is required');

    const [result] = await pool.execute(
      `INSERT INTO departments (department_name, location, contact_number) VALUES (?, ?, ?)`,
      [department_name, location || null, contact_number || null]
    );
    created(res, { department_id: result.insertId }, 'Department created');
  } catch (err) {
    next(err);
  }
}

async function updateDepartment(req, res, next) {
  try {
    const { id } = req.params;
    const { department_name, location, contact_number } = req.body;

    const [check] = await pool.execute(`SELECT department_id FROM departments WHERE department_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Department not found');

    await pool.execute(
      `UPDATE departments SET department_name=?, location=?, contact_number=? WHERE department_id=?`,
      [department_name, location || null, contact_number || null, id]
    );
    success(res, null, 'Department updated');
  } catch (err) {
    next(err);
  }
}

async function deleteDepartment(req, res, next) {
  try {
    const { id } = req.params;

    const [[check]] = await pool.execute(`SELECT department_id FROM departments WHERE department_id = ?`, [id]);
    if (!check) return notFound(res, 'Department not found');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Get all doctors in this department
      const [doctors] = await conn.execute(`SELECT doctor_id FROM doctors WHERE department_id = ?`, [id]);

      for (const { doctor_id } of doctors) {
        // prescription_items → prescriptions by this doctor
        await conn.execute(
          `DELETE pi FROM prescription_items pi
           JOIN prescriptions pr ON pr.prescription_id = pi.prescription_id
           WHERE pr.doctor_id = ?`, [doctor_id]
        );
        await conn.execute(`DELETE FROM prescriptions WHERE doctor_id = ?`, [doctor_id]);

        // Nullify payment FK before deleting appointments
        await conn.execute(
          `UPDATE payments SET appointment_id = NULL WHERE appointment_id IN
           (SELECT appointment_id FROM appointments WHERE doctor_id = ?)`, [doctor_id]
        );
        await conn.execute(`DELETE FROM appointments WHERE doctor_id = ?`, [doctor_id]);
        await conn.execute(`DELETE FROM diagnoses WHERE doctor_id = ?`, [doctor_id]);
        await conn.execute(`DELETE FROM lab_records WHERE requested_by_doctor_id = ?`, [doctor_id]);
      }

      await conn.execute(`DELETE FROM doctors WHERE department_id = ?`, [id]);

      // Rooms belong to this dept — just unlink them, don't delete
      await conn.execute(`UPDATE rooms SET department_id = NULL WHERE department_id = ?`, [id]);

      await conn.execute(`DELETE FROM departments WHERE department_id = ?`, [id]);

      await conn.commit();
      success(res, null, 'Department and all associated records deleted');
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

module.exports = { getDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment };
