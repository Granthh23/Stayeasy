require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 5001;

// Configure multer exactly like in the main server
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadsDir = path.join(__dirname, 'uploads');
    console.log('Test uploads directory:', uploadsDir);
    console.log('Directory exists:', fs.existsSync(uploadsDir));
    
    if (!fs.existsSync(uploadsDir)) {
      console.log('Creating directory...');
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    console.log('Test filename:', uniqueName);
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10,
    fields: 20,
    fieldSize: 1024 * 1024
  },
  fileFilter: function (req, file, cb) {
    console.log('Test file filter:', file.mimetype);
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

app.post('/test-upload', upload.array('images'), (req, res) => {
  try {
    console.log('Test upload received');
    console.log('Files:', req.files?.length || 0);
    console.log('Body:', req.body);
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded' });
    }
    
    const imageUrls = req.files.map(file => `/uploads/${file.filename}`);
    res.json({
      message: 'Test upload successful',
      imageUrls: imageUrls
    });
  } catch (error) {
    console.error('Test upload error:', error);
    res.status(500).json({ message: 'Test upload failed', error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Test server running on port ${port}`);
});
