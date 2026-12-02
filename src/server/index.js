import express from 'express';
import path from 'path';

import {createConnectionServices} from './services/connectionServices.js';
import {createConnectionController} from './controllers/connectionController.js';
import {createConnectionRouter} from './routes/connection.js';
import { createTimeController } from './controllers/timeController.js';
import { createTimeRoutes } from './routes/time.js';

const connectionService = createConnectionServices();
const connectionController = createConnectionController(connectionService);
const connectionRoutes = createConnectionRouter(connectionController);

const timeController = createTimeController();
const timeRoutes = createTimeRoutes(timeController);

// Instance of Express application
const app = express();

// Middleware for parsing JSON
app.use(express.json());
app.set('json spaces', 2);

// Serve the static files of the game (dist/)
app.use(express.static(path.join(import.meta.dirname, '..', '..', 'dist')));

app.use('/api/connected', connectionRoutes)
app.use('/api/time', timeRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(8080, () => {
  console.log('Server running on http://localhost:8080');
});
