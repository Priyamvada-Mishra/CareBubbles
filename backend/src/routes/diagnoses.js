const router = require('express').Router();
const c = require('../controllers/diagnosisController');

router.get('/',    c.getDiagnoses);
router.post('/',   c.createDiagnosis);
router.put('/:id', c.updateDiagnosis);

module.exports = router;
