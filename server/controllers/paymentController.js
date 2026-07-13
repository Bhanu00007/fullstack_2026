const Payment = require('../models/PaymentSchema');
const MyBooking = require('../models/MyBookingSchema');
const Driver = require('../models/DriverSchema');

// @desc    Process simulated payment
// @route   POST /api/payments
// @access  Private
const processPayment = async (req, res) => {
  try {
    const { rideId, method, amount } = req.body;

    if (!rideId || !method || !amount) {
      return res.status(400).json({ message: 'Please provide all details' });
    }

    const booking = await MyBooking.findById(rideId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'This ride has already been paid for' });
    }

    // Generate transaction ID
    const transactionId = 'TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase() + Date.now().toString().slice(-4);

    // Create Payment record
    const payment = await Payment.create({
      userId: req.user.id,
      rideId,
      amount: Number(amount),
      method,
      status: 'completed',
      transactionId
    });

    // Update Booking status to paid
    booking.paymentStatus = 'paid';
    await booking.save();

    // Credit driver's earnings
    if (booking.driverId) {
      const driver = await Driver.findOne({ userId: booking.driverId });
      if (driver) {
        driver.earnings += Number(amount);
        await driver.save();
      }
    }

    return res.status(201).json({
      message: 'Payment processed successfully',
      payment
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get payment details
// @route   GET /api/payments/:id
// @access  Private
const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('rideId');

    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    return res.json(payment);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get receipt data for a booking
// @route   GET /api/payments/receipt/:rideId
// @access  Private
const getReceiptByRideId = async (req, res) => {
  try {
    const { rideId } = req.params;

    const booking = await MyBooking.findById(rideId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const payment = await Payment.findOne({ rideId });
    if (!payment) {
      return res.status(404).json({ message: 'No payment record found for this ride' });
    }

    return res.json({
      booking,
      payment
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  processPayment,
  getPaymentById,
  getReceiptByRideId
};
