const Car = require('../models/CarSchema');
const Driver = require('../models/DriverSchema');
const User = require('../models/UserSchema');
const fs = require('fs');
const path = require('path');

// @desc    Get all cabs (with search, category filter, price sorting)
// @route   GET /api/cars
// @access  Public
const getCars = async (req, res) => {
  try {
    const { search, type, sortByPrice } = req.query;
    let query = {};

    // Search by car model name or driver name
    if (search) {
      query.$or = [
        { carName: { $regex: search, $options: 'i' } },
        { driverName: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (type && type !== 'All') {
      query.carType = type;
    }

    let carsQuery = Car.find(query);

    // Sorting by price
    if (sortByPrice) {
      const order = sortByPrice === 'desc' ? -1 : 1;
      carsQuery = carsQuery.sort({ pricePerKm: order });
    } else {
      carsQuery = carsQuery.sort({ createdAt: -1 });
    }

    const cars = await carsQuery;
    return res.json(cars);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single cab by ID
// @route   GET /api/cars/:id
// @access  Public
const getCarById = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Cab not found' });
    }
    return res.json(car);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new cab (Admin only)
// @route   POST /api/cars
// @access  Private/Admin
const createCar = async (req, res) => {
  try {
    const { driverName, carName, carType, pricePerKm, baseFare, carNumber } = req.body;

    if (!driverName || !carName || !carType || !pricePerKm || !baseFare || !carNumber) {
      return res.status(400).json({ message: 'Please provide all details' });
    }

    // Check if car number already exists
    const carExists = await Car.findOne({ carNumber });
    if (carExists) {
      return res.status(400).json({ message: 'Car with this number plate already exists' });
    }

    // Find driver in User database by name to associate (or search driver record)
    // Wait, to make it robust, we look for a driver User with name `driverName`. If not found, we can associate with a default driver or verify if they exist.
    // Let's find a user who has role: 'driver' and matching name (case-insensitive)
    let driverUser = await User.findOne({ name: { $regex: `^${driverName}$`, $options: 'i' }, role: 'driver' });
    
    // If not found, let's look for any driver that doesn't have a vehicle yet, or just create/assign a driver.
    // In our client, we can display dropdowns of drivers. To be flexible, if no driver found, we will return an error or auto-create a user. Let's look for any driver, if none exists, return error.
    if (!driverUser) {
      // Find any driver or return error
      driverUser = await User.findOne({ role: 'driver' });
      if (!driverUser) {
        return res.status(400).json({ message: 'No registered driver user found to assign to this vehicle. Please register a driver first.' });
      }
    }

    let carImage = 'default-car.png';
    if (req.file) {
      carImage = req.file.filename;
    }

    const car = await Car.create({
      driverName: driverUser.name,
      carImage,
      carName,
      carType,
      pricePerKm: Number(pricePerKm),
      baseFare: Number(baseFare),
      carNumber,
      driverId: driverUser._id
    });

    // Link vehicle to driver profile
    await Driver.findOneAndUpdate({ userId: driverUser._id }, { vehicleRef: car._id });

    return res.status(201).json(car);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a cab (Admin only)
// @route   PUT /api/cars/:id
// @access  Private/Admin
const updateCar = async (req, res) => {
  try {
    const { driverName, carName, carType, pricePerKm, baseFare, carNumber } = req.body;

    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Cab not found' });
    }

    // Check if new car number plate conflicts
    if (carNumber && carNumber !== car.carNumber) {
      const carExists = await Car.findOne({ carNumber });
      if (carExists) {
        return res.status(400).json({ message: 'Car with this number plate already exists' });
      }
      car.carNumber = carNumber;
    }

    if (driverName && driverName !== car.driverName) {
      // Find driver by name
      const driverUser = await User.findOne({ name: { $regex: `^${driverName}$`, $options: 'i' }, role: 'driver' });
      if (driverUser) {
        car.driverName = driverUser.name;
        car.driverId = driverUser._id;
        
        // Link to Driver profile
        await Driver.findOneAndUpdate({ userId: driverUser._id }, { vehicleRef: car._id });
      } else {
        return res.status(400).json({ message: `Driver user '${driverName}' not found.` });
      }
    }

    car.carName = carName || car.carName;
    car.carType = carType || car.carType;
    car.pricePerKm = pricePerKm ? Number(pricePerKm) : car.pricePerKm;
    car.baseFare = baseFare ? Number(baseFare) : car.baseFare;

    if (req.file) {
      // Delete old image if it wasn't default
      if (car.carImage !== 'default-car.png') {
        const oldImagePath = path.join(__dirname, '../uploads', car.carImage);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      car.carImage = req.file.filename;
    }

    const updatedCar = await car.save();
    return res.json(updatedCar);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a cab (Admin only)
// @route   DELETE /api/cars/:id
// @access  Private/Admin
const deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Cab not found' });
    }

    // Delete image if not default
    if (car.carImage !== 'default-car.png') {
      const imagePath = path.join(__dirname, '../uploads', car.carImage);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // Unlink from Driver
    await Driver.findOneAndUpdate({ userId: car.driverId }, { $unset: { vehicleRef: 1 } });

    await Car.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Cab deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar
};
