const express = require('express');
const Booking = require('../models/Booking');
const PG = require('../models/PG');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Create new booking (user only)
router.post('/', auth, async (req, res) => {
  try {
    console.log('Booking request received:', req.body);
    console.log('User ID:', req.user._id);
    
    const { pgId, checkInDate, duration, specialRequests } = req.body;

    // Validation
    if (!pgId || !checkInDate || !duration) {
      console.log('Validation failed - missing fields:', { pgId, checkInDate, duration });
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if PG exists and is available
    const pg = await PG.findById(pgId);
    if (!pg) {
      console.log('PG not found:', pgId);
      return res.status(404).json({ message: 'PG not found' });
    }

    if (!pg.availability) {
      console.log('PG not available:', pgId);
      return res.status(400).json({ message: 'PG is not available for booking' });
    }

    // Check if user already has a pending booking for this PG
    const existingBooking = await Booking.findOne({
      userId: req.user._id,
      pgId,
      status: 'Pending'
    });

    if (existingBooking) {
      console.log('Existing booking found:', existingBooking._id);
      return res.status(400).json({ message: 'You already have a pending booking for this PG' });
    }

    // Calculate total price
    const totalPrice = pg.price * parseInt(duration);
    console.log('Calculated total price:', { pgPrice: pg.price, duration: parseInt(duration), totalPrice });

    const booking = new Booking({
      userId: req.user._id,
      pgId,
      checkInDate: new Date(checkInDate),
      duration: parseInt(duration),
      totalPrice,
      specialRequests
    });

    await booking.save();
    await booking.populate('pgId', 'name address price');

    console.log('Booking created successfully:', booking._id);
    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while creating booking' });
  }
});

// Get user's bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = { userId: req.user._id };
    
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;
    
    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Booking.countDocuments(query);
    
    res.json({
      bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookings: total
      }
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({ message: 'Server error while fetching bookings' });
  }
});

// Get all bookings (admin only)
router.get('/admin/all', auth, adminAuth, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;
    
    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Booking.countDocuments(query);
    
    res.json({
      bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookings: total
      }
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Server error while fetching bookings' });
  }
});

// Update booking status (admin only)
router.put('/admin/:id', auth, adminAuth, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Pending', 'Confirmed', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.status = status;
    await booking.save();
    await booking.populate('userId pgId');

    res.json({
      message: `Booking ${status.toLowerCase()} successfully`,
      booking
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ message: 'Server error while updating booking' });
  }
});

// Get booking statistics (admin only)
router.get('/admin/stats', auth, adminAuth, async (req, res) => {
  try {
    const stats = await Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalBookings = await Booking.countDocuments();
    const totalUsers = await Booking.distinct('userId').then(users => users.length);
    const totalPGs = await PG.countDocuments();

    res.json({
      stats: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {}),
      totalBookings,
      totalUsers,
      totalPGs
    });
  } catch (error) {
    console.error('Get booking stats error:', error);
    res.status(500).json({ message: 'Server error while fetching statistics' });
  }
});

// Cancel booking (user only, only for pending bookings)
router.delete('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if booking belongs to user
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    // Check if booking is still pending
    if (booking.status !== 'Pending') {
      return res.status(400).json({ message: 'Cannot cancel confirmed or rejected bookings' });
    }

    await Booking.findByIdAndDelete(req.params.id);
    
    res.json({
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error while cancelling booking' });
  }
});

module.exports = router;
