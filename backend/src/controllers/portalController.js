/**
 * Portal controllers — patient-facing and doctor-facing data APIs.
 * All queries are scoped to the authenticated user's linked record.
 */
const { pool } = require('../config/db');
const { success, notFound, badRequest } = require('../utils/response');

// ═══════════════════════════════════════════════════════════
// PATIENT PORTAL
// ═══════════════════════════════════════════════════════════

async function getPatientDashboard(req, res, next) {
  try {
    const pid = req.user.patient_id;
    if (!pid) return res.status(403).json({ success: false, message: 'No patient record linked to this account' });

    const [[patient]] = await pool.execute(
      `SELECT p.*, GROUP_CONCAT(pp.phone SEPARATOR ', ') AS phones
       FROM patients p LEFT JOIN patient_phones pp ON pp.patient_id = p.patient_id
       WHERE p.patient_id = ? GROUP BY p.patient_id`, [pid]
    );

    // Stats
    const [[apptStats]] = await pool.execute(
      `SELECT
         COUNT(*) AS total,
         SUM(appointment_status='Scheduled') AS upcoming,
         SUM(appointment_status='Completed') AS completed
       FROM appointments WHERE patient_id = ?`, [pid]
    );

    const [[prescStats]] = await pool.execute(
      `SELECT COUNT(DISTINCT pr.prescription_id) AS active
       FROM prescriptions pr WHERE pr.patient_id = ?`, [pid]
    );

    const [[payStats]] = await pool.execute(
      `SELECT
         COALESCE(SUM(CASE WHEN payment_status='Pending' THEN amount ELSE 0 END),0) AS pending_amount,
         COALESCE(SUM(CASE WHEN payment_status='Paid'    THEN amount ELSE 0 END),0) AS paid_amount
       FROM payments WHERE patient_id = ?`, [pid]
    );

    // Next appointment
    const [nextAppt] = await pool.execute(
      `SELECT a.*, d.full_name AS doctor_name, dep.department_name
       FROM appointments a
       JOIN doctors d ON d.doctor_id = a.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       WHERE a.patient_id = ? AND a.appointment_status = 'Scheduled'
         AND a.appointment_date >= CURDATE()
       ORDER BY a.appointment_date, a.appointment_time
       LIMIT 3`, [pid]
    );

    // Recent diagnoses
    const [diagnoses] = await pool.execute(
      `SELECT dg.*, d.full_name AS doctor_name
       FROM diagnoses dg JOIN doctors d ON d.doctor_id = dg.doctor_id
       WHERE dg.patient_id = ? ORDER BY dg.diagnosis_date DESC LIMIT 5`, [pid]
    );

    // Active prescriptions
    const [prescriptions] = await pool.execute(
      `SELECT pr.*, d.full_name AS doctor_name,
              GROUP_CONCAT(CONCAT(m.medicine_name,'|',pi.dosage,'|',pi.frequency,'|',pi.duration) SEPARATOR ';;') AS items
       FROM prescriptions pr
       JOIN doctors d ON d.doctor_id = pr.doctor_id
       LEFT JOIN prescription_items pi ON pi.prescription_id = pr.prescription_id
       LEFT JOIN medicines m ON m.medicine_id = pi.medicine_id
       WHERE pr.patient_id = ?
       GROUP BY pr.prescription_id
       ORDER BY pr.prescription_date DESC LIMIT 5`, [pid]
    );

    // Lab records
    const [labRecords] = await pool.execute(
      `SELECT lr.*, lt.test_name, lt.category, lt.standard_charge, d.full_name AS doctor_name
       FROM lab_records lr
       JOIN lab_tests lt ON lt.test_id = lr.test_id
       JOIN doctors d ON d.doctor_id = lr.requested_by_doctor_id
       WHERE lr.patient_id = ? ORDER BY lr.test_date DESC LIMIT 5`, [pid]
    );

    // Recent payments
    const [payments] = await pool.execute(
      `SELECT * FROM payments WHERE patient_id = ? ORDER BY payment_date DESC LIMIT 5`, [pid]
    );

    success(res, {
      patient,
      stats: { ...apptStats, active_prescriptions: prescStats.active, ...payStats },
      nextAppt,
      diagnoses,
      prescriptions,
      labRecords,
      payments,
    });
  } catch (err) { next(err); }
}

