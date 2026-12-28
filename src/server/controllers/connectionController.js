export function createConnectionController(connectionService) {

    function heartbeat(req, res) {

        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json({
                error: 'Falta sessionId'
            });
        }

        const connected = connectionService.updateConnection(sessionId);

        console.log('Cliente conectado:', sessionId);

        res.json({ connected });
    }

    return { heartbeat };
}