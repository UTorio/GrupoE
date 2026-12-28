
import express from 'express';

export function createRoomRouter(roomController) {

    const router = express.Router();

    // Crear sala
    router.post('/', roomController.create);

    // Unirse a una sala
    router.post('/:code/join', roomController.join);

    // Consultar sala
    router.get('/:code', roomController.get);

    return router;
}
