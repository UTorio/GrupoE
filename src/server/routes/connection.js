import express from 'express';

export function createConnectionRouter(connectionController) {

    const router = express.Router();

    router.post('/', connectionController.heartbeat);

    return router;
}