async function getMyAppointments(req, res, next) {
  try {
    const pid = req.user.patient_id;
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = `WHERE a.patient_id = ?`;
    const params = [pid];
    if (status) { where += ` AND a.appointment_status = ?`; params.push(status); }

    const [rows] = await pool.execute(
      `SELECT a.*, d.full_name AS doctor_name, dep.department_name
       FROM appointments a
       JOIN doctors d ON d.doctor_id = a.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       ${where}
       ORDER BY a.appointment_date DESC, a.appointment_time DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM appointments a ${where}`, params
    );

    success(res, { appointments: rows, total });
  } catch (err) { next(err); }
}

async function bookAppointment(req, res, next) {
  try {
    const pid = req.user.patient_id;
    if (!pid) return badRequest(res, 'No patient record linked');

    const { doctor_id, appointment_date, appointment_time, consultation_type, consultation_fee, notes } = req.body;
    if (!doctor_id || !appointment_date || !appointment_time)
      return badRequest(res, 'Doctor, date and time are required');

    const [result] = await pool.execute(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, consultation_type, consultation_fee, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [pid, doctor_id, appointment_date, appointment_time, consultation_type || 'General', consultation_fee || 0, notes || null]
    );
    success(res, { appointment_id: result.insertId }, 'Appointment booked', 201);
  } catch (err) { next(err); }
}

async function getMyMedicalHistory(req, res, next) {
  try {
    const pid = req.user.patient_id;
    const [diagnoses] = await pool.execute(
      `SELECT dg.*, d.full_name AS doctor_name, dep.department_name
       FROM diagnoses dg
       JOIN doctors d ON d.doctor_id = dg.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       WHERE dg.patient_id = ? ORDER BY dg.diagnosis_date DESC`, [pid]
    );
    const [admissions] = await pool.execute(
      `SELECT ad.*, r.room_number, r.room_type
       FROM admissions ad
       LEFT JOIN room_allocations ra ON ra.admission_id = ad.admission_id AND ra.allocation_end_date IS NULL
       LEFT JOIN rooms r ON r.room_id = ra.room_id
       WHERE ad.patient_id = ? ORDER BY ad.admission_date DESC`, [pid]
    );
    success(res, { diagnoses, admissions });
  } catch (err) { next(err); }
}

async function getMyPrescriptions(req, res, next) {
  try {
    const pid = req.user.patient_id;
    const [rows] = await pool.execute(
      `SELECT pr.*, d.full_name AS doctor_name,
              GROUP_CONCAT(CONCAT(m.medicine_name,'|',pi.dosage,'|',pi.frequency,'|',pi.duration) SEPARATOR ';;') AS items
       FROM prescriptions pr
       JOIN doctors d ON d.doctor_id = pr.doctor_id
       LEFT JOIN prescription_items pi ON pi.prescription_id = pr.prescription_id
       LEFT JOIN medicines m ON m.medicine_id = pi.medicine_id
       WHERE pr.patient_id = ?
       GROUP BY pr.prescription_id
       ORDER BY pr.prescription_date DESC`, [pid]
    );
    success(res, rows);
  } catch (err) { next(err); }
}

async function getMyLabRecords(req, res, next) {
  try {
    const pid = req.user.patient_id;
    const [rows] = await pool.execute(
      `SELECT lr.*, lt.test_name, lt.category, lt.standard_charge, d.full_name AS doctor_name
       FROM lab_records lr
       JOIN lab_tests lt ON lt.test_id = lr.test_id
       JOIN doctors d ON d.doctor_id = lr.requested_by_doctor_id
       WHERE lr.patient_id = ? ORDER BY lr.test_date DESC`, [pid]
    );
    success(res, rows);
  } catch (err) { next(err); }
}

async function getMyPayments(req, res, next) {
  try {
    const pid = req.user.patient_id;
    const [rows] = await pool.execute(
      `SELECT * FROM payments WHERE patient_id = ? ORDER BY payment_date DESC`, [pid]
    );
    success(res, rows);
  } catch (err) { next(err); }
}

async function getMyProfile(req, res, next) {
  try {
    const pid = req.user.patient_id;
    const [[patient]] = await pool.execute(
      `SELECT p.*, GROUP_CONCAT(pp.phone SEPARATOR ', ') AS phones
       FROM patients p LEFT JOIN patient_phones pp ON pp.patient_id = p.patient_id
       WHERE p.patient_id = ? GROUP BY p.patient_id`, [pid]
    );
    success(res, patient);
  } catch (err) { next(err); }
}

