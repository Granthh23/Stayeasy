require('dotenv').config();
const mongoose = require('mongoose');
const PG = require('./models/PG');

const seedPGs = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing PGs
    await PG.deleteMany({});
    console.log('Cleared existing PGs');

    // Sample PG data
    const samplePGs = [
      {
        name: 'Luxury Stay PG',
        address: '123 MG Road, Bangalore',
        price: 8000,
        facilities: ['Wi-Fi', 'Food', 'AC', 'Parking', 'Laundry', 'Security'],
        description: 'Premium PG accommodation with modern amenities and excellent location in the heart of Bangalore.',
        location: 'Bangalore',
        contactNumber: '9876543210',
        availability: true,
        images: [
          'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e7?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&auto=format&fit=crop'
        ]
      },
      {
        name: 'Student Paradise PG',
        address: '456 Koramangala, Bangalore',
        price: 6000,
        facilities: ['Wi-Fi', 'Food', 'Study Room', 'Security', 'TV'],
        description: 'Perfect PG for students with study rooms and peaceful environment near major colleges.',
        location: 'Bangalore',
        contactNumber: '9876543211',
        availability: true,
        images: [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop'
        ]
      },
      {
        name: 'Working Professionals Hub',
        address: '789 Indiranagar, Bangalore',
        price: 12000,
        facilities: ['Wi-Fi', 'Food', 'AC', 'Gym', 'Parking', 'Laundry', 'Security'],
        description: 'High-end PG for working professionals with premium amenities and great connectivity.',
        location: 'Bangalore',
        contactNumber: '9876543212',
        availability: true,
        images: [
          'https://images.unsplash.com/photo-1611892440177-821a96440401?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1618221195710-6a5a1b1b8b6b?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop'
        ]
      },
      {
        name: 'Budget Friendly Stay',
        address: '321 HSR Layout, Bangalore',
        price: 4500,
        facilities: ['Wi-Fi', 'Food', 'Security'],
        description: 'Affordable PG with basic amenities for students and freshers.',
        location: 'Bangalore',
        contactNumber: '9876543213',
        availability: true,
        images: [
          'https://images.unsplash.com/photo-1566665797739-1674de7a86ca?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&auto=format&fit=crop'
        ]
      },
      {
        name: 'Girls Hostel Premium',
        address: '654 Jayanagar, Bangalore',
        price: 7500,
        facilities: ['Wi-Fi', 'Food', 'AC', 'Security', 'Laundry', 'Cleaning Service'],
        description: 'Safe and secure PG exclusively for girls with 24/7 security and modern facilities.',
        location: 'Bangalore',
        contactNumber: '9876543214',
        availability: true,
        images: [
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1584292828275-88c8c5df4b0c?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&auto=format&fit=crop'
        ]
      },
      {
        name: 'Cozy Living Space',
        address: '987 Whitefield, Bangalore',
        price: 9000,
        facilities: ['Wi-Fi', 'Food', 'AC', 'Parking', 'Security', 'TV'],
        description: 'Comfortable PG with homely atmosphere and excellent connectivity to IT parks.',
        location: 'Bangalore',
        contactNumber: '9876543215',
        availability: true,
        images: [
          'https://images.unsplash.com/photo-1613478159402-0a7613b2b5b4?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1618221195710-6a5a1b1b8b6b?w=800&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop'
        ]
      }
    ];

    // Insert sample PGs
    await PG.insertMany(samplePGs);
    console.log(`Added ${samplePGs.length} sample PGs`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    console.log('✅ Database seeded successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedPGs();
