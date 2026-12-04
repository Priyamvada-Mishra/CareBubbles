const router = require('express').Router();
const c = require('../controllers/medicineController');

router.get('/',       c.getMedicines);
router.post('/',      c.createMedicine);
router.put('/:id',    c.updateMedicine);
router.delete('/:id', c.deleteMedicine);

module.exports = router;
