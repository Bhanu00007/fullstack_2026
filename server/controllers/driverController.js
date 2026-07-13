const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/UserSchema');
const Driver = require('../models/DriverSchema');
const Car = require('../models/CarSchema');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_ucab_jwt_token_key_12345', {
    expiresIn: '30d'
  });
};

// @desc    Register a new driver
// @route   POST /api/drivers/register
// @access  Public
const registerDriver = async (req, res) => {
  try {
    const { name, email, password, licenseNumber, contactInfo } = req.body;

    if (!name || !email || !password || !licenseNumber || !contactInfo) {
      return res.status(400).json({ message: 'Please provide all details' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user with driver role
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'driver'
    });

    if (user) {
      // Create Driver record
      const driver = await Driver.create({
        userId: user._id,
        licenseNumber,
        contactInfo,
        verificationStatus: 'pending',
        earnings: 0,
        status: 'offline'
      });

      return res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        driverId: driver._id,
        verificationStatus: driver.verificationStatus,
        token: generateToken(user._id)
      });
    } else {
      return res.status(400).json({ message: 'Invalid driver registration data' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get driver specific profile & earnings summary
// @route   GET /api/drivers/profile
// @access  Private
const getDriverProfile = async (req, res) => {
  try {
    const driver = await Driver.findOne({ userId: req.user.id }).populate('userId', 'name email role');
    if (!driver) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    // Also fetch their vehicle if registered
    const vehicle = await Car.findOne({ driverId: req.user.id });

    return res.json({
      driver,
      vehicle: vehicle || null
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get driver by user ID (or driver ID)
// @route   GET /api/drivers/:id
// @access  Private
const getDriverById = async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).populate('userId', 'name email role');
    if (!driver) {
      // Try by userId
      const driverByUserId = await Driver.findOne({ userId: req.params.id }).populate('userId', 'name email role');
      if (!driverByUserId) {
        return res.status(404).json({ message: 'Driver not found' });
      }
      return res.json(driverByUserId);
    }
    return res.json(driver);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update driver availability status
// @route   PUT /api/drivers/status
// @access  Private
const updateDriverStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['available', 'busy', 'offline'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const driver = await Driver.findOne({ userId: req.user.id });
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Check verification status
    if (driver.verificationStatus !== 'approved' && status === 'available') {
      return res.status(400).json({ 
        message: 'Your account is pending verification. You cannot go online yet.' 
      });
    }

    driver.status = status;
    await driver.save();

    return res.json({ message: `Driver status updated to ${status}`, status: driver.status });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Admin approve or reject driver verification
// @route   PUT /api/drivers/:id/verify
// @access  Private/Admin
const verifyDriver = async (req, res) => {
  try {
    const { verificationStatus } = req.body; // 'approved' or 'rejected'
    if (!verificationStatus || !['approved', 'rejected', 'pending'].includes(verificationStatus)) {
      return res.status(400).json({ message: 'Invalid verification status' });
    }

    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    driver.verificationStatus = verificationStatus;
    // If rejected, take offline
    if (verificationStatus === 'rejected' || verificationStatus === 'pending') {
      driver.status = 'offline';
    }
    await driver.save();

    return res.json({ 
      message: `Driver verification status updated to ${verificationStatus}`, 
      driver 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get pending/unverified drivers list
// @route   GET /api/drivers/pending
// @access  Private/Admin
const getPendingDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find({ verificationStatus: 'pending' }).populate('userId', 'name email');
    return res.json(drivers);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all drivers list (Admin only)
// @route   GET /api/drivers
// @access  Private/Admin
const getAllDrivers = async (req, res) => {
  try {
    const drivers = await Driver.find().populate('userId', 'name email role');
    return res.json(drivers);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  registerDriver,
  getDriverProfile,
  getDriverById,
  updateDriverStatus,
  verifyDriver,
  getPendingDrivers,
  getAllDrivers
};

