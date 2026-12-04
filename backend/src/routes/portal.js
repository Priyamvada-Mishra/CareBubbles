const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const c = require('../controllers/portalController');

// ── Patient portal ───────────────────────────────────────────
router.get ('/patient/dashboard',      authenticate, authorize('patient'), c.getPatientDashboard);
router.get ('/patient/appointments',   authenticate, authorize('patient'), c.getMyAppointments);
router.post('/patient/appointments',   authenticate, authorize('patient'), c.bookAppointment);
router.get ('/patient/medical-history',authenticate, authorize('patient'), c.getMyMedicalHistory);
router.get ('/patient/prescriptions',  authenticate, authorize('patient'), c.getMyPrescriptions);
router.get ('/patient/lab-records',    authenticate, authorize('patient'), c.getMyLabRecords);
router.get ('/patient/payments',       authenticate, authorize('patient'), c.getMyPayments);
router.get ('/patient/profile',        authenticate, authorize('patient'), c.getMyProfile);
router.put ('/patient/profile',        authenticate, authorize('patient'), c.updateMyProfile);

// ── Doctor portal ────────────────────────────────────────────
router.get ('/doctor/dashboard',       authenticate, authorize('doctor'), c.getDoctorDashboard);
router.get ('/doctor/appointments',    authenticate, authorize('doctor'), c.getMyDoctorAppointments);
router.get ('/doctor/patients',        authenticate, authorize('doctor'), c.getMyPatients);
router.get ('/doctor/patients/:patient_id', authenticate, authorize('doctor'), c.getDoctorPatientRecord);
router.get ('/doctor/profile',         authenticate, authorize('doctor'), c.getDoctorProfile);

// Doctor write actions + scoped lists
router.post('/doctor/diagnoses',       authenticate, authorize('doctor'), c.doctorCreateDiagnosis);
router.get ('/doctor/diagnoses',       authenticate, authorize('doctor'), c.getMyDoctorDiagnoses);
router.post('/doctor/prescriptions',   authenticate, authorize('doctor'), c.doctorCreatePrescription);
router.get ('/doctor/prescriptions',   authenticate, authorize('doctor'), c.getMyDoctorPrescriptions);
router.post('/doctor/lab-records',     authenticate, authorize('doctor'), c.doctorOrderLabTest);
router.get ('/doctor/lab-records',     authenticate, authorize('doctor'), c.getMyDoctorLabs);

module.exports = router;
