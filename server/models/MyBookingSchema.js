const mongoose = require('mongoose');

const MyBookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  driverName: {
    type: String
  },
  carId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  carName: {
    type: String,
    required: true
  },
  carType: {
    type: String,
    required: true
  },
  carNumber: {
    type: String,
    required: true
  },
  pricePerKm: {
    type: Number,
    required: true
  },
  baseFare: {
    type: Number,
    required: true
  },
  pickupState: {
    type: String,
    required: true
  },
  pickupCity: {
    type: String,
    required: true
  },
  dropState: {
    type: String,
    required: true
  },
  dropCity: {
    type: String,
    required: true
  },
  pickupDate: {
    type: String,
    required: true
  },
  pickupTime: {
    type: String,
    required: true
  },
  dropDate: {
    type: String,
    required: true
  },
  dropTime: {
    type: String,
    required: true
  },
  fare: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'started', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid'],
    default: 'unpaid'
  },
  bookedDate: {
    type: Date,
    default: Date.now
  },
  extras: {
    donationAmount: {
      type: Number,
      default: 0
    },
    refreshmentOrdered: {
      type: Boolean,
      default: false
    },
    refreshmentDetails: {
      type: String,
      default: ''
    },
    discountCode: {
      type: String,
      default: ''
    },
    discountAmount: {
      type: Number,
      default: 0
    }
  }
});

module.exports = mongoose.model('MyBooking', MyBookingSchema);
