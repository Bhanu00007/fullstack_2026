const mongoose = require('mongoose');

const CarSchema = new mongoose.Schema({
  driverName: {
    type: String,
    required: [true, 'Please provide the driver name']
  },
  carImage: {
    type: String,
    default: 'default-car.png'
  },
  carName: {
    type: String,
    required: [true, 'Please provide the car name/model']
  },
  carType: {
    type: String,
    enum: ['Mini', 'Sedan', 'SUV', 'Luxury', 'Bike'],
    required: [true, 'Please select a car category']
  },
  pricePerKm: {
    type: Number,
    required: [true, 'Please specify price per kilometer']
  },
  baseFare: {
    type: Number,
    required: [true, 'Please specify base fare']
  },
  carNumber: {
    type: String,
    required: [true, 'Please provide the car license number'],
    unique: true
  },
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Car', CarSchema);
