// Load environment variables
require('dotenv').config();

const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const path = require('path');

// DEBUG: Check if environment variables are loaded
console.log('=== CLOUDINARY CONFIG DEBUG ===');
console.log('CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME ? 'SET' : 'NOT SET');
console.log('CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY ? 'SET' : 'NOT SET');
console.log('CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? 'SET' : 'NOT SET');

// Check if Cloudinary credentials are available
const hasCloudinaryCredentials = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name';

console.log('Checking Cloudinary credentials:');
console.log('- Cloud name:', process.env.CLOUDINARY_CLOUD_NAME ? 'Set' : 'Not set');
console.log('- API Key:', process.env.CLOUDINARY_API_KEY ? 'Set' : 'Not set');
console.log('- API Secret:', process.env.CLOUDINARY_API_SECRET ? 'Set' : 'Not set');
console.log('- Has valid credentials:', hasCloudinaryCredentials);

let storage;
let isCloudinaryConfigured = false;

if (hasCloudinaryCredentials) {
  try {
    // Configure Cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });

    // Configure Cloudinary storage
    storage = new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'stayeasy_pgs',
        allowed_formats: ['jpg', 'png', 'jpeg'],
        public_id: (req, file) => {
          const timestamp = Date.now();
          const random = Math.round(Math.random() * 1E9);
          return `${timestamp}-${random}`;
        }
      }
    });

    isCloudinaryConfigured = true;
    console.log('✅ Cloudinary configured successfully');
  } catch (error) {
    console.error('❌ Cloudinary configuration failed:', error.message);
    console.log('🔄 Falling back to local storage...');
    isCloudinaryConfigured = false;
    storage = createLocalStorage();
  }
} else {
  console.log('⚠️  Cloudinary credentials not found, using local storage fallback');
  isCloudinaryConfigured = false;
  storage = createLocalStorage();
}

// Local storage fallback
function createLocalStorage() {
  return multer.diskStorage({
    destination: function (req, file, cb) {
      const uploadsDir = path.join(__dirname, '../uploads');
      console.log('Local storage destination:', uploadsDir);
      
      // Ensure uploads directory exists
      const fs = require('fs');
      if (!fs.existsSync(uploadsDir)) {
        console.log('Creating uploads directory:', uploadsDir);
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      
      cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
      const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
      console.log('Local storage filename:', uniqueName);
      cb(null, uniqueName);
    }
  });
}

// Create multer instance with dynamic storage
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 10, // Maximum 10 files
    fields: 20, // Maximum 20 fields
    fieldSize: 1024 * 1024 // 1MB field size limit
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

module.exports = {
  cloudinary,
  storage,
  upload,
  isCloudinaryConfigured
};
