const router = require('express').Router();
const c = require('../controllers/admissionController');

router.get('/',                c.getAdmissions);
router.get('/:id',             c.getAdmissionById);
router.post('/',               c.createAdmission);
router.put('/:id',             c.updateAdmission);
router.patch('/:id/discharge', c.dischargePatient);

module.exports = router;
