require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/UserSchema');
const Driver = require('../models/DriverSchema');
const Car = require('../models/CarSchema');
const MyBooking = require('../models/MyBookingSchema');
const Payment = require('../models/PaymentSchema');

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ucab';
    console.log(`Connecting to database at ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('Database connected.');

    // Clear existing data
    console.log('Clearing database tables...');
    await User.deleteMany({});
    await Driver.deleteMany({});
    await Car.deleteMany({});
    await MyBooking.deleteMany({});
    await Payment.deleteMany({});
    console.log('Tables cleared.');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // 1. Create Rider
    console.log('Creating demo rider...');
    const riderUser = await User.create({
      name: 'Sarah Connor',
      email: 'rider@ucab.com',
      password: hashedPassword,
      role: 'user'
    });
    console.log(`Rider created: ${riderUser.email}`);

    // 2. Create Driver
    console.log('Creating demo driver...');
    const driverUser = await User.create({
      name: 'Travis Bickle',
      email: 'driver@ucab.com',
      password: hashedPassword,
      role: 'driver'
    });
    
    const driverProfile = await Driver.create({
      userId: driverUser._id,
      licenseNumber: 'DL-TAXIDRIVER-76',
      contactInfo: '+1 (555) 762-2824',
      verificationStatus: 'approved',
      earnings: 0,
      status: 'available'
    });
    console.log(`Driver created: ${driverUser.email}`);

    // 3. Create Admin
    console.log('Creating demo admin...');
    const adminUser = await User.create({
      name: 'Ucab Administrator',
      email: 'admin@ucab.com',
      password: hashedPassword,
      role: 'admin'
    });
    console.log(`Admin created: ${adminUser.email}`);

    // 4. Create Vehicles
    console.log('Creating vehicles...');
    
    // Sedan Class
    const car1 = await Car.create({
      driverName: driverUser.name,
      carName: 'Tesla Model 3 (Gold Accent Edition)',
      carType: 'Sedan',
      pricePerKm: 1.8,
      baseFare: 6.0,
      carNumber: 'NYC-TESLA-88',
      driverId: driverUser._id
    });

    // SUV Class (needs another driver or we can assign the same / dummy driver)
    const dummyDriver = await User.create({
      name: 'John Wick',
      email: 'johnwick@ucab.com',
      password: hashedPassword,
      role: 'driver'
    });

    await Driver.create({
      userId: dummyDriver._id,
      licenseNumber: 'DL-CONTINENTAL-00',
      contactInfo: '+1 (555) 000-0000',
      verificationStatus: 'approved',
      earnings: 0,
      status: 'available'
    });

    const car2 = await Car.create({
      driverName: dummyDriver.name,
      carName: 'Chevrolet Suburban (Blackout SUV)',
      carType: 'SUV',
      pricePerKm: 2.5,
      baseFare: 10.0,
      carNumber: 'NYC-WICK-07',
      driverId: dummyDriver._id
    });

    // Associate vehicles to drivers
    await Driver.findOneAndUpdate({ userId: driverUser._id }, { vehicleRef: car1._id });
    await Driver.findOneAndUpdate({ userId: dummyDriver._id }, { vehicleRef: car2._id });

    console.log('Vehicles created.');
    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
