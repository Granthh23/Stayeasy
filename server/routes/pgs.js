const express = require('express');
const multer = require('multer');
const path = require('path');
const mongoose = require('mongoose');
const PG = require('../models/PG');
const { auth, adminAuth } = require('../middleware/auth');
const { cloudinary, storage, upload, isCloudinaryConfigured } = require('../config/cloudinary');

const router = express.Router();

// === DYNAMIC CONFIGURATION (Cloudinary or Local Fallback) ===
// Upload is now imported from cloudinary config

// === LOCAL STORAGE CONFIGURATION (OLD - COMMENTED OUT FOR SAFETY) ===
/*
// Configure multer for file uploads - FIXED VERSION
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const path = require('path');
    const uploadsDir = path.join(__dirname, '../uploads');
    
    console.log('Multer destination:', uploadsDir);
    
    // Ensure uploads directory exists
    const fs = require('fs');
    if (!fs.existsSync(uploadsDir)) {
      console.log('Multer creating uploads directory:', uploadsDir);
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const path = require('path');
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    console.log('Multer filename:', uniqueName);
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 10, // Maximum 10 files
    fields: 20, // Maximum 20 fields
    fieldSize: 1024 * 1024 // 1MB field size limit
  },
  fileFilter: function (req, file, cb) {
    console.log('Multer file filter:', file.mimetype);
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});
*/

// Handle multer errors
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size too large. Maximum size is 10MB.' });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ message: 'Too many files uploaded.' });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ message: 'Unexpected file field.' });
    }
  }
  if (err.message === 'Only image files are allowed!') {
    return res.status(400).json({ message: 'Only image files are allowed!' });
  }
  next(err);
};

// Test file upload route
router.post('/test-upload', adminAuth, upload.array('images'), async (req, res) => {
  try {
    console.log('Test upload received');
    console.log('Files:', req.files);
    console.log('Body:', req.body);
    
    res.json({
      message: 'Test upload successful',
      files: req.files ? req.files.length : 0,
      body: req.body
    });
  } catch (error) {
    console.error('Test upload error:', error);
    res.status(500).json({ message: 'Test upload failed', error: error.message });
  }
});

// Get all PGs (public route)
router.get('/', async (req, res) => {
  try {
    const { search, minPrice, maxPrice, location, page = 1, limit = 10 } = req.query;
    
    // Build query
    let query = { availability: true };
    
    if (search) {
      query.$text = { $search: search };
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    
    const pgs = await PG.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await PG.countDocuments(query);
    
    res.json({
      pgs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalPGs: total
      }
    });
  } catch (error) {
    console.error('Get PGs error:', error);
    res.status(500).json({ message: 'Server error while fetching PGs' });
  }
});

// Get single PG by ID
router.get('/:id', async (req, res) => {
  try {
    const pg = await PG.findById(req.params.id);
    
    if (!pg) {
      return res.status(404).json({ message: 'PG not found' });
    }
    
    res.json(pg);
  } catch (error) {
    console.error('Get PG error:', error);
    res.status(500).json({ message: 'Server error while fetching PG' });
  }
});

