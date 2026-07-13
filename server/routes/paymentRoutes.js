const express = require('express');
const router = express.Router();
const {
  processPayment,
  getPaymentById,
  getReceiptByRideId
} = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/', protect, processPayment);
router.get('/receipt/:rideId', protect, getReceiptByRideId);
router.get('/:id', protect, getPaymentById);

module.exports = router;
