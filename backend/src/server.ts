import './config/env.config';
import { JsonStore } from './utils/json-store';

// Load the data (from MongoDB when MONGODB_URI is set) before any model or route is used.
JsonStore.init()
  .then(() => import('./http-server'))
  .catch((err) => {
    console.error('Could not start: data store failed to load.', err);
    process.exit(1);
  });
