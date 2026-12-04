const router = require('express').Router();
const c = require('../controllers/prescriptionController');

router.get('/',    c.getPrescriptions);
router.get('/:id', c.getPrescriptionById);
router.post('/',   c.createPrescription);

module.exports = router;
