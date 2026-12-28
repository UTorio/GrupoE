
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

    return {
        create,
        join,
        get
    };
}
