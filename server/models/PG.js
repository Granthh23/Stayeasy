const mongoose = require('mongoose');

const pgSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'PG name is required'],
    trim: true,
    maxlength: [100, 'PG name cannot exceed 100 characters']
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
    maxlength: [200, 'Address cannot exceed 200 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  facilities: [{
    type: String,
    enum: ['Wi-Fi', 'Food', 'AC', 'Parking', 'Laundry', 'Security', 'Gym', 'Study Room', 'TV', 'Cleaning Service'],
    default: []
  }],
  image: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: false, // Changed from required: true to false
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: 'A comfortable PG accommodation'
  },
  availability: {
    type: Boolean,
    default: true
  },
  location: {
    type: String,
    trim: true,
    default: 'Not specified'
  },
  contactNumber: {
    type: String,
    trim: true,
    default: '',
    match: [/^[0-9]{0,10}$/, 'Please enter a valid contact number (up to 10 digits)']
  }
}, {
  timestamps: true
});

// Add text index for search functionality
pgSchema.index({ name: 'text', address: 'text', location: 'text' });

module.exports = mongoose.model('PG', pgSchema);
