
import express from 'express';

export function createRoomRouter(roomController) {

    const router = express.Router();

    // Crear sala
    router.post('/', roomController.create);

    // Unirse a una sala
    router.post('/:code/join', roomController.join);

    // Actualizar nickname
    router.put('/:code/players/:sessionId', roomController.update);

    // Abandonar sala
    router.delete('/:code/players/:sessionId', roomController.remove);

    // Consultar sala
    router.get('/:code', roomController.get);

    // Iniciar partida
router.post('/:code/start', roomController.start);

    return router;
}