async function updateMyProfile(req, res, next) {
  try {
    const pid = req.user.patient_id;
    const { address, phones } = req.body;
    // Patients can only update address and phones, not clinical data

    if (address !== undefined) {
      await pool.execute('UPDATE patients SET address = ? WHERE patient_id = ?', [address, pid]);
    }

    if (phones && Array.isArray(phones)) {
      await pool.execute('DELETE FROM patient_phones WHERE patient_id = ?', [pid]);
      for (const phone of phones.filter(Boolean)) {
        await pool.execute('INSERT INTO patient_phones (patient_id, phone) VALUES (?, ?)', [pid, phone]);
      }
    }

    // Update display name on user account
    const { full_name } = req.body;
    if (full_name) {
      await pool.execute('UPDATE users SET full_name = ? WHERE user_id = ?', [full_name, req.user.user_id]);
    }

    success(res, null, 'Profile updated');
  } catch (err) { next(err); }
}

// ═══════════════════════════════════════════════════════════
// DOCTOR PORTAL
// ═══════════════════════════════════════════════════════════

async function getDoctorDashboard(req, res, next) {
  try {
    const did = req.user.doctor_id;
    if (!did) return res.status(403).json({ success: false, message: 'No doctor record linked to this account' });

    const [[doctor]] = await pool.execute(
      `SELECT d.*, dep.department_name
       FROM doctors d JOIN departments dep ON dep.department_id = d.department_id
       WHERE d.doctor_id = ?`, [did]
    );

    // Stats
    const [[apptStats]] = await pool.execute(
      `SELECT
         COUNT(*) AS total,
         SUM(appointment_date = CURDATE()) AS today_count,
         SUM(appointment_status='Scheduled') AS pending,
         SUM(appointment_status='Completed') AS completed,
         COUNT(DISTINCT patient_id) AS distinct_patients
       FROM appointments WHERE doctor_id = ?`, [did]
    );

    // Today's appointments
    const [todayAppts] = await pool.execute(
      `SELECT a.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM appointments a JOIN patients p ON p.patient_id = a.patient_id
       WHERE a.doctor_id = ? AND a.appointment_date = CURDATE()
       ORDER BY a.appointment_time`, [did]
    );

    // Recent patients
    const [recentPatients] = await pool.execute(
      `SELECT DISTINCT p.patient_id, CONCAT(p.first_name,' ',p.last_name) AS patient_name,
              p.gender, MAX(a.appointment_date) AS last_visit
       FROM appointments a JOIN patients p ON p.patient_id = a.patient_id
       WHERE a.doctor_id = ? AND a.appointment_status = 'Completed'
       GROUP BY p.patient_id ORDER BY last_visit DESC LIMIT 8`, [did]
    );

    // Recent diagnoses
    const [diagnoses] = await pool.execute(
      `SELECT dg.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM diagnoses dg JOIN patients p ON p.patient_id = dg.patient_id
       WHERE dg.doctor_id = ? ORDER BY dg.diagnosis_date DESC LIMIT 5`, [did]
    );

    // Recent prescriptions
    const [prescriptions] = await pool.execute(
      `SELECT pr.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name, COUNT(pi.item_id) AS item_count
       FROM prescriptions pr
       JOIN patients p ON p.patient_id = pr.patient_id
       LEFT JOIN prescription_items pi ON pi.prescription_id = pr.prescription_id
       WHERE pr.doctor_id = ?
       GROUP BY pr.prescription_id
       ORDER BY pr.prescription_date DESC LIMIT 5`, [did]
    );

    // Pending lab records
    const [pendingLabs] = await pool.execute(
      `SELECT lr.*, lt.test_name, CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM lab_records lr
       JOIN lab_tests lt ON lt.test_id = lr.test_id
       JOIN patients p ON p.patient_id = lr.patient_id
       WHERE lr.requested_by_doctor_id = ? AND lr.result_status IN ('Requested','In Progress')
       ORDER BY lr.test_date DESC LIMIT 5`, [did]
    );

    success(res, { doctor, stats: apptStats, todayAppts, recentPatients, diagnoses, prescriptions, pendingLabs });
  } catch (err) { next(err); }
}

