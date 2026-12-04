const { pool } = require('../config/db');
const { success } = require('../utils/response');

async function getDashboardStats(req, res, next) {
  try {
    const [[patients]] = await pool.execute(`SELECT COUNT(*) AS total FROM patients`);
    const [[doctors]] = await pool.execute(`SELECT COUNT(*) AS total FROM doctors`);
    const [[todayAppts]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM appointments WHERE appointment_date = CURDATE()`
    );
    const [[activeAdmissions]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM admissions WHERE admission_status = 'Active'`
    );
    const [[roomStats]] = await pool.execute(
      `SELECT
         SUM(availability_status = 'Available') AS available,
         SUM(availability_status = 'Occupied') AS occupied,
         SUM(availability_status = 'Under Maintenance') AS maintenance,
         COUNT(*) AS total
       FROM rooms`
    );
    const [[pendingLabs]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM lab_records WHERE result_status IN ('Requested','In Progress')`
    );
    const [[revenue]] = await pool.execute(
      `SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE payment_status='Paid'`
    );
    const [[todayRevenue]] = await pool.execute(
      `SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE payment_status='Paid' AND DATE(payment_date)=CURDATE()`
    );

    success(res, {
      total_patients: patients.total,
      total_doctors: doctors.total,
      today_appointments: todayAppts.total,
      active_admissions: activeAdmissions.total,
      available_rooms: roomStats.available || 0,
      occupied_rooms: roomStats.occupied || 0,
      pending_lab_tests: pendingLabs.total,
      total_revenue: revenue.total,
      today_revenue: todayRevenue.total,
    });
  } catch (err) {
    next(err);
  }
}

async function getDashboardCharts(req, res, next) {
  try {
    // Appointment trend (last 7 days)
    const [apptTrend] = await pool.execute(
      `SELECT DATE_FORMAT(appointment_date,'%b %d') AS label,
              COUNT(*) AS total,
              SUM(appointment_status='Completed') AS completed,
              SUM(appointment_status='Cancelled') AS cancelled
       FROM appointments
       WHERE appointment_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY appointment_date
       ORDER BY appointment_date`
    );

    // Revenue trend (last 30 days)
    const [revenueTrend] = await pool.execute(
      `SELECT DATE_FORMAT(payment_date,'%b %d') AS label,
              COALESCE(SUM(CASE WHEN payment_status='Paid' THEN amount ELSE 0 END),0) AS revenue
       FROM payments
       WHERE payment_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY payment_date
       ORDER BY payment_date`
    );

    // Appointments by department
    const [apptByDept] = await pool.execute(
      `SELECT dep.department_name AS name, COUNT(a.appointment_id) AS value
       FROM appointments a
       JOIN doctors d ON d.doctor_id = a.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       WHERE a.appointment_status = 'Completed'
       GROUP BY dep.department_id
       ORDER BY value DESC`
    );

    // Room occupancy by type
    const [roomOccupancy] = await pool.execute(
      `SELECT room_type AS name,
              SUM(availability_status = 'Available') AS available,
              SUM(availability_status = 'Occupied') AS occupied
       FROM rooms
       GROUP BY room_type`
    );

    // Payment status distribution
    const [paymentDist] = await pool.execute(
      `SELECT payment_status AS name, COUNT(*) AS value FROM payments GROUP BY payment_status`
    );

    // Service type revenue
    const [serviceRevenue] = await pool.execute(
      `SELECT service_type AS name, COALESCE(SUM(amount),0) AS value
       FROM payments WHERE payment_status='Paid'
       GROUP BY service_type`
    );

    success(res, { apptTrend, revenueTrend, apptByDept, roomOccupancy, paymentDist, serviceRevenue });
  } catch (err) {
    next(err);
  }
}

async function getDashboardRecent(req, res, next) {
  try {
    const [recentPatients] = await pool.execute(
      `SELECT patient_id, CONCAT(first_name,' ',last_name) AS full_name, gender, created_at
       FROM patients ORDER BY created_at DESC LIMIT 5`
    );

    const [todayAppointments] = await pool.execute(
      `SELECT a.*,
              CONCAT(p.first_name,' ',p.last_name) AS patient_name,
              d.full_name AS doctor_name, dep.department_name
       FROM appointments a
       JOIN patients p ON p.patient_id = a.patient_id
       JOIN doctors d ON d.doctor_id = a.doctor_id
       JOIN departments dep ON dep.department_id = d.department_id
       WHERE a.appointment_date = CURDATE()
       ORDER BY a.appointment_time
       LIMIT 10`
    );

    const [recentAdmissions] = await pool.execute(
      `SELECT ad.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name, r.room_number
       FROM admissions ad
       JOIN patients p ON p.patient_id = ad.patient_id
       LEFT JOIN room_allocations ra ON ra.admission_id = ad.admission_id AND ra.allocation_end_date IS NULL
       LEFT JOIN rooms r ON r.room_id = ra.room_id
       WHERE ad.admission_status = 'Active'
       ORDER BY ad.admission_date DESC
       LIMIT 5`
    );

    const [recentPayments] = await pool.execute(
      `SELECT py.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM payments py JOIN patients p ON p.patient_id = py.patient_id
       ORDER BY py.payment_date DESC, py.created_at DESC LIMIT 5`
    );

    const [pendingLabs] = await pool.execute(
      `SELECT lr.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name, lt.test_name, lt.category
       FROM lab_records lr
       JOIN patients p ON p.patient_id = lr.patient_id
       JOIN lab_tests lt ON lt.test_id = lr.test_id
       WHERE lr.result_status IN ('Requested','In Progress')
       ORDER BY lr.test_date DESC LIMIT 5`
    );

    const [deptOverview] = await pool.execute(
      `SELECT dep.department_name,
              COUNT(DISTINCT dr.doctor_id) AS doctors,
              COUNT(DISTINCT CASE WHEN a.appointment_date = CURDATE() THEN a.appointment_id END) AS today_appointments,
              COUNT(DISTINCT CASE WHEN ad.admission_status = 'Active' THEN ad.admission_id END) AS active_admissions
       FROM departments dep
       LEFT JOIN doctors dr ON dr.department_id = dep.department_id
       LEFT JOIN appointments a ON a.doctor_id = dr.doctor_id
       LEFT JOIN rooms r ON r.department_id = dep.department_id
       LEFT JOIN room_allocations ra ON ra.room_id = r.room_id AND ra.allocation_end_date IS NULL
       LEFT JOIN admissions ad ON ad.admission_id = ra.admission_id AND ad.admission_status = 'Active'
       GROUP BY dep.department_id
       ORDER BY dep.department_name`
    );

    success(res, { recentPatients, todayAppointments, recentAdmissions, recentPayments, pendingLabs, deptOverview });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboardStats, getDashboardCharts, getDashboardRecent };
