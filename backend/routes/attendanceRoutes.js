const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

router.post('/punch-in', attendanceController.punchIn);
router.post('/punch-out', attendanceController.punchOut);
router.get('/all', attendanceController.getAllAttendance);
router.patch('/verify/:id', attendanceController.verifyAttendance);
router.get('/:userId', attendanceController.getAttendance);

module.exports = router;
