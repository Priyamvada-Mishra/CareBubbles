const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

// Lab test catalogue
async function getLabTests(req, res, next) {
  try {
    const { search = '', category } = req.query;
    const like = `%${search}%`;
    let where = `WHERE (test_name LIKE ? OR category LIKE ?)`;
    const params = [like, like];
    if (category) { where += ` AND category = ?`; params.push(category); }

    const [rows] = await pool.execute(`SELECT * FROM lab_tests ${where} ORDER BY test_name`, params);
    success(res, rows);
  } catch (err) {
    next(err);
  }
}

async function createLabTest(req, res, next) {
  try {
    const { test_name, category, standard_charge } = req.body;
    if (!test_name) return badRequest(res, 'test_name is required');

    const [result] = await pool.execute(
      `INSERT INTO lab_tests (test_name, category, standard_charge) VALUES (?, ?, ?)`,
      [test_name, category || null, standard_charge || 0]
    );
    created(res, { test_id: result.insertId }, 'Lab test added to catalogue');
  } catch (err) {
    next(err);
  }
}

async function updateLabTest(req, res, next) {
  try {
    const { id } = req.params;
    const { test_name, category, standard_charge } = req.body;

    const [check] = await pool.execute(`SELECT test_id FROM lab_tests WHERE test_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Lab test not found');

    await pool.execute(
      `UPDATE lab_tests SET test_name=?, category=?, standard_charge=? WHERE test_id=?`,
      [test_name, category || null, standard_charge || 0, id]
    );
    success(res, null, 'Lab test updated');
  } catch (err) {
    next(err);
  }
}

// Patient lab records
async function getLabRecords(req, res, next) {
  try {
    const { patient_id, doctor_id, result_status, search = '', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const like = `%${search}%`;

    let where = `WHERE (CONCAT(p.first_name,' ',p.last_name) LIKE ? OR lt.test_name LIKE ?)`;
    const params = [like, like];

    if (patient_id) { where += ` AND lr.patient_id = ?`; params.push(patient_id); }
    if (doctor_id) { where += ` AND lr.requested_by_doctor_id = ?`; params.push(doctor_id); }
    if (result_status) { where += ` AND lr.result_status = ?`; params.push(result_status); }

    const [rows] = await pool.execute(
      `SELECT lr.*,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name,
              lt.test_name, lt.category, lt.standard_charge,
              d.full_name AS doctor_name
       FROM lab_records lr
       JOIN patients p ON p.patient_id = lr.patient_id
       JOIN lab_tests lt ON lt.test_id = lr.test_id
       JOIN doctors d ON d.doctor_id = lr.requested_by_doctor_id
       ${where}
       ORDER BY lr.test_date DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM lab_records lr
       JOIN patients p ON p.patient_id = lr.patient_id
       JOIN lab_tests lt ON lt.test_id = lr.test_id ${where}`,
      params
    );

    success(res, { records: rows, total });
  } catch (err) {
    next(err);
  }
}

async function createLabRecord(req, res, next) {
  try {
    const { patient_id, test_id, requested_by_doctor_id, test_date } = req.body;
    if (!patient_id || !test_id || !requested_by_doctor_id || !test_date)
      return badRequest(res, 'patient_id, test_id, requested_by_doctor_id and test_date are required');

    const [result] = await pool.execute(
      `INSERT INTO lab_records (patient_id, test_id, requested_by_doctor_id, test_date) VALUES (?, ?, ?, ?)`,
      [patient_id, test_id, requested_by_doctor_id, test_date]
    );
    created(res, { lab_record_id: result.insertId }, 'Lab test ordered');
  } catch (err) {
    next(err);
  }
}

async function updateLabRecord(req, res, next) {
  try {
    const { id } = req.params;
    const { test_result, result_status } = req.body;

    const [check] = await pool.execute(`SELECT lab_record_id FROM lab_records WHERE lab_record_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Lab record not found');

    await pool.execute(
      `UPDATE lab_records SET test_result=?, result_status=? WHERE lab_record_id=?`,
      [test_result || null, result_status || 'Requested', id]
    );
    success(res, null, 'Lab record updated');
  } catch (err) {
    next(err);
  }
}

module.exports = { getLabTests, createLabTest, updateLabTest, getLabRecords, createLabRecord, updateLabRecord };
