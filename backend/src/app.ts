import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/env.config';
import apiRouter from './routes';
import adminRouter from './routes/admin';
import publicRouter from './routes/public';
import { swaggerDocument } from './swagger/swagger.config';
import { requestLogger } from './middlewares/logger.middleware';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';

// Initialize Express Application
const app: Application = express();

// Security HTTP Headers (with Swagger UI inline script policy exception)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'cdnjs.cloudflare.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
        fontSrc: ["'self'", 'fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:']
      }
    }
  })
);

// Allowed origins for CORS (Next.js frontend + Vite Admin Panel)
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174',
  config.corsOrigin,
  config.adminCorsOrigin
].filter(Boolean);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1 || config.corsOrigin === '*') {
        return callback(null, true);
      }
      return callback(null, true); // Permissive in local development
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
);

// Body Parsing Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HTTP Request Logging
app.use(requestLogger);

// ==========================================
// 1. Swagger / OpenAPI Documentation UI
// ==========================================
const swaggerOptions = {
  customCss: `
    .swagger-ui .topbar { background-color: #0b2545; border-bottom: 2px solid #1d4ed8; }
    .swagger-ui .topbar-wrapper img { content: url('https://cdn-icons-png.flaticon.com/512/9446/9446695.png'); width: 38px; height: 38px; }
    .swagger-ui .info .title { color: #0b2545; font-family: Inter, sans-serif; font-weight: 800; }
    .swagger-ui .btn.authorize { background-color: #10b981; color: white; border-color: #059669; }
    .swagger-ui .opblock.opblock-post { border-color: #3b82f6; }
    .swagger-ui .opblock.opblock-get { border-color: #10b981; }
  `,
  customSiteTitle: 'BharatRojgar API Documentation | Swagger UI'
};

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));
app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));

// ==========================================
// 2. Base Index Endpoint
// ==========================================
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    name: 'BharatRojgar Job Portal Unified REST API',
    version: '1.0.0',
    documentationUrl: '/docs',
    routes: {
      admin: '/admin',
      public: '/public',
      swaggerDocs: '/docs'
    }
  });
});

// ==========================================
// 3. Mount Separated Route Hierarchies
// ==========================================
// A. Admin APIs (Strictly /admin/*)
app.use('/admin', adminRouter);

// B. Public APIs (Strictly /public/*)
app.use('/public', publicRouter);

// C. Legacy /api/v1 (Maintained for existing clients)
app.use(config.apiPrefix, apiRouter);

// Handle 404 routes
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

export default app;
