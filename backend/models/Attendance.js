const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  punchIn: {
    time: Date,
    selfie: String, // Base64 or URL
    location: {
      latitude: Number,
      longitude: Number,
    }
  },
  punchOut: {
    time: Date,
    location: {
      latitude: Number,
      longitude: Number,
    }
  },
  totalHours: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['Incomplete', 'Completed', 'Invalid'],
    default: 'Incomplete',
  },
  remarks: {
    type: String,
  },
  verificationStatus: {
    type: String,
    enum: ['Pending', 'Valid', 'Invalid'],
    default: 'Pending',
  }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
