const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getAdmissions(req, res, next) {
  try {
    const { status, search = '', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const like = `%${search}%`;

    let where = `WHERE (CONCAT(p.first_name,' ',p.last_name) LIKE ?)`;
    const params = [like];
    if (status) { where += ` AND ad.admission_status = ?`; params.push(status); }

    const [rows] = await pool.execute(
      `SELECT ad.*,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name,
              r.room_number, r.room_type,
              ra.allocation_id
       FROM admissions ad
       JOIN patients p ON p.patient_id = ad.patient_id
       LEFT JOIN room_allocations ra ON ra.admission_id = ad.admission_id AND ra.allocation_end_date IS NULL
       LEFT JOIN rooms r ON r.room_id = ra.room_id
       ${where}
       ORDER BY ad.admission_date DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM admissions ad
       JOIN patients p ON p.patient_id = ad.patient_id ${where}`,
      params
    );

    success(res, { admissions: rows, total });
  } catch (err) {
    next(err);
  }
}

async function getAdmissionById(req, res, next) {
  try {
    const { id } = req.params;
    const [[adm]] = await pool.execute(
      `SELECT ad.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM admissions ad JOIN patients p ON p.patient_id = ad.patient_id
       WHERE ad.admission_id = ?`,
      [id]
    );
    if (!adm) return notFound(res, 'Admission not found');

    const [allocations] = await pool.execute(
      `SELECT ra.*, r.room_number, r.room_type, r.daily_charge, dep.department_name
       FROM room_allocations ra
       JOIN rooms r ON r.room_id = ra.room_id
       LEFT JOIN departments dep ON dep.department_id = r.department_id
       WHERE ra.admission_id = ?
       ORDER BY ra.allocation_start_date DESC`,
      [id]
    );

    success(res, { admission: adm, allocations });
  } catch (err) {
    next(err);
  }
}

async function createAdmission(req, res, next) {
  try {
    const { patient_id, admission_date, expected_discharge_date, reason_for_admission } = req.body;
    if (!patient_id || !admission_date)
      return badRequest(res, 'patient_id and admission_date are required');

    const [result] = await pool.execute(
      `INSERT INTO admissions (patient_id, admission_date, expected_discharge_date, reason_for_admission)
       VALUES (?, ?, ?, ?)`,
      [patient_id, admission_date, expected_discharge_date || null, reason_for_admission || null]
    );
    created(res, { admission_id: result.insertId }, 'Patient admitted');
  } catch (err) {
    next(err);
  }
}

async function updateAdmission(req, res, next) {
  try {
    const { id } = req.params;
    const { expected_discharge_date, actual_discharge_date, reason_for_admission, admission_status } = req.body;

    const [check] = await pool.execute(`SELECT admission_id FROM admissions WHERE admission_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Admission not found');

    await pool.execute(
      `UPDATE admissions SET expected_discharge_date=?, actual_discharge_date=?, reason_for_admission=?, admission_status=?
       WHERE admission_id=?`,
      [expected_discharge_date || null, actual_discharge_date || null, reason_for_admission || null, admission_status || 'Active', id]
    );
    success(res, null, 'Admission updated');
  } catch (err) {
    next(err);
  }
}

async function dischargePatient(req, res, next) {
  try {
    const { id } = req.params;
    const { actual_discharge_date } = req.body;
    const dischargeDate = actual_discharge_date || new Date().toISOString().split('T')[0];

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [[adm]] = await conn.execute(`SELECT * FROM admissions WHERE admission_id = ?`, [id]);
      if (!adm) { await conn.rollback(); return notFound(res, 'Admission not found'); }
      if (adm.admission_status !== 'Active') { await conn.rollback(); return badRequest(res, 'Admission is not active'); }

      // End any open room allocations and free the room
      const [openAllocs] = await conn.execute(
        `SELECT ra.*, ra.room_id FROM room_allocations ra WHERE ra.admission_id = ? AND ra.allocation_end_date IS NULL`, [id]
      );
      for (const alloc of openAllocs) {
        await conn.execute(`UPDATE room_allocations SET allocation_end_date=? WHERE allocation_id=?`, [dischargeDate, alloc.allocation_id]);
        await conn.execute(`UPDATE rooms SET availability_status='Available' WHERE room_id=?`, [alloc.room_id]);
      }

      await conn.execute(
        `UPDATE admissions SET admission_status='Discharged', actual_discharge_date=? WHERE admission_id=?`,
        [dischargeDate, id]
      );

      await conn.commit();
      success(res, null, 'Patient discharged');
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

module.exports = { getAdmissions, getAdmissionById, createAdmission, updateAdmission, dischargePatient };
