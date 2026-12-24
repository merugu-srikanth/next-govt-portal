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
import { JsonStore } from './utils/json-store';

// Initialize Express Application
const app: Application = express();

// Security HTTP Headers (allow cross-origin media/logo/favicon loading across local ports)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'cdnjs.cloudflare.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
        fontSrc: ["'self'", 'fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'https:', 'http:']
      }
    }
  })
);

// Allowed origins for CORS (Next.js frontend + Vite Admin Panel)
const allowedOrigins = [
  ...(config.isProduction
    ? []
    : ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174']),
  ...`${config.corsOrigin},${config.adminCorsOrigin}`.split(',').map((o) => o.trim())
].filter(Boolean);

if (config.trustProxy) {
  app.set('trust proxy', 1);
}

app.use(
  cors({
    // Unlisted origins get no CORS headers, so browsers block them
    origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    // Browsers remember the permission check for 2 hours; without this every admin request needed two trips
    maxAge: 7200
  })
);

// Body Parsing Middleware (15mb to support base64 logo/favicon uploads & bulk JSON payloads)
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static Uploaded Assets (Logos, Favicons, OG Images)
app.use('/uploads', express.static(JsonStore.getUploadsDir()));

// HTTP Request Logging
app.use(requestLogger);

// The API is not a website: keep every API address out of search results.
app.use((_req: Request, res: Response, next) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  next();
});
app.get('/robots.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send('User-agent: *\nDisallow: /\n');
});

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
  customSiteTitle: 'Govt Career Alerts API Documentation | Swagger UI'
};

// API docs list every route, so they are only served on a developer machine
// (set ENABLE_API_DOCS=true locally). On the live server they return 404.
const docsEnabled = (_req: Request, res: Response, next: () => void) => {
  if (process.env.ENABLE_API_DOCS === 'true') return next();
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found' } });
};
app.use('/docs', docsEnabled, swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));
app.use('/swagger', docsEnabled, swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));
app.use('/api-docs', docsEnabled, swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerOptions));

// ==========================================
// 2. Base Index Endpoint
// ==========================================
app.get('/', (_req: Request, res: Response) => {
  // Keep this minimal: no route map or docs link on the public server.
  res.status(200).json({ status: 'ok' });
});

// ==========================================
// 3. Mount Separated Route Hierarchies
// ==========================================
app.use('/admin', adminRouter);
app.use('/public', publicRouter);
app.use(config.apiPrefix, apiRouter);

// Handle 404 routes
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

export default app;
