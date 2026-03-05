// Create a test image file
const fs = require('fs');
const path = require('path');

// Create a simple test image (1x1 pixel PNG)
const testImageData = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchJ7kGNAAAAAElFTkSuQmCC', 'base64');

const testImagePath = path.join(__dirname, 'uploads', 'test-image.png');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Write test image
fs.writeFileSync(testImagePath, testImageData);

console.log('Test image created at:', testImagePath);
console.log('Try accessing: http://localhost:5000/uploads/test-image.png');
