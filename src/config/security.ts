import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import { Express } from 'express';

// CORS Configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  optionsSuccessStatus: 200,
};

// Global Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window`
  message: { status: 'error', message: 'Too many requests from this IP, please try again after 15 minutes' },
  standardHeaders: true, 
  legacyHeaders: false, 
});

// Auth Route Rate Limiting (Stricter)
export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 failed login requests
  message: { status: 'error', message: 'Too many login attempts from this IP, please try again after an hour' }
});

export const applySecurityMiddlewares = (app: Express) => {
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use('/api', globalLimiter); // Apply rate limiter to all API routes
};
