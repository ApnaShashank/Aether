const express = require('express');
const router = express.Router();
const overtimeController = require('../controllers/overtimeController');

router.post('/request', overtimeController.requestOvertime);
router.patch('/status', overtimeController.updateOvertimeStatus);
router.get('/', overtimeController.getOvertimeRequests);

module.exports = router;
