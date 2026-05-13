const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const adminEmail = 'admin@aether.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const adminUser = new User({
      name: 'System Administrator',
      email: adminEmail,
      password: 'adminpassword123', // You should change this later
      role: 'Admin',
      employeeId: 'ADMIN-001',
      department: 'IT'
    });

    await adminUser.save();
    console.log('Admin user created successfully');
    console.log('Email: admin@aether.com');
    console.log('Password: adminpassword123');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