async function getMyDoctorAppointments(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const { status, date, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let where = `WHERE a.doctor_id = ?`;
    const params = [did];
    if (status) { where += ` AND a.appointment_status = ?`; params.push(status); }
    if (date)   { where += ` AND a.appointment_date = ?`;   params.push(date); }

    const [rows] = await pool.execute(
      `SELECT a.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name, p.gender
       FROM appointments a JOIN patients p ON p.patient_id = a.patient_id
       ${where}
       ORDER BY a.appointment_date DESC, a.appointment_time DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM appointments a ${where}`, params
    );

    success(res, { appointments: rows, total });
  } catch (err) { next(err); }
}

async function getMyPatients(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const [rows] = await pool.execute(
      `SELECT DISTINCT p.*, MAX(a.appointment_date) AS last_visit,
              GROUP_CONCAT(pp.phone SEPARATOR ', ') AS phones
       FROM appointments a
       JOIN patients p ON p.patient_id = a.patient_id
       LEFT JOIN patient_phones pp ON pp.patient_id = p.patient_id
       WHERE a.doctor_id = ?
       GROUP BY p.patient_id
       ORDER BY last_visit DESC`, [did]
    );
    success(res, rows);
  } catch (err) { next(err); }
}

async function getDoctorPatientRecord(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const { patient_id } = req.params;

    // Verify this doctor has seen this patient
    const [[allowed]] = await pool.execute(
      `SELECT 1 FROM appointments WHERE doctor_id = ? AND patient_id = ? LIMIT 1`, [did, patient_id]
    );
    if (!allowed) return res.status(403).json({ success: false, message: 'You do not have access to this patient record' });

    const [[patient]] = await pool.execute(
      `SELECT p.*, GROUP_CONCAT(pp.phone SEPARATOR ', ') AS phones
       FROM patients p LEFT JOIN patient_phones pp ON pp.patient_id = p.patient_id
       WHERE p.patient_id = ? GROUP BY p.patient_id`, [patient_id]
    );

    const [diagnoses] = await pool.execute(
      `SELECT dg.*, d.full_name AS doctor_name FROM diagnoses dg
       JOIN doctors d ON d.doctor_id = dg.doctor_id
       WHERE dg.patient_id = ? ORDER BY dg.diagnosis_date DESC`, [patient_id]
    );

    const [prescriptions] = await pool.execute(
      `SELECT pr.*, d.full_name AS doctor_name, COUNT(pi.item_id) AS item_count
       FROM prescriptions pr
       JOIN doctors d ON d.doctor_id = pr.doctor_id
       LEFT JOIN prescription_items pi ON pi.prescription_id = pr.prescription_id
       WHERE pr.patient_id = ? GROUP BY pr.prescription_id
       ORDER BY pr.prescription_date DESC`, [patient_id]
    );

    const [labRecords] = await pool.execute(
      `SELECT lr.*, lt.test_name, lt.category, d.full_name AS doctor_name
       FROM lab_records lr JOIN lab_tests lt ON lt.test_id = lr.test_id
       JOIN doctors d ON d.doctor_id = lr.requested_by_doctor_id
       WHERE lr.patient_id = ? ORDER BY lr.test_date DESC`, [patient_id]
    );

    success(res, { patient, diagnoses, prescriptions, labRecords });
  } catch (err) { next(err); }
}

async function getDoctorProfile(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const [[doctor]] = await pool.execute(
      `SELECT d.*, dep.department_name FROM doctors d
       JOIN departments dep ON dep.department_id = d.department_id
       WHERE d.doctor_id = ?`, [did]
    );
    success(res, doctor);
  } catch (err) { next(err); }
}

module.exports = {
  // Patient portal
  getPatientDashboard, getMyAppointments, bookAppointment,
  getMyMedicalHistory, getMyPrescriptions, getMyLabRecords,
  getMyPayments, getMyProfile, updateMyProfile,
  // Doctor portal
  getDoctorDashboard, getMyDoctorAppointments, getMyPatients,
  getDoctorPatientRecord, getDoctorProfile,
  // Doctor write actions
  doctorCreateDiagnosis, doctorCreatePrescription, doctorOrderLabTest,
  getMyDoctorDiagnoses, getMyDoctorPrescriptions, getMyDoctorLabs,
};

// ── Doctor write actions (doctor_id inferred from token) ────

