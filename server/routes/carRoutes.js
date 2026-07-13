const express = require('express');
const router = express.Router();
const {
  getCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar
} = require('../controllers/carController');
const { protect, isAdmin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/multer');

router.get('/', getCars);
router.get('/:id', getCarById);

// Admin-only operations with multer upload middleware
router.post('/', protect, isAdmin, upload.single('carImage'), createCar);
router.put('/:id', protect, isAdmin, upload.single('carImage'), updateCar);
router.delete('/:id', protect, isAdmin, deleteCar);

module.exports = router;
