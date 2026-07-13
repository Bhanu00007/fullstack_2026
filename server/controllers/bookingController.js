const MyBooking = require('../models/MyBookingSchema');
const Car = require('../models/CarSchema');
const Driver = require('../models/DriverSchema');
const User = require('../models/UserSchema');

// Helper to calculate mock distance (in km) between states/cities
const calculateDistance = (pickupCity, dropCity) => {
  if (pickupCity.toLowerCase() === dropCity.toLowerCase()) {
    return 8; // default short distance
  }
  // Simple deterministic length based on character codes
  const len = Math.abs(pickupCity.charCodeAt(0) - dropCity.charCodeAt(0)) + 5;
  return len > 45 ? 15 : len;
};

// @desc    Book a new ride
// @route   POST /api/rides/book
// @access  Private
const bookRide = async (req, res) => {
  try {
    const {
      carId,
      pickupState,
      pickupCity,
      dropState,
      dropCity,
      pickupDate,
      pickupTime,
      dropDate,
      dropTime,
      extras // { donationAmount, refreshmentOrdered, refreshmentDetails, discountCode }
    } = req.body;

    if (!carId || !pickupState || !pickupCity || !dropState || !dropCity || !pickupDate || !pickupTime || !dropDate || !dropTime) {
      return res.status(400).json({ message: 'Please provide all booking details' });
    }

    // Retrieve selected vehicle
    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ message: 'Selected vehicle category not found' });
    }

    // Calculate distance and initial fare
    const distance = calculateDistance(pickupCity, dropCity);
    let basePrice = (distance * car.pricePerKm) + car.baseFare;

    // Process extras
    let donation = 0;
    let refreshmentOrdered = false;
    let refreshmentDetails = '';
    let discountCode = '';
    let discountAmount = 0;

    if (extras) {
      if (extras.donationAmount) {
        donation = Number(extras.donationAmount);
      }
      if (extras.refreshmentOrdered) {
        refreshmentOrdered = true;
        refreshmentDetails = extras.refreshmentDetails || 'Water Bottled & Mints';
      }
      if (extras.discountCode) {
        discountCode = extras.discountCode.toUpperCase();
        // Mock discount codes: UCAB10 (10% off), UCAB20 (20% off), UCAB50 (50% off)
        if (discountCode === 'UCAB10') {
          discountAmount = Math.round(basePrice * 0.1);
        } else if (discountCode === 'UCAB20') {
          discountAmount = Math.round(basePrice * 0.2);
        } else if (discountCode === 'UCAB50') {
          discountAmount = Math.round(basePrice * 0.5);
        }
      }
    }

    const finalFare = Math.max(10, basePrice - discountAmount + donation); // minimum fare is 10

    // Fetch Rider's name
    const rider = await User.findById(req.user.id);

    // Create booking
    const booking = await MyBooking.create({
      userId: req.user.id,
      userName: rider ? rider.name : 'Valued Rider',
      driverId: car.driverId,
      driverName: car.driverName,
      carId: car._id,
      carName: car.carName,
      carType: car.carType,
      carNumber: car.carNumber,
      pricePerKm: car.pricePerKm,
      baseFare: car.baseFare,
      pickupState,
      pickupCity,
      dropState,
      dropCity,
      pickupDate,
      pickupTime,
      dropDate,
      dropTime,
      fare: finalFare,
      status: 'pending',
      paymentStatus: 'unpaid',
      extras: {
        donationAmount: donation,
        refreshmentOrdered,
        refreshmentDetails,
        discountCode,
        discountAmount
      }
    });

    return res.status(201).json(booking);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user bookings (Rider history)
// @route   GET /api/rides/user
// @access  Private
const getUserBookings = async (req, res) => {
  try {
    const bookings = await MyBooking.find({ userId: req.user.id }).sort({ bookedDate: -1 });
    return res.json(bookings);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get driver bookings (assigned rides)
// @route   GET /api/rides/driver
// @access  Private
const getDriverBookings = async (req, res) => {
  try {
    const bookings = await MyBooking.find({ driverId: req.user.id }).sort({ bookedDate: -1 });
    return res.json(bookings);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all bookings (Admin only)
// @route   GET /api/rides/all
// @access  Private/Admin
const getAllBookings = async (req, res) => {
  try {
    const bookings = await MyBooking.find().sort({ bookedDate: -1 });
    return res.json(bookings);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get booking by ID
// @route   GET /api/rides/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    const booking = await MyBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Authorization check
    if (
      booking.userId.toString() !== req.user.id &&
      booking.driverId.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    return res.json(booking);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update ride status (accepted, started, in_progress, completed, cancelled)
// @route   PUT /api/rides/:id/status
// @access  Private
const updateRideStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['pending', 'accepted', 'started', 'in_progress', 'completed', 'cancelled'];
    
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status update value' });
    }

    const booking = await MyBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Role verification: Rider can cancel pending, Driver can progress status, Admin can do anything
    const isRider = booking.userId.toString() === req.user.id;
    const isDriver = booking.driverId && booking.driverId.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isRider && !isDriver && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    // Specific transitions
    if (isRider && status === 'cancelled' && booking.status !== 'pending' && booking.status !== 'accepted') {
      return res.status(400).json({ message: 'Cannot cancel booking once the ride has started' });
    }

    booking.status = status;
    const updatedBooking = await booking.save();

    // If driver accepted/rejected, update driver availability status in DriverSchema
    if (isDriver) {
      const driverProfile = await Driver.findOne({ userId: req.user.id });
      if (driverProfile) {
        if (status === 'accepted' || status === 'started' || status === 'in_progress') {
          driverProfile.status = 'busy';
        } else if (status === 'completed' || status === 'cancelled') {
          driverProfile.status = 'available';
        }
        await driverProfile.save();
      }
    }

    return res.json(updatedBooking);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Rider updates refreshments mid-ride
// @route   PUT /api/rides/:id/refreshment
// @access  Private
const updateRideRefreshments = async (req, res) => {
  try {
    const { refreshmentDetails } = req.body;
    if (!refreshmentDetails) {
      return res.status(400).json({ message: 'Please specify refreshment details' });
    }

    const booking = await MyBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to order refreshments for this booking' });
    }

    if (booking.status === 'completed' || booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot order refreshments on finished rides' });
    }

    booking.extras.refreshmentOrdered = true;
    booking.extras.refreshmentDetails = refreshmentDetails;
    
    // Add refreshment charge (e.g. flat 5 USD/credits to fare)
    booking.fare = booking.fare + 5;

    const updatedBooking = await booking.save();
    return res.json(updatedBooking);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a booking (Admin only)
// @route   DELETE /api/rides/:id
// @access  Private/Admin
const deleteBooking = async (req, res) => {
  try {
    const booking = await MyBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    await MyBooking.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  bookRide,
  getUserBookings,
  getDriverBookings,
  getAllBookings,
  getBookingById,
  updateRideStatus,
  updateRideRefreshments,
  deleteBooking
};
