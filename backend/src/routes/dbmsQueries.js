const router = require('express').Router();
const c = require('../controllers/dbmsQueryController');

router.get('/doctor-patient-count',          c.doctorPatientCount);
router.get('/highest-avg-consultation-fee',  c.highestAvgConsultationFee);
router.get('/three-departments',             c.threeDepartments);

module.exports = router;
