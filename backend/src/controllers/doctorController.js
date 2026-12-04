const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getDoctors(req, res, next) {
  try {
    const { search = '', department_id, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const like = `%${search}%`;

    let where = `WHERE (d.full_name LIKE ? OR d.specialization LIKE ? OR d.email LIKE ?)`;
    const params = [like, like, like];

    if (department_id) {
      where += ` AND d.department_id = ?`;
      params.push(department_id);
    }

    const [rows] = await pool.execute(
      `SELECT d.*, dep.department_name
       FROM doctors d JOIN departments dep ON dep.department_id = d.department_id
       ${where}
       ORDER BY d.full_name
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const countParams = [...params];
    if (department_id) {
      const [[{ total }]] = await pool.execute(
        `SELECT COUNT(*) AS total FROM doctors d ${where}`,
        countParams
      );
      return success(res, { doctors: rows, total });
    }

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM doctors d ${where}`,
      countParams
    );
    success(res, { doctors: rows, total });
  } catch (err) {
    next(err);
  }
}

async function getDoctorById(req, res, next) {
  try {
    const { id } = req.params;
    const [[doctor]] = await pool.execute(
      `SELECT d.*, dep.department_name
       FROM doctors d JOIN departments dep ON dep.department_id = d.department_id
       WHERE d.doctor_id = ?`,
      [id]
    );
    if (!doctor) return notFound(res, 'Doctor not found');

    const [appointments] = await pool.execute(
      `SELECT a.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM appointments a JOIN patients p ON p.patient_id = a.patient_id
       WHERE a.doctor_id = ? ORDER BY a.appointment_date DESC LIMIT 20`,
      [id]
    );

    success(res, { doctor, appointments });
  } catch (err) {
    next(err);
  }
}

async function createDoctor(req, res, next) {
  try {
    const { full_name, specialization, qualification, email, phone_number, joining_date, department_id } = req.body;
    if (!full_name || !department_id)
      return badRequest(res, 'full_name and department_id are required');

    const [result] = await pool.execute(
      `INSERT INTO doctors (full_name, specialization, qualification, email, phone_number, joining_date, department_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [full_name, specialization || null, qualification || null, email || null, phone_number || null, joining_date || null, department_id]
    );
    created(res, { doctor_id: result.insertId }, 'Doctor registered successfully');
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY' || /Duplicate entry/.test(err.message)) {
      return badRequest(res, 'A doctor with this email already exists');
    }
    next(err);
  }
}

async function updateDoctor(req, res, next) {
  try {
    const { id } = req.params;
    const { full_name, specialization, qualification, email, phone_number, joining_date, department_id } = req.body;

    const [check] = await pool.execute(`SELECT doctor_id FROM doctors WHERE doctor_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Doctor not found');

    await pool.execute(
      `UPDATE doctors SET full_name=?, specialization=?, qualification=?, email=?, phone_number=?, joining_date=?, department_id=? WHERE doctor_id=?`,
      [full_name, specialization || null, qualification || null, email || null, phone_number || null, joining_date || null, department_id, id]
    );
    success(res, null, 'Doctor updated successfully');
  } catch (err) {
    next(err);
  }
}

async function deleteDoctor(req, res, next) {
  try {
    const { id } = req.params;

    const [[check]] = await pool.execute(`SELECT doctor_id FROM doctors WHERE doctor_id = ?`, [id]);
    if (!check) return notFound(res, 'Doctor not found');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Remove FK-linked records in dependency order
      // prescription_items → prescriptions
      await conn.execute(
        `DELETE pi FROM prescription_items pi
         JOIN prescriptions pr ON pr.prescription_id = pi.prescription_id
         WHERE pr.doctor_id = ?`, [id]
      );
      await conn.execute(`DELETE FROM prescriptions WHERE doctor_id = ?`, [id]);

      // payments that reference appointments of this doctor
      await conn.execute(
        `UPDATE payments SET appointment_id = NULL
         WHERE appointment_id IN (SELECT appointment_id FROM appointments WHERE doctor_id = ?)`, [id]
      );
      await conn.execute(`DELETE FROM appointments WHERE doctor_id = ?`, [id]);

      await conn.execute(`DELETE FROM diagnoses WHERE doctor_id = ?`, [id]);
      await conn.execute(`DELETE FROM lab_records WHERE requested_by_doctor_id = ?`, [id]);

      await conn.execute(`DELETE FROM doctors WHERE doctor_id = ?`, [id]);

      await conn.commit();
      success(res, null, 'Doctor and all associated records deleted');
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

module.exports = { getDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor };
