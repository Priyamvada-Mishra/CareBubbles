const router = require('express').Router();
const c = require('../controllers/appointmentController');

router.get('/',              c.getAppointments);
router.get('/:id',           c.getAppointmentById);
router.post('/',             c.createAppointment);
router.put('/:id',           c.updateAppointment);
router.patch('/:id/status',  c.updateStatus);
router.delete('/:id',        c.deleteAppointment);

module.exports = router;
