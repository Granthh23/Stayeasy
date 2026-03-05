require('dotenv').config();
const mongoose = require('mongoose');
const PG = require('./models/PG');

const checkPGData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const pgs = await PG.find({}).select('name images').limit(2);
    console.log('Sample PG data:');
    pgs.forEach(pg => {
      console.log(`Name: ${pg.name}`);
      console.log('Images:', pg.images);
      console.log('---');
    });

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
};

checkPGData();
