import express from 'express';
import path from 'path';

import { createServer } from 'http';
import { WebSocketServer } from 'ws';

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
// Servidor WebSocket asociado al servidor HTTP
const wss = new WebSocketServer({ server });

// Clientes conectados a cada sala
const roomConnections = new Map();

wss.on('connection', (ws) => {

    console.log('Nuevo cliente WebSocket conectado.');

    // Datos de este cliente
    ws.roomCode = null;
    ws.sessionId = null;

    ws.on('message', (message) => {

        try {

            const data = JSON.parse(message.toString());

            // Unirse a una sala WebSocket
            if (data.type === 'join') {

                const room = roomService.getRoom(data.roomCode);

                if (!room || !room.started) {
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: 'La sala no existe o no ha comenzado.'
                    }));
                    return;
                }

                const player = room.players.find(
                    player => player.sessionId === data.sessionId
                );

                if (!player) {
                    ws.send(JSON.stringify({
                        type: 'error',
                        message: 'No perteneces a esta sala.'
                    }));
                    return;
                }

                ws.roomCode = room.code;
                ws.sessionId = data.sessionId;

                if (!roomConnections.has(room.code)) {
                    roomConnections.set(room.code, new Set());
                }

                roomConnections.get(room.code).add(ws);

                console.log(
                    'Cliente unido por WebSocket:',
                    player.nickname,
                    room.code
                );

                ws.send(JSON.stringify({
                    type: 'joined',
                    sessionId: data.sessionId
                }));

                return;
            }

            // Recibir y distribuir la posición del jugador
            if (data.type === 'position') {

                if (!ws.roomCode || !ws.sessionId) {
                    return;
                }

                const room = roomService.getRoom(ws.roomCode);

                if (!room) {
                    return;
                }

                // Comprobar que los valores son válidos
                const validPosition =
                    Number.isFinite(data.x) &&
                    Number.isFinite(data.y) &&
                    Number.isFinite(data.facing);

                if (!validPosition) {
                    return;
                }

                const connections = roomConnections.get(ws.roomCode);

                if (!connections) {
                    return;
                }

                const update = JSON.stringify({
                    type: 'position',
                    sessionId: ws.sessionId,
                    x: data.x,
                    y: data.y,
                    facing: data.facing,
                    animation: data.animation
                });

                // Enviar el movimiento a los demás jugadores
                connections.forEach(client => {

                    if (
                        client !== ws &&
                        client.readyState === 1
                    ) {
                        client.send(update);
                    }

                });
            }
            // Sincronizar empujones
if (data.type === 'knockback') {

    if (!ws.roomCode || !ws.sessionId) {
        return;
    }

    if (
        !Number.isFinite(data.forceX) ||
        !Number.isFinite(data.forceY)
    ) {
        return;
    }

    const connections = roomConnections.get(ws.roomCode);

    if (!connections) {
        return;
    }

    const update = JSON.stringify({
        type: 'knockback',
        forceX: data.forceX,
        forceY: data.forceY
    });

    connections.forEach(client => {

        if (
            client !== ws &&
            client.readyState === 1
        ) {
            client.send(update);
        }

    });

}

        } catch (error) {
            console.error('Error procesando mensaje WebSocket:', error);
        }

    });

    ws.on('close', () => {

        if (!ws.roomCode) return;

        const connections = roomConnections.get(ws.roomCode);

        if (connections) {

            connections.delete(ws);

            if (connections.size === 0) {
                roomConnections.delete(ws.roomCode);
            }

        }

        console.log('Cliente WebSocket desconectado:', ws.sessionId);

    });

    ws.on('error', (error) => {
        console.error('Error WebSocket:', error);
    });

});

const PORT = process.env.PORT || 8080;

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log('WebSocket preparado.');
});
