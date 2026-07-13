const express = require('express');
const router = express.Router();
const {
  registerDriver,
  getDriverProfile,
  getDriverById,
  updateDriverStatus,
  verifyDriver,
  getPendingDrivers,
  getAllDrivers
} = require('../controllers/driverController');
const { protect, isAdmin } = require('../middlewares/authMiddleware');

router.post('/register', registerDriver);
router.get('/profile', protect, getDriverProfile);
router.put('/status', protect, updateDriverStatus);

// Admin-only endpoints
router.get('/', protect, isAdmin, getAllDrivers);
router.get('/pending', protect, isAdmin, getPendingDrivers);
router.put('/:id/verify', protect, isAdmin, verifyDriver);

// Generic fetch
router.get('/:id', protect, getDriverById);

module.exports = router;

