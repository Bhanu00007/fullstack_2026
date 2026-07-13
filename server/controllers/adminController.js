const User = require('../models/UserSchema');
const Driver = require('../models/DriverSchema');
const Car = require('../models/CarSchema');
const MyBooking = require('../models/MyBookingSchema');
const Payment = require('../models/PaymentSchema');

// @desc    Get Admin Dashboard aggregate statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalDrivers = await User.countDocuments({ role: 'driver' });
    const totalCabs = await Car.countDocuments();
    const totalBookings = await MyBooking.countDocuments();

    // Sum of overall payment amounts
    const revenueStats = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' } } }
    ]);
    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].totalRevenue : 0;

    // Booking counts by status
    const statusCounts = await MyBooking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Format status counts nicely
    const bookingsByStatus = {
      pending: 0,
      accepted: 0,
      started: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0
    };
    statusCounts.forEach(item => {
      if (bookingsByStatus[item._id] !== undefined) {
        bookingsByStatus[item._id] = item.count;
      }
    });

    // Vehicles count by category/type (Mini, Sedan, SUV, Luxury, Bike)
    const categoryCounts = await Car.aggregate([
      { $group: { _id: '$carType', count: { $sum: 1 } } }
    ]);

    const cabsByCategory = {
      Mini: 0,
      Sedan: 0,
      SUV: 0,
      Luxury: 0,
      Bike: 0
    };
    categoryCounts.forEach(item => {
      if (cabsByCategory[item._id] !== undefined) {
        cabsByCategory[item._id] = item.count;
      }
    });

    return res.json({
      totalUsers,
      totalDrivers,
      totalCabs,
      totalBookings,
      totalRevenue,
      bookingsByStatus,
      cabsByCategory
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getDashboardStats
};
