const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  deleteUser,
  getUserById,
  getAllUsers,
  updateUserById
} = require('../controllers/userController');
const { protect, isAdmin } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

// Admin or authorized operations
router.get('/', protect, isAdmin, getAllUsers);
router.get('/:id', protect, getUserById);
router.put('/:id', protect, isAdmin, updateUserById);
router.delete('/:id', protect, isAdmin, deleteUser);



module.exports = router;
