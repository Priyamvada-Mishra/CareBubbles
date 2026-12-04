const router = require('express').Router();
const c = require('../controllers/paymentController');

router.get('/',    c.getPayments);
router.post('/',   c.createPayment);
router.put('/:id', c.updatePayment);

module.exports = router;
