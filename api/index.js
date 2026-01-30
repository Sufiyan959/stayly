// import express from 'express';
// import mongoose from 'mongoose';
// import dotenv from 'dotenv';
// import cookieParser from 'cookie-parser';
// import cors from 'cors';
// // Import routes AFTER dotenv config
// import userRouter from './routes/user.route.js'
// import authRouter from './routes/auth.route.js'
// import listingRouter from './routes/listing.route.js'
// import path from "path";
// import { fileURLToPath } from "url";
// dotenv.config({ path: path.join(__dirname, '..', '.env') });
import path from "path";
import { fileURLToPath } from "url";
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// LOAD ENV FIRST
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// NOW import everything else
import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import cors from 'cors';

import userRouter from './routes/user.route.js';
import authRouter from './routes/auth.route.js';
import listingRouter from './routes/listing.route.js';


// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// Load .env from parent directory BEFORE importing routes

// Verify environment variables are loaded
console.log('Environment Variables Loaded:');
console.log('- CLOUDINARY_CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME ? '✓' : '✗');
console.log('- CLOUDINARY_API_KEY:', process.env.CLOUDINARY_API_KEY ? '✓' : '✗');
console.log('- CLOUDINARY_API_SECRET:', process.env.CLOUDINARY_API_SECRET ? '✓' : '✗');
console.log('- MONGO_URI:', process.env.MONGO_URI ? '✓' : '✗');



const app = express();

// CORS configuration
app.use(cors({
  origin: (origin, cb) => {
    // Allow undefined (non-browser) or localhost development origins
    if (!origin || origin.startsWith('http://localhost')) return cb(null, true);
    // For production, set FRONTEND_URL in env
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(express.json());
app.use(cookieParser());
 
const connectWithFallback = async () => {
  const primary = process.env.MONGO_URI;
  const fallback = 'mongodb://127.0.0.1:27017/stayly';

  if (!primary) {
    console.warn('MONGO_URI not set — attempting local MongoDB at', fallback);
  }

  const connectOptions = {
    // Short connect timeout to fail fast during dev
    connectTimeoutMS: 10000,
    // Recommended modern options
    // Note: Mongoose 7+ sets these by default, but explicit is fine for clarity
    // useNewUrlParser and useUnifiedTopology are accepted but ignored in newer versions
  };

  try {
    await mongoose.connect(primary || fallback, connectOptions);
    // Disable command buffering so operations fail fast if connection is lost
    mongoose.set('bufferCommands', false);
    console.log('Database connected');

    mongoose.connection.on('error', (err) => {
      console.error('Mongoose connection error:', err.message || err);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('Mongoose disconnected');
    });

    return true;
  } catch (err) {
    console.error('Primary MongoDB connection failed:', err.message || err);
    // Try fallback local DB
    try {
      await mongoose.connect(fallback, connectOptions);
      mongoose.set('bufferCommands', false);
      console.log('Connected to local MongoDB fallback at', fallback);
      return true;
    } catch (err2) {
      console.error('Fallback MongoDB connection also failed:', err2.message || err2);
      console.error('Please ensure MongoDB is reachable or update MONGO_URI in your .env');
      return false;
    }
  }
};

(async () => {
  const connected = await connectWithFallback();
  if (!connected) {
    console.error('Could not connect to MongoDB. Exiting to avoid buffering timeouts.');
    process.exit(1);
  }

  app.use('/api/user', userRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/listing', listingRouter);

  app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
});

  app.listen(3000, () => {
    console.log('Server is running on port 3000');
  });
})();