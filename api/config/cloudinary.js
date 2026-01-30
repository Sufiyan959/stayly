// import { v2 as cloudinary } from 'cloudinary';

// // Configure Cloudinary using environment variables
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// // Verify Cloudinary is configured
// if (!process.env.CLOUDINARY_API_KEY) {
//   console.warn('WARNING: CLOUDINARY_API_KEY is not set in environment variables');
// }
// if (!process.env.CLOUDINARY_CLOUD_NAME) {
//   console.warn('WARNING: CLOUDINARY_CLOUD_NAME is not set in environment variables');
// }
// if (!process.env.CLOUDINARY_API_SECRET) {
//   console.warn('WARNING: CLOUDINARY_API_SECRET is not set in environment variables');
// }

// if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_CLOUD_NAME) {
//   console.log('✓ Cloudinary configured successfully');
// }

// export default cloudinary;


import { v2 as cloudinary } from 'cloudinary';

export const connectCloudinary = () => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    console.warn('⚠️ Cloudinary environment variables missing');
    return;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  console.log('Cloudinary connected');
};

export default cloudinary;
