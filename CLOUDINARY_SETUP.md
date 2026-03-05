# Cloudinary Setup Guide

## 🚀 Quick Setup

### 1. Get Cloudinary Credentials
1. Go to [cloudinary.com](https://cloudinary.com) and sign up for a free account
2. Navigate to Dashboard → Settings → API Keys
3. Copy your credentials:
   - Cloud Name
   - API Key  
   - API Secret

### 2. Update Environment Variables
In `server/.env`, replace the placeholder values:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key
CLOUDINARY_API_SECRET=your_actual_api_secret
```

### 3. Restart Server
```bash
cd server
npm run dev
```

## 🎯 How It Works

### Backend Changes:
- ✅ Cloudinary storage configured
- ✅ Multer middleware updated for Cloudinary
- ✅ Image URLs generated from Cloudinary
- ✅ Old local storage preserved (commented out)

### Frontend Changes:
- ✅ Form state stores actual files
- ✅ Image preview using `URL.createObjectURL()`
- ✅ Files uploaded when PG is created
- ✅ Old URL-based logic preserved (commented out)

### Key Features:
- **Instant Preview**: See images before uploading
- **Proper Storage**: Files stored in Cloudinary cloud
- **URL Generation**: Automatic Cloudinary URLs
- **Fallback**: Old code preserved for safety

## 🧪 Testing

1. **Add credentials** to `.env`
2. **Start server** and client
3. **Open admin dashboard**
4. **Add PG** with images
5. **Check console** for upload logs
6. **Verify images** appear with Cloudinary URLs

## 🔄 Rollback (If Needed)

If you need to revert to local storage:
1. Uncomment old code in `server/routes/pgs.js`
2. Comment out Cloudinary imports
3. Revert frontend changes
4. All old functionality will be restored

## 📁 File Structure

```
server/
├── config/cloudinary.js     # NEW: Cloudinary config
├── routes/pgs.js            # UPDATED: Cloudinary integration
├── .env                     # UPDATED: Cloudinary credentials

client/src/pages/
├── AdminDashboard.jsx       # UPDATED: File handling
```

## 🎨 Benefits

- **Cloud Storage**: No local disk space issues
- **CDN Delivery**: Fast image loading globally
- **Auto-optimization**: Cloudinary optimizes images
- **Scalability**: Handles unlimited uploads
- **Professional**: Production-ready solution
