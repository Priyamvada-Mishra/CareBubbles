const router = require('express').Router();
const c = require('../controllers/dashboardController');

router.get('/stats',  c.getDashboardStats);
router.get('/charts', c.getDashboardCharts);
router.get('/recent', c.getDashboardRecent);

module.exports = router;