// Multer image upload - WORKING SOLUTION
router.post('/upload-images', adminAuth, (req, res) => {
  console.log('=== UPLOAD REQUEST RECEIVED ===');
  console.log('Method:', req.method);
  console.log('Content-Type:', req.get('Content-Type'));
  console.log('Content-Length:', req.get('Content-Length'));
  
  // Apply multer middleware with error handling
  upload.array('images')(req, res, (err) => {
    if (err) {
      console.error('MULTER ERROR:', err);
      return res.status(500).json({ 
        message: 'Multer error', 
        error: err.message,
        code: err.code
      });
    }
    
    try {
      console.log('Files processed by multer:', req.files?.length || 0);
      console.log('Body keys:', Object.keys(req.body || {}));
      
      if (!req.files || req.files.length === 0) {
        console.log('ERROR: No files received');
        return res.status(400).json({ message: 'No images uploaded' });
      }
      
      console.log('Processing files:');
      req.files.forEach((file, index) => {
        console.log(`File ${index + 1}:`, {
          originalname: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          filename: file.filename
        });
      });
      
      const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
      
      console.log('Generated image URLs:', imageUrls);
      console.log('=== UPLOAD SUCCESS ===');
      
      res.json({
        message: 'Images uploaded successfully',
        imageUrls: imageUrls
      });
      
    } catch (error) {
      console.error('=== POST-MULTER ERROR ===');
      console.error('SERVER CRASH DETAILS:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      console.error('=== END CRASH ===');
      
      res.status(500).json({ 
        message: 'Failed to upload images', 
        error: error.message,
        name: error.name,
        stack: error.stack
      });
    }
  });
});

// Create new PG (admin only) - ROBUST VERSION
router.post('/', auth, adminAuth, (req, res) => {
  console.log('=== PG CREATION REQUEST RECEIVED ===');
  
  // LOUD DEBUGGING - Cloudinary Config Check
  console.log("Cloudinary Config:", process.env.CLOUDINARY_CLOUD_NAME ? "✅ Loaded" : "❌ MISSING");
  
  // INPUT CHECK
  console.log("File received:", req.file);
  console.log("Body received:", req.body);
  
  // Apply multer middleware with enhanced error handling for single image
  upload.single('image')(req, res, async (err) => {
    if (err) {
      console.error('=== MULTER UPLOAD ERROR ===');
      console.error('Error type:', err.constructor.name);
      console.error('Error message:', err.message);
      console.error('Error details:', err);
      
      // Handle specific Cloudinary errors
      if (err.message && err.message.includes('Cloudinary')) {
        return res.status(500).json({ 
          message: 'Cloudinary upload failed', 
          error: err.message,
          type: 'cloudinary_error'
        });
      }
      
      return res.status(500).json({ 
        message: 'File upload failed', 
        error: err.message,
        type: 'upload_error'
      });
    }
    
    // ERROR TRAP - Wrap entire logic in try...catch
    try {
      console.log('=== UPLOAD SUCCESS, CONTINUING PG CREATION ===');
      console.log('File received:', req.file ? 'Yes' : 'No');
      console.log('Body received:', req.body);
      
      // DEBUG: Verify file access
      if (req.file) {
        console.log('=== FILE VERIFICATION ===');
        console.log('File details:', {
          originalname: req.file.originalname,
          mimetype: req.file.mimetype,
          size: req.file.size,
          filename: req.file.filename,
          path: req.file.path
        });
      }
      
      // Manual field extraction and validation
      const name = req.body?.name?.trim();
      const address = req.body?.address?.trim();
      const price = req.body?.price;
      const description = req.body?.description?.trim();
      const location = req.body?.location?.trim();
      const contactNumber = req.body?.contactNumber?.trim();
      const availability = req.body?.availability;
      
      console.log('Extracted fields:', { name, address, price, description, location, contactNumber, availability });
      
      // Validate required fields
      if (!name || !address || !price) {
        console.log('ERROR: Missing required fields');
        return res.status(400).json({ 
          message: 'Name, address, and price are required',
          missing: { name: !name, address: !address, price: !price }
        });
      }
      
      // Convert price to number
      const numericPrice = parseFloat(price);
      if (isNaN(numericPrice) || numericPrice <= 0) {
        console.log('ERROR: Invalid price:', price);
        return res.status(400).json({ 
          message: 'Price must be a positive number',
          received: price
        });
      }
      
      // Handle image from Cloudinary or Local Storage - SINGLE IMAGE
      let imageUrl = '';
      if (req.file) {
        console.log('Processing uploaded file...');
        if (isCloudinaryConfigured) {
          // Cloudinary provides the full URL in file.path
          console.log('Cloudinary file processed:', req.file.originalname, '→', req.file.path);
          imageUrl = req.file.path;
        } else {
          // Local storage: construct URL
          console.log('Local file processed:', req.file.originalname, '→', req.file.filename);
          imageUrl = `/uploads/${req.file.filename}`;
        }
      } else {
        console.log('No file received in req.file - using empty string for image');
        // Don't return error, just use empty string for optional image
        imageUrl = '';
      }
      
      console.log('Final image URL:', imageUrl);
      
      // Create PG object with proper schema - SINGLE IMAGE URL
      const pgData = {
        name,
        address,
        price: numericPrice,
        facilities: ['Wi-Fi', 'AC'], // Default facilities
        description: description || 'A comfortable PG accommodation',
        location: location || 'Not specified',
        contactNumber: contactNumber || '',
        availability: availability === 'true' || availability === true,
        image: imageUrl // SINGLE IMAGE URL FIELD
      };

      console.log('Creating PG with data:', pgData);
      
      const pg = new PG(pgData);
      console.log('PG object created successfully');
      console.log('Saving to DB:', pg);
      
      const savedPG = await pg.save();
      console.log('PG saved successfully:', savedPG._id);
      
      console.log('=== PG CREATION SUCCESS ===');
      res.status(201).json(savedPG);
      
    } catch (error) {
      // 🔥🔥 UPLOAD CRASH 🔥🔥
      console.error("🔥🔥 UPLOAD CRASH:", error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      // Additional debugging for specific error types
      if (error.name === 'ValidationError') {
        console.error('MongoDB Validation Error:', error.errors);
      }
      
      if (error.code === 'LIMIT_FILE_SIZE') {
        console.error('File size limit exceeded');
      }
      
      if (error.code === 'LIMIT_UNEXPECTED_FILE') {
        console.error('Unexpected file field');
      }
      
      console.error('=== END CRASH ===');
      
      // Return the specific error message to the frontend
      res.status(500).json({ 
        message: error.message
      });
    }
  });
});

// Update PG (admin only)
router.put('/:id', adminAuth, upload.single('image'), async (req, res) => {
  try {
    const { name, address, price, facilities, description, location, contactNumber, availability } = req.body;
    
    // Parse facilities if it's a string
    const parsedFacilities = typeof facilities === 'string' ? JSON.parse(facilities) : facilities;
    
    const pg = await PG.findById(req.params.id);
    
    if (!pg) {
      return res.status(404).json({ message: 'PG not found' });
    }

    // Handle image - replace existing image with new one
    let imageUrl = pg.image; // Keep existing image by default
    if (req.file) {
      // Replace with new image
      if (isCloudinaryConfigured) {
        imageUrl = req.file.path;
      } else {
        imageUrl = `/uploads/${req.file.filename}`;
      }
    }

    // Update fields
    if (name) pg.name = name;
    if (address) pg.address = address;
    if (price) pg.price = parseFloat(price);
    if (parsedFacilities) pg.facilities = parsedFacilities;
    if (description) pg.description = description;
    if (location) pg.location = location;
    if (contactNumber) pg.contactNumber = contactNumber;
    if (availability !== undefined) pg.availability = availability === 'true';
    if (imageUrl !== undefined) pg.image = imageUrl;

    await pg.save();
    
    res.json({
      message: 'PG updated successfully',
      pg
    });
  } catch (error) {
    console.error('Update PG error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while updating PG' });
  }
});

// Delete PG (admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const pg = await PG.findById(req.params.id);
    
    if (!pg) {
      return res.status(404).json({ message: 'PG not found' });
    }

    await PG.findByIdAndDelete(req.params.id);
    
    res.json({
      message: 'PG deleted successfully'
    });
  } catch (error) {
    console.error('Delete PG error:', error);
    res.status(500).json({ message: 'Server error while deleting PG' });
  }
});

// Get featured PGs (for homepage)
router.get('/featured/all', async (req, res) => {
  try {
    const featuredPGs = await PG.find({ availability: true })
      .sort({ createdAt: -1 })
      .limit(6);
    
    res.json(featuredPGs);
  } catch (error) {
    console.error('Get featured PGs error:', error);
    res.status(500).json({ message: 'Server error while fetching featured PGs' });
  }
});

module.exports = router;
