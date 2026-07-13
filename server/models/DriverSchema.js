const mongoose = require('mongoose');

const DriverSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  licenseNumber: {
    type: String,
    required: [true, 'Please provide a driver license number']
  },
  contactInfo: {
    type: String,
    required: [true, 'Please provide contact information']
  },
  vehicleRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car'
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  earnings: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['available', 'busy', 'offline'],
    default: 'offline' // Start offline until they login and set available
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Driver', DriverSchema);
