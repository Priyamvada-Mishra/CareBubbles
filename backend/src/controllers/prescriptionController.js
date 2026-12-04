const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getPrescriptions(req, res, next) {
  try {
    const { patient_id, doctor_id, search = '', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const like = `%${search}%`;

    let where = `WHERE (CONCAT(p.first_name,' ',p.last_name) LIKE ? OR d.full_name LIKE ?)`;
    const params = [like, like];
    if (patient_id) { where += ` AND pr.patient_id = ?`; params.push(patient_id); }
    if (doctor_id) { where += ` AND pr.doctor_id = ?`; params.push(doctor_id); }

    const [rows] = await pool.execute(
      `SELECT pr.*,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name,
              d.full_name AS doctor_name,
              COUNT(pi.item_id) AS item_count
       FROM prescriptions pr
       JOIN patients p ON p.patient_id = pr.patient_id
       JOIN doctors d ON d.doctor_id = pr.doctor_id
       LEFT JOIN prescription_items pi ON pi.prescription_id = pr.prescription_id
       ${where}
       GROUP BY pr.prescription_id
       ORDER BY pr.prescription_date DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM prescriptions pr
       JOIN patients p ON p.patient_id = pr.patient_id
       JOIN doctors d ON d.doctor_id = pr.doctor_id ${where}`,
      params
    );

    success(res, { prescriptions: rows, total });
  } catch (err) {
    next(err);
  }
}

async function getPrescriptionById(req, res, next) {
  try {
    const { id } = req.params;
    const [[presc]] = await pool.execute(
      `SELECT pr.*,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name,
              d.full_name AS doctor_name
       FROM prescriptions pr
       JOIN patients p ON p.patient_id = pr.patient_id
       JOIN doctors d ON d.doctor_id = pr.doctor_id
       WHERE pr.prescription_id = ?`,
      [id]
    );
    if (!presc) return notFound(res, 'Prescription not found');

    const [items] = await pool.execute(
      `SELECT pi.*, m.medicine_name, m.manufacturer, m.unit_price
       FROM prescription_items pi
       JOIN medicines m ON m.medicine_id = pi.medicine_id
       WHERE pi.prescription_id = ?`,
      [id]
    );

    success(res, { prescription: presc, items });
  } catch (err) {
    next(err);
  }
}

async function createPrescription(req, res, next) {
  try {
    const { patient_id, doctor_id, prescription_date, notes, items = [] } = req.body;
    if (!patient_id || !doctor_id || !prescription_date)
      return badRequest(res, 'patient_id, doctor_id and prescription_date are required');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [result] = await conn.execute(
        `INSERT INTO prescriptions (patient_id, doctor_id, prescription_date, notes) VALUES (?, ?, ?, ?)`,
        [patient_id, doctor_id, prescription_date, notes || null]
      );
      const prescriptionId = result.insertId;

      for (const item of items) {
        if (!item.medicine_id) continue;
        await conn.execute(
          `INSERT INTO prescription_items (prescription_id, medicine_id, dosage, frequency, duration)
           VALUES (?, ?, ?, ?, ?)`,
          [prescriptionId, item.medicine_id, item.dosage || null, item.frequency || null, item.duration || null]
        );
      }

      await conn.commit();
      created(res, { prescription_id: prescriptionId }, 'Prescription created');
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

module.exports = { getPrescriptions, getPrescriptionById, createPrescription };
