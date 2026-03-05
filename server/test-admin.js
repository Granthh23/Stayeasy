require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const testAdminLogin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Find admin user
    const admin = await User.findOne({ email: 'admin@stayeasy.com' });
    if (admin) {
      console.log('✅ Admin user found:');
      console.log('Email:', admin.email);
      console.log('Name:', admin.name);
      console.log('Role:', admin.role);
      console.log('ID:', admin._id);
    } else {
      console.log('❌ Admin user not found');
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
};

testAdminLogin();
