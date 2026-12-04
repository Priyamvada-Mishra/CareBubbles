const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

// GET /api/patients
async function getPatients(req, res, next) {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const like = `%${search}%`;

    const [rows] = await pool.execute(
      `SELECT p.*, 
              GROUP_CONCAT(pp.phone SEPARATOR ', ') AS phones
       FROM patients p
       LEFT JOIN patient_phones pp ON pp.patient_id = p.patient_id
       WHERE p.first_name LIKE ? OR p.last_name LIKE ? OR p.email LIKE ?
       GROUP BY p.patient_id
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [like, like, like, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM patients
       WHERE first_name LIKE ? OR last_name LIKE ? OR email LIKE ?`,
      [like, like, like]
    );

    success(res, { patients: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    next(err);
  }
}

// GET /api/patients/:id
async function getPatientById(req, res, next) {
  try {
    const { id } = req.params;

    const [[patient]] = await pool.execute(
      `SELECT p.*, GROUP_CONCAT(pp.phone SEPARATOR ', ') AS phones
       FROM patients p
       LEFT JOIN patient_phones pp ON pp.patient_id = p.patient_id
       WHERE p.patient_id = ?
       GROUP BY p.patient_id`,
      [id]
    );

    if (!patient) return notFound(res, 'Patient not found');

    // Fetch related records
    const [appointments] = await pool.execute(
      `SELECT a.*, d.full_name AS doctor_name, dep.department_name
       FROM appointments a
       JOIN doctors d ON d.doctor_id = a.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       WHERE a.patient_id = ?
       ORDER BY a.appointment_date DESC LIMIT 20`,
      [id]
    );

    const [admissions] = await pool.execute(
      `SELECT ad.*, ra.room_id, r.room_number, r.room_type
       FROM admissions ad
       LEFT JOIN room_allocations ra ON ra.admission_id = ad.admission_id AND ra.allocation_end_date IS NULL
       LEFT JOIN rooms r ON r.room_id = ra.room_id
       WHERE ad.patient_id = ?
       ORDER BY ad.admission_date DESC LIMIT 10`,
      [id]
    );

    const [diagnoses] = await pool.execute(
      `SELECT dg.*, d.full_name AS doctor_name
       FROM diagnoses dg
       JOIN doctors d ON d.doctor_id = dg.doctor_id
       WHERE dg.patient_id = ?
       ORDER BY dg.diagnosis_date DESC LIMIT 20`,
      [id]
    );

    const [prescriptions] = await pool.execute(
      `SELECT pr.*, d.full_name AS doctor_name,
              GROUP_CONCAT(CONCAT(m.medicine_name,'|',pi.dosage,'|',pi.frequency,'|',pi.duration) SEPARATOR ';;') AS items
       FROM prescriptions pr
       JOIN doctors d ON d.doctor_id = pr.doctor_id
       LEFT JOIN prescription_items pi ON pi.prescription_id = pr.prescription_id
       LEFT JOIN medicines m ON m.medicine_id = pi.medicine_id
       WHERE pr.patient_id = ?
       GROUP BY pr.prescription_id
       ORDER BY pr.prescription_date DESC LIMIT 20`,
      [id]
    );

    const [labRecords] = await pool.execute(
      `SELECT lr.*, lt.test_name, lt.category, lt.standard_charge, d.full_name AS doctor_name
       FROM lab_records lr
       JOIN lab_tests lt ON lt.test_id = lr.test_id
       JOIN doctors d ON d.doctor_id = lr.requested_by_doctor_id
       WHERE lr.patient_id = ?
       ORDER BY lr.test_date DESC LIMIT 20`,
      [id]
    );

    const [payments] = await pool.execute(
      `SELECT * FROM payments WHERE patient_id = ? ORDER BY payment_date DESC LIMIT 20`,
      [id]
    );

    success(res, { patient, appointments, admissions, diagnoses, prescriptions, labRecords, payments });
  } catch (err) {
    next(err);
  }
}

// POST /api/patients
async function createPatient(req, res, next) {
  try {
    const { first_name, last_name, date_of_birth, gender, address, email, phones = [] } = req.body;
    if (!first_name || !last_name || !date_of_birth || !gender)
      return badRequest(res, 'first_name, last_name, date_of_birth and gender are required');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `INSERT INTO patients (first_name, last_name, date_of_birth, gender, address, email)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [first_name, last_name, date_of_birth, gender, address || null, email || null]
      );
      const patientId = result.insertId;

      for (const phone of phones.filter(Boolean)) {
        await conn.execute(`INSERT INTO patient_phones (patient_id, phone) VALUES (?, ?)`, [patientId, phone]);
      }

      await conn.commit();
      created(res, { patient_id: patientId }, 'Patient registered successfully');
    } catch (err) {
      await conn.rollback();
      if (err.code === 'ER_DUP_ENTRY' || /Duplicate entry/.test(err.message)) {
        return badRequest(res, 'A patient with this email already exists');
      }
      throw err;
    } finally {
      conn.release();
    }
  } catch (err) {
    next(err);
  }
}

// PUT /api/patients/:id
async function updatePatient(req, res, next) {
  try {
    const { id } = req.params;
    const { first_name, last_name, date_of_birth, gender, address, email, phones = [] } = req.body;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [check] = await conn.execute(`SELECT patient_id FROM patients WHERE patient_id = ?`, [id]);
      if (!check.length) { await conn.rollback(); return notFound(res, 'Patient not found'); }

      await conn.execute(
        `UPDATE patients SET first_name=?, last_name=?, date_of_birth=?, gender=?, address=?, email=? WHERE patient_id=?`,
        [first_name, last_name, date_of_birth, gender, address || null, email || null, id]
      );

      if (phones.length > 0) {
        await conn.execute(`DELETE FROM patient_phones WHERE patient_id = ?`, [id]);
        for (const phone of phones.filter(Boolean)) {
          await conn.execute(`INSERT INTO patient_phones (patient_id, phone) VALUES (?, ?)`, [id, phone]);
        }
      }

      await conn.commit();
      success(res, null, 'Patient updated successfully');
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

// DELETE /api/patients/:id
async function deletePatient(req, res, next) {
  try {
    const { id } = req.params;

    const [[check]] = await pool.execute(`SELECT patient_id FROM patients WHERE patient_id = ?`, [id]);
    if (!check) return notFound(res, 'Patient not found');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 1. prescription_items → prescriptions
      await conn.execute(
        `DELETE pi FROM prescription_items pi
         JOIN prescriptions pr ON pr.prescription_id = pi.prescription_id
         WHERE pr.patient_id = ?`, [id]
      );
      await conn.execute(`DELETE FROM prescriptions WHERE patient_id = ?`, [id]);

      // 2. Nullify payment FKs then delete payments
      await conn.execute(
        `UPDATE payments SET appointment_id = NULL WHERE appointment_id IN
         (SELECT appointment_id FROM appointments WHERE patient_id = ?)`, [id]
      );
      await conn.execute(`DELETE FROM payments WHERE patient_id = ?`, [id]);

      // 3. appointments
      await conn.execute(`DELETE FROM appointments WHERE patient_id = ?`, [id]);

      // 4. room_allocations → admissions
      await conn.execute(
        `DELETE ra FROM room_allocations ra
         JOIN admissions ad ON ad.admission_id = ra.admission_id
         WHERE ad.patient_id = ?`, [id]
      );
      // Free any rooms that were occupied by this patient
      await conn.execute(
        `UPDATE rooms r
         JOIN room_allocations ra ON ra.room_id = r.room_id
         JOIN admissions ad ON ad.admission_id = ra.admission_id
         SET r.availability_status = 'Available'
         WHERE ad.patient_id = ? AND ra.allocation_end_date IS NULL`, [id]
      );
      await conn.execute(`DELETE FROM admissions WHERE patient_id = ?`, [id]);

      // 5. diagnoses, lab_records
      await conn.execute(`DELETE FROM diagnoses WHERE patient_id = ?`, [id]);
      await conn.execute(`DELETE FROM lab_records WHERE patient_id = ?`, [id]);

      // 6. phone numbers (cascade would handle this, but explicit is safer)
      await conn.execute(`DELETE FROM patient_phones WHERE patient_id = ?`, [id]);

      // 7. patient
      await conn.execute(`DELETE FROM patients WHERE patient_id = ?`, [id]);

      await conn.commit();
      success(res, null, 'Patient and all associated records deleted');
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

module.exports = { getPatients, getPatientById, createPatient, updatePatient, deletePatient };
