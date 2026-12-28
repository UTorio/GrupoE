import express from 'express';
import path from 'path';

import {createServer}  from 'http';
//aqui falta algo

import {createConnectionServices} from './services/connectionServices.js';
import {createConnectionController} from './controllers/connectionController.js';
import {createConnectionRouter} from './routes/connection.js';
import { createTimeController } from './controllers/timeController.js';
import { createTimeRoutes } from './routes/time.js';
import { createRoomServices } from './services/roomServices.js';
import { createRoomController } from './controllers/roomController.js';
import { createRoomRouter } from './routes/room.js';

const connectionService = createConnectionServices();
const connectionController = createConnectionController(connectionService);
const connectionRoutes = createConnectionRouter(connectionController);

const timeController = createTimeController();
const timeRoutes = createTimeRoutes(timeController);

const roomService = createRoomServices();
const roomController = createRoomController(roomService);
const roomRoutes = createRoomRouter(roomController);

// Instance of Express application
const app = express();

// Middleware for parsing JSON
app.use(express.json());
app.set('json spaces', 2);

// Serve the static files of the game (dist/)
app.use(express.static(path.join(import.meta.dirname, '..', '..', 'dist')));

app.use('/api/connected', connectionRoutes)
app.use('/api/time', timeRoutes);
app.use('/api/rooms', roomRoutes);
// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const server = createServer(app);
//por aqui hay q cambiar algo tmb

server.listen(8080, () => {
  console.log('Server running on http://localhost:8080');
});
