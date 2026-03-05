require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 5002;

// Enhanced multer configuration for local image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadsDir = path.join(__dirname, 'uploads');
    console.log('Upload destination:', uploadsDir);
    
    // Ensure directory exists
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log('Created uploads directory');
    }
    
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Create unique filename with original extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const filename = uniqueSuffix + ext;
    
    console.log('Generated filename:', filename);
    cb(null, filename);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 10
  },
  fileFilter: function (req, file, cb) {
    console.log('File filter:', file.mimetype);
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, Content-Type, Accept, Authorization');
  next();
});

// Test upload route
app.post('/upload-images', upload.array('images'), (req, res) => {
  try {
    console.log('=== UPLOAD START ===');
    console.log('Files received:', req.files?.length || 0);
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded' });
    }
    
    // Generate URLs for uploaded files
    const imageUrls = req.files.map(file => {
      console.log('File processed:', {
        originalname: file.originalname,
        filename: file.filename,
        path: file.path,
        size: file.size
      });
      return `/uploads/${file.filename}`;
    });
    
    console.log('Generated URLs:', imageUrls);
    console.log('=== UPLOAD SUCCESS ===');
    
    res.json({
      message: 'Images uploaded successfully',
      imageUrls: imageUrls,
      files: req.files.map(f => ({
        originalName: f.originalname,
        filename: f.filename,
        url: `/uploads/${f.filename}`
      }))
    });
    
  } catch (error) {
    console.error('=== UPLOAD ERROR ===');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ 
      message: 'Failed to upload images', 
      error: error.message 
    });
  }
});

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.listen(port, () => {
  console.log(`Test upload server running on port ${port}`);
  console.log(`Try: http://localhost:${port}/upload-images`);
  console.log('Press Ctrl+C to stop server');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server gracefully...');
  process.exit(0);
});
