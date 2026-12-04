const { pool } = require('../config/db');
const { success, created, notFound, badRequest } = require('../utils/response');

async function getRooms(req, res, next) {
  try {
    const { room_type, department_id, availability_status } = req.query;
    let where = `WHERE 1=1`;
    const params = [];

    if (room_type) { where += ` AND r.room_type = ?`; params.push(room_type); }
    if (department_id) { where += ` AND r.department_id = ?`; params.push(department_id); }
    if (availability_status) { where += ` AND r.availability_status = ?`; params.push(availability_status); }

    const [rows] = await pool.execute(
      `SELECT r.*, dep.department_name,
              ra.admission_id,
              CONCAT(p.first_name,' ',p.last_name) AS current_patient
       FROM rooms r
       LEFT JOIN departments dep ON dep.department_id = r.department_id
       LEFT JOIN room_allocations ra ON ra.room_id = r.room_id AND ra.allocation_end_date IS NULL
       LEFT JOIN admissions ad ON ad.admission_id = ra.admission_id
       LEFT JOIN patients p ON p.patient_id = ad.patient_id
       ${where}
       ORDER BY r.room_number`,
      params
    );

    // Summary stats
    const [[stats]] = await pool.execute(
      `SELECT
         COUNT(*) AS total,
         SUM(availability_status = 'Available') AS available,
         SUM(availability_status = 'Occupied') AS occupied,
         SUM(availability_status = 'Under Maintenance') AS maintenance
       FROM rooms`
    );

    success(res, { rooms: rows, stats });
  } catch (err) {
    next(err);
  }
}

async function getRoomById(req, res, next) {
  try {
    const { id } = req.params;
    const [[room]] = await pool.execute(
      `SELECT r.*, dep.department_name FROM rooms r
       LEFT JOIN departments dep ON dep.department_id = r.department_id
       WHERE r.room_id = ?`,
      [id]
    );
    if (!room) return notFound(res, 'Room not found');

    const [history] = await pool.execute(
      `SELECT ra.*, ad.admission_date,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM room_allocations ra
       JOIN admissions ad ON ad.admission_id = ra.admission_id
       JOIN patients p ON p.patient_id = ad.patient_id
       WHERE ra.room_id = ?
       ORDER BY ra.allocation_start_date DESC`,
      [id]
    );
    success(res, { room, history });
  } catch (err) {
    next(err);
  }
}

async function createRoom(req, res, next) {
  try {
    const { room_number, department_id, room_type, daily_charge } = req.body;
    if (!room_number) return badRequest(res, 'room_number is required');

    const [result] = await pool.execute(
      `INSERT INTO rooms (room_number, department_id, room_type, daily_charge) VALUES (?, ?, ?, ?)`,
      [room_number, department_id || null, room_type || 'General', daily_charge || 0]
    );
    created(res, { room_id: result.insertId }, 'Room created');
  } catch (err) {
    next(err);
  }
}

async function updateRoom(req, res, next) {
  try {
    const { id } = req.params;
    const { room_number, department_id, room_type, daily_charge, availability_status } = req.body;

    const [check] = await pool.execute(`SELECT room_id FROM rooms WHERE room_id = ?`, [id]);
    if (!check.length) return notFound(res, 'Room not found');

    await pool.execute(
      `UPDATE rooms SET room_number=?, department_id=?, room_type=?, daily_charge=?, availability_status=? WHERE room_id=?`,
      [room_number, department_id || null, room_type || 'General', daily_charge || 0, availability_status || 'Available', id]
    );
    success(res, null, 'Room updated');
  } catch (err) {
    next(err);
  }
}

