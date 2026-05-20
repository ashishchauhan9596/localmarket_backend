import 'dotenv/config';
import express, { Express, Request, Response, NextFunction } from 'express';
import morgan from 'morgan';
import { applySecurityMiddlewares } from './config/security';
import { prisma } from './config/db';
import authRoutes from './routes/authRoutes';
import shopRoutes from './routes/shopRoutes';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import adminRoutes from './routes/adminRoutes';
import { errorHandler } from './middlewares/errorHandler';

const app: Express = express();

// Apply Security and CORS Middlewares
applySecurityMiddlewares(app);

// Request Parsing and Logging
app.use(express.json());
app.use(morgan('dev'));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Basic Health Check Route
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'success', message: 'LocalMart API is securely running with TypeScript!' });
});

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

// 1. Check Database Connection First
prisma.$connect()
  .then(() => {
    console.log('✅ Successfully connected to the database.');
    
    // 2. Only start the server port if DB connection succeeds
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`👉 Test URL: http://localhost:${PORT}/api/health`);
    });
  })
  .catch((error: any) => {
    console.error('❌ Failed to connect to the database. Server will not start.');
    console.error(error);
    process.exit(1);
  });
