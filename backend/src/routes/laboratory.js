const router = require('express').Router();
const c = require('../controllers/laboratoryController');

router.get('/tests',       c.getLabTests);
router.post('/tests',      c.createLabTest);
router.put('/tests/:id',   c.updateLabTest);

router.get('/records',     c.getLabRecords);
router.post('/records',    c.createLabRecord);
router.put('/records/:id', c.updateLabRecord);

module.exports = router;
