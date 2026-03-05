const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  pgId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PG',
    required: [true, 'PG ID is required']
  },
  checkInDate: {
    type: Date,
    required: [true, 'Check-in date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Check-in date must be in the future'
    }
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Rejected'],
    default: 'Pending'
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: [1, 'Duration must be at least 1 month']
  },
  totalPrice: {
    type: Number,
    required: true
  },
  specialRequests: {
    type: String,
    trim: true,
    maxlength: [200, 'Special requests cannot exceed 200 characters']
  }
}, {
  timestamps: true
});

// Calculate total price before saving
bookingSchema.pre('save', async function(next) {
  if (this.isNew && this.pgId && this.duration) {
    try {
      const PG = mongoose.model('PG');
      const pg = await PG.findById(this.pgId);
      if (pg) {
        this.totalPrice = pg.price * this.duration;
      }
    } catch (error) {
      return next(error);
    }
  }
  next();
});

// Populate user and PG details when querying
bookingSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'userId',
    select: 'name email'
  }).populate({
    path: 'pgId',
    select: 'name address price images'
  });
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
