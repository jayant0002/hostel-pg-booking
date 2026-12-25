# Cloudinary Setup Guide

## 1. Create a Cloudinary Account
1. Go to [https://cloudinary.com](https://cloudinary.com)
2. Sign up for a free account
3. Verify your email address

## 2. Get Your Cloudinary Credentials
1. After logging in, go to the Dashboard
2. You'll find your credentials under "Account Details":
   - Cloud name
   - API Key
   - API Secret

## 3. Update Your .env File
Replace the placeholder values in your `.env` file:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key
CLOUDINARY_API_SECRET=your_actual_api_secret
```

## 4. Restart Your Server
After updating the `.env` file, restart your server:

```bash
cd server
npm run dev
```

## Features Implemented

### Server-side:
- ✅ Cloudinary integration
- ✅ Multer middleware for file uploads
- ✅ Image validation (file type, size limits)
- ✅ Multiple image upload support (up to 10 images)
- ✅ Automatic file organization in Cloudinary folders

### Client-side:
- ✅ Image upload UI with drag-and-drop
- ✅ Image preview functionality
- ✅ Remove images before upload
- ✅ File validation (type and count limits)
- ✅ Progress indication during upload

### API Endpoints:
- `POST /api/property/add` - Add property with images
- `POST /api/upload/property-images` - Upload multiple images
- `POST /api/upload/single-image` - Upload single image
- `DELETE /api/upload/delete-image` - Delete image from Cloudinary

## Usage

1. Go to the Add Property page as an owner
2. Fill in the property details
3. Upload images using the drag-and-drop area
4. Preview your images before submitting
5. Remove unwanted images using the X button
6. Submit the form to create the property with images

## Notes

- Maximum file size: 5MB per image
- Maximum number of images: 10 per property
- Supported formats: JPG, JPEG, PNG, GIF, WebP
- Images are automatically optimized by Cloudinary
- All images are stored in the `hostel-pg-properties` folder in your Cloudinary account
