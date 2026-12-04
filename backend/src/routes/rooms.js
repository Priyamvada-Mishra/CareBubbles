const router = require('express').Router();
const rc = require('../controllers/roomController');

router.get('/',                        rc.getRooms);
router.get('/allocations',             rc.getAllocationHistory);
router.post('/allocations',            rc.allocateRoom);
router.post('/allocations/transfer',   rc.transferRoom);
router.get('/:id',                     rc.getRoomById);
router.post('/',                       rc.createRoom);
router.put('/:id',                     rc.updateRoom);

module.exports = router;