async function doctorCreateDiagnosis(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const { patient_id, diagnosis_date, diagnosis_description, severity } = req.body;
    if (!patient_id || !diagnosis_date || !diagnosis_description)
      return badRequest(res, 'patient_id, diagnosis_date and diagnosis_description are required');

    // Verify doctor has seen this patient
    const [[allowed]] = await pool.execute(
      `SELECT 1 FROM appointments WHERE doctor_id = ? AND patient_id = ? LIMIT 1`, [did, patient_id]
    );
    if (!allowed) return res.status(403).json({ success: false, message: 'You can only diagnose patients you have consulted' });

    const [result] = await pool.execute(
      `INSERT INTO diagnoses (patient_id, doctor_id, diagnosis_date, diagnosis_description, severity)
       VALUES (?, ?, ?, ?, ?)`,
      [patient_id, did, diagnosis_date, diagnosis_description, severity || 'Mild']
    );
    success(res, { diagnosis_id: result.insertId }, 'Diagnosis recorded', 201);
  } catch (err) { next(err); }
}

async function doctorCreatePrescription(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const { patient_id, prescription_date, notes, items = [] } = req.body;
    if (!patient_id || !prescription_date)
      return badRequest(res, 'patient_id and prescription_date are required');

    const [[allowed]] = await pool.execute(
      `SELECT 1 FROM appointments WHERE doctor_id = ? AND patient_id = ? LIMIT 1`, [did, patient_id]
    );
    if (!allowed) return res.status(403).json({ success: false, message: 'You can only prescribe to patients you have consulted' });

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [result] = await conn.execute(
        `INSERT INTO prescriptions (patient_id, doctor_id, prescription_date, notes) VALUES (?, ?, ?, ?)`,
        [patient_id, did, prescription_date, notes || null]
      );
      for (const item of items) {
        if (!item.medicine_id) continue;
        await conn.execute(
          `INSERT INTO prescription_items (prescription_id, medicine_id, dosage, frequency, duration) VALUES (?, ?, ?, ?, ?)`,
          [result.insertId, item.medicine_id, item.dosage || null, item.frequency || null, item.duration || null]
        );
      }
      await conn.commit();
      success(res, { prescription_id: result.insertId }, 'Prescription created', 201);
    } catch (err) {
      await conn.rollback(); throw err;
    } finally { conn.release(); }
  } catch (err) { next(err); }
}

async function doctorOrderLabTest(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const { patient_id, test_id, test_date } = req.body;
    if (!patient_id || !test_id || !test_date)
      return badRequest(res, 'patient_id, test_id and test_date are required');

    const [result] = await pool.execute(
      `INSERT INTO lab_records (patient_id, test_id, requested_by_doctor_id, test_date) VALUES (?, ?, ?, ?)`,
      [patient_id, test_id, did, test_date]
    );
    success(res, { lab_record_id: result.insertId }, 'Lab test ordered', 201);
  } catch (err) { next(err); }
}

async function getMyDoctorDiagnoses(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const [rows] = await pool.execute(
      `SELECT dg.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name, dep.department_name
       FROM diagnoses dg
       JOIN patients p ON p.patient_id = dg.patient_id
       JOIN doctors d ON d.doctor_id = dg.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       WHERE dg.doctor_id = ?
       ORDER BY dg.diagnosis_date DESC
       LIMIT ? OFFSET ?`,
      [did, parseInt(limit), offset]
    );
    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM diagnoses WHERE doctor_id = ?`, [did]
    );
    success(res, { diagnoses: rows, total });
  } catch (err) { next(err); }
}

async function getMyDoctorPrescriptions(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const [rows] = await pool.execute(
      `SELECT pr.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name, COUNT(pi.item_id) AS item_count
       FROM prescriptions pr
       JOIN patients p ON p.patient_id = pr.patient_id
       LEFT JOIN prescription_items pi ON pi.prescription_id = pr.prescription_id
       WHERE pr.doctor_id = ?
       GROUP BY pr.prescription_id
       ORDER BY pr.prescription_date DESC`,
      [did]
    );
    success(res, rows);
  } catch (err) { next(err); }
}

async function getMyDoctorLabs(req, res, next) {
  try {
    const did = req.user.doctor_id;
    const [rows] = await pool.execute(
      `SELECT lr.*, lt.test_name, lt.category, lt.standard_charge,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM lab_records lr
       JOIN lab_tests lt ON lt.test_id = lr.test_id
       JOIN patients p ON p.patient_id = lr.patient_id
       WHERE lr.requested_by_doctor_id = ?
       ORDER BY lr.test_date DESC`,
      [did]
    );
    success(res, rows);
  } catch (err) { next(err); }
}
