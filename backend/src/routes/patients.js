const router = require('express').Router();
const c = require('../controllers/patientController');

router.get('/',       c.getPatients);
router.get('/:id',    c.getPatientById);
router.post('/',      c.createPatient);
router.put('/:id',    c.updatePatient);
router.delete('/:id', c.deletePatient);

module.exports = router;
