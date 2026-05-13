const Overtime = require('../models/Overtime');
const Attendance = require('../models/Attendance');

exports.requestOvertime = async (req, res) => {
  try {
    const { userId, attendanceId, hours, reason } = req.body;
    
    const overtime = new Overtime({
      userId,
      attendanceId,
      hours,
      reason
    });
    
    await overtime.save();
    res.status(201).json(overtime);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateOvertimeStatus = async (req, res) => {
  try {
    const { overtimeId, status, managedBy, remarks } = req.body;
    
    const overtime = await Overtime.findByIdAndUpdate(
      overtimeId,
      { status, managedBy, remarks },
      { new: true }
    );
    
    res.json(overtime);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOvertimeRequests = async (req, res) => {
  try {
    const { role, userId } = req.query;
    let query = {};
    
    if (role === 'Employee') {
      query.userId = userId;
    } else if (role === 'Manager') {
      // For now, managers see all. In real app, they'd see their department.
      query.status = 'Pending';
    }
    
    const requests = await Overtime.find(query)
      .populate('userId', 'name employeeId')
      .sort({ createdAt: -1 });
      
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
