import app from './app';
import { config } from './config/env.config';
import { JsonStore } from './utils/json-store';

const server = app.listen(config.port, () => {
  console.log(`
==========================================================
 🚀 BharatRojgar Government Job Portal Backend (MVC)
==========================================================
 📡 Server running at: http://localhost:${config.port}
 🌐 Environment:      ${config.nodeEnv}
 🛡️  CORS Allowed:     Next.js (3000) & Admin Panel (5173)
 📑 Swagger Docs:     http://localhost:${config.port}/docs
----------------------------------------------------------
 🔐 ADMIN API ROUTES (/admin/*):
   - POST   /admin/login              (Admin Login -> JWT)
   - POST   /admin/logout             (Admin Logout)
   - GET    /admin/me                 (Current Admin Profile)
   - GET    /admin/dashboard          (Admin Dashboard Metrics)
   - GET    /admin/users              (List Admin Users)
   - GET    /admin/jobs               (Manage All Jobs)
   - POST   /admin/jobs               (Create Job Notification)
   - PUT    /admin/jobs/:id           (Update Job Notification)
   - DELETE /admin/jobs/:id           (Delete Job Notification)
   - GET    /admin/contact            (List Inquiries)
   - PATCH  /admin/contact/:id/resolve(Resolve Inquiry)
   - GET    /admin/subscriptions      (List Subscribers)

 🌐 PUBLIC API ROUTES (/public/*):
   - GET    /public/jobs              (Search & Browse Jobs)
   - GET    /public/jobs/:slugOrId    (Single Job Details)
   - GET    /public/categories        (Taxonomy Counts)
   - GET    /public/states            (List 36 States & UTs)
   - GET    /public/states/:slug      (State Details & Jobs)
   - POST   /public/contact           (Submit Inquiry)
   - POST   /public/subscriptions     (Subscribe Daily Alerts)
   - GET    /public/health            (System Health)
==========================================================
  `);
});

// Handle server error events (e.g. EADDRINUSE)
server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Error: Port ${config.port} is already in use.`);
    console.error(`👉 To resolve this:`);
    console.error(`   1. Either stop the process currently using port ${config.port}`);
    console.error(`   2. Or edit backend/.env and change PORT=${config.port} to another port (e.g. PORT=5001)\n`);
    process.exit(1);
  } else {
    console.error('Server encountered an error:', err);
  }
});

// Handle graceful shutdown
const handleShutdown = (signal: string) => {
  console.log(`\nReceived ${signal}. Shutting down HTTP server gracefully...`);
  server.close(() => {
    JsonStore.close().finally(() => {
      console.log('HTTP server closed. Exiting process.');
      process.exit(0);
    });
  });

  // Force close after 10s if hanging
  setTimeout(() => {
    console.error('Forcefully terminating server.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

export default server;
