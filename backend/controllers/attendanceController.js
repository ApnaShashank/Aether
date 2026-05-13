const Attendance = require('../models/Attendance');

exports.punchIn = async (req, res) => {
  try {
    const { userId, selfie, location } = req.body;
    const { latitude, longitude } = location || {};
    
    // Check if already punched in today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existing = await Attendance.findOne({
      userId,
      createdAt: { $gte: today }
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Already punched in for today' });
    }

    const attendance = new Attendance({
      userId,
      punchIn: {
        time: new Date(),
        selfie,
        location: { latitude, longitude }
      },
      status: 'Incomplete'
    });
    
    await attendance.save();
    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.punchOut = async (req, res) => {
  try {
    const { userId, location } = req.body;
    const { latitude, longitude } = location || {};
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const attendance = await Attendance.findOne({
      userId,
      createdAt: { $gte: today },
      'punchOut.time': { $exists: false }
    });
    
    if (!attendance) {
      return res.status(404).json({ message: 'No active punch-in found for today' });
    }

    attendance.punchOut = {
      time: new Date(),
      location: { latitude, longitude }
    };
    
    // Calculate total hours
    const diff = attendance.punchOut.time - attendance.punchIn.time;
    attendance.totalHours = (diff / (1000 * 60 * 60)).toFixed(2);
    attendance.status = attendance.totalHours >= 8 ? 'Completed' : 'Incomplete';
    
    await attendance.save();
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const { userId } = req.params;
    const attendance = await Attendance.find({ userId }).sort({ createdAt: -1 });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate('userId', 'name employeeId')
      .sort({ createdAt: -1 });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.verifyAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const attendance = await Attendance.findByIdAndUpdate(
      id,
      { verificationStatus: status },
      { new: true }
    );
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