// POST /api/room-allocations
async function allocateRoom(req, res, next) {
  try {
    const { admission_id, room_id, allocation_start_date } = req.body;
    if (!admission_id || !room_id || !allocation_start_date)
      return badRequest(res, 'admission_id, room_id and allocation_start_date are required');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [[room]] = await conn.execute(`SELECT * FROM rooms WHERE room_id = ? FOR UPDATE`, [room_id]);
      if (!room) { await conn.rollback(); return notFound(res, 'Room not found'); }
      if (room.availability_status !== 'Available')
        { await conn.rollback(); return badRequest(res, `Room is currently ${room.availability_status}`); }

      const [[adm]] = await conn.execute(`SELECT * FROM admissions WHERE admission_id = ?`, [admission_id]);
      if (!adm) { await conn.rollback(); return notFound(res, 'Admission not found'); }

      // Check no active allocation already exists for this admission
      const [existing] = await conn.execute(
        `SELECT allocation_id FROM room_allocations WHERE admission_id = ? AND allocation_end_date IS NULL`, [admission_id]
      );
      if (existing.length)
        { await conn.rollback(); return badRequest(res, 'This admission already has an active room allocation. Use transfer instead.'); }

      const [result] = await conn.execute(
        `INSERT INTO room_allocations (admission_id, room_id, allocation_start_date) VALUES (?, ?, ?)`,
        [admission_id, room_id, allocation_start_date]
      );

      await conn.execute(`UPDATE rooms SET availability_status='Occupied' WHERE room_id=?`, [room_id]);
      await conn.commit();

      created(res, { allocation_id: result.insertId }, 'Room allocated');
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

// POST /api/room-allocations/transfer
async function transferRoom(req, res, next) {
  try {
    const { admission_id, new_room_id, transfer_date, transfer_reason } = req.body;
    if (!admission_id || !new_room_id || !transfer_date)
      return badRequest(res, 'admission_id, new_room_id and transfer_date are required');

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [[newRoom]] = await conn.execute(`SELECT * FROM rooms WHERE room_id = ? FOR UPDATE`, [new_room_id]);
      if (!newRoom) { await conn.rollback(); return notFound(res, 'New room not found'); }
      if (newRoom.availability_status !== 'Available')
        { await conn.rollback(); return badRequest(res, `New room is currently ${newRoom.availability_status}`); }

      const [[currentAlloc]] = await conn.execute(
        `SELECT * FROM room_allocations WHERE admission_id = ? AND allocation_end_date IS NULL`, [admission_id]
      );
      if (!currentAlloc) { await conn.rollback(); return badRequest(res, 'No active room allocation found for this admission'); }

      // End current allocation
      await conn.execute(
        `UPDATE room_allocations SET allocation_end_date=?, transfer_reason=? WHERE allocation_id=?`,
        [transfer_date, transfer_reason || null, currentAlloc.allocation_id]
      );
      await conn.execute(`UPDATE rooms SET availability_status='Available' WHERE room_id=?`, [currentAlloc.room_id]);

      // Create new allocation
      const [result] = await conn.execute(
        `INSERT INTO room_allocations (admission_id, room_id, allocation_start_date) VALUES (?, ?, ?)`,
        [admission_id, new_room_id, transfer_date]
      );
      await conn.execute(`UPDATE rooms SET availability_status='Occupied' WHERE room_id=?`, [new_room_id]);

      await conn.commit();
      success(res, { allocation_id: result.insertId }, 'Room transfer completed');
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

async function getAllocationHistory(req, res, next) {
  try {
    const { admission_id } = req.query;
    let where = `WHERE 1=1`;
    const params = [];
    if (admission_id) { where += ` AND ra.admission_id = ?`; params.push(admission_id); }

    const [rows] = await pool.execute(
      `SELECT ra.*, r.room_number, r.room_type, r.daily_charge,
              dep.department_name,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM room_allocations ra
       JOIN rooms r ON r.room_id = ra.room_id
       LEFT JOIN departments dep ON dep.department_id = r.department_id
       JOIN admissions ad ON ad.admission_id = ra.admission_id
       JOIN patients p ON p.patient_id = ad.patient_id
       ${where}
       ORDER BY ra.allocation_start_date DESC`,
      params
    );
    success(res, rows);
  } catch (err) {
    next(err);
  }
}

module.exports = { getRooms, getRoomById, createRoom, updateRoom, allocateRoom, transferRoom, getAllocationHistory };
