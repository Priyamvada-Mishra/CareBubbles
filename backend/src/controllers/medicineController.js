const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getMedicines(req, res, next) {
  try {
    const { search = '', category } = req.query;
    const like = `%${search}%`;
    let where = `WHERE (medicine_name LIKE ? OR manufacturer LIKE ?)`;
    const params = [like, like];
    if (category) { where += ` AND category = ?`; params.push(category); }

    const [rows] = await pool.execute(
      `SELECT * FROM medicines ${where} ORDER BY medicine_name`, params
    );
    success(res, rows);
  } catch (err) {
    next(err);
  }
}

async function createMedicine(req, res, next) {
  try {
    const { medicine_name, manufacturer, category, unit_price } = req.body;
    if (!medicine_name) return badRequest(res, 'medicine_name is required');

    const [result] = await pool.execute(
      `INSERT INTO medicines (medicine_name, manufacturer, category, unit_price) VALUES (?, ?, ?, ?)`,
      [medicine_name, manufacturer || null, category || null, unit_price || 0]
    );
    created(res, { medicine_id: result.insertId }, 'Medicine added');
  } catch (err) {
    next(err);
  }
}

async function updateMedicine(req, res, next) {
  try {
    const { id } = req.params;
    const { medicine_name, manufacturer, category, unit_price } = req.body;

    const [check] = await pool.execute(`SELECT medicine_id FROM medicines WHERE medicine_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Medicine not found');

    await pool.execute(
      `UPDATE medicines SET medicine_name=?, manufacturer=?, category=?, unit_price=? WHERE medicine_id=?`,
      [medicine_name, manufacturer || null, category || null, unit_price || 0, id]
    );
    success(res, null, 'Medicine updated');
  } catch (err) {
    next(err);
  }
}

async function deleteMedicine(req, res, next) {
  try {
    const { id } = req.params;

    const [[check]] = await pool.execute(`SELECT medicine_id FROM medicines WHERE medicine_id = ?`, [id]);
    if (!check) return notFound(res, 'Medicine not found');

    // Remove from prescription items first, then delete
    await pool.execute(`DELETE FROM prescription_items WHERE medicine_id = ?`, [id]);
    await pool.execute(`DELETE FROM medicines WHERE medicine_id = ?`, [id]);

    success(res, null, 'Medicine deleted');
  } catch (err) {
    next(err);
  }
}

module.exports = { getMedicines, createMedicine, updateMedicine, deleteMedicine };
