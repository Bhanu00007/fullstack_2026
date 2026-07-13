const express = require('express');
const router = express.Router();
const {
  bookRide,
  getUserBookings,
  getDriverBookings,
  getAllBookings,
  getBookingById,
  updateRideStatus,
  updateRideRefreshments,
  deleteBooking
} = require('../controllers/bookingController');
const { protect, isAdmin } = require('../middlewares/authMiddleware');

router.post('/book', protect, bookRide);
router.get('/user', protect, getUserBookings);
router.get('/driver', protect, getDriverBookings);
router.get('/all', protect, isAdmin, getAllBookings);
router.put('/:id/status', protect, updateRideStatus);
router.put('/:id/refreshment', protect, updateRideRefreshments);

// Basic CRUD operations
router.get('/:id', protect, getBookingById);
router.delete('/:id', protect, isAdmin, deleteBooking);

module.exports = router;
