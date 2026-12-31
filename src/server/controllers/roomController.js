
export function createRoomController(roomService) {

    // Crear una sala
    function create(req, res) {

        const { sessionId, nickname } = req.body;

        if (!sessionId || !nickname) {
            return res.status(400).json({
                error: 'Faltan el sessionId o el nickname'
            });
        }

        const room = roomService.createRoom(sessionId, nickname);

        res.status(201).json(room);
    }

    // Unirse a una sala
    function join(req, res) {

        const { sessionId, nickname } = req.body;
        const { code } = req.params;

        if (!sessionId || !nickname) {
            return res.status(400).json({
                error: 'Faltan el sessionId o el nickname'
            });
        }

        const result = roomService.joinRoom(
            code,
            sessionId,
            nickname
        );

        if (result.error) {
            return res.status(400).json(result);
        }

        res.json(result);
    }

    // Consultar una sala
    function get(req, res) {

        const room = roomService.getRoom(req.params.code);

        if (!room) {
            return res.status(404).json({
                error: 'La sala no existe'
            });
        }

        res.json(room);
    }
// Iniciar una partida
function start(req, res) {

    const { code } = req.params;
    const { sessionId } = req.body;

    if (!sessionId) {
        return res.status(400).json({
            error: 'Falta el sessionId'
        });
    }

    const result = roomService.startRoom(code, sessionId);

    if (result.error) {
        return res.status(400).json(result);
    }

    res.json(result);
}
    // PUT: actualizar nickname
    function update(req, res) {

        const { nickname } = req.body;
        const { code, sessionId } = req.params;

        if (!nickname || !nickname.trim()) {
            return res.status(400).json({
                error: 'El nickname no puede estar vacío'
            });
        }

        const result = roomService.updatePlayer(
            code,
            sessionId,
            nickname.trim()
        );

        if (result.error) {
            return res.status(404).json(result);
        }

        res.json(result);
    }

    // DELETE: abandonar una sala
    function remove(req, res) {

        const { code, sessionId } = req.params;

        const result = roomService.removePlayer(code, sessionId);

        if (result.error) {
            return res.status(404).json(result);
        }

        res.json(result);
    }

    return {
        create,
        join,
        get,
        update,
        remove,
        start
    };
}
