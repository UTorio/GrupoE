
export function createRoomServices() {

    // Todas las salas activas
    const rooms = new Map();

    // Generar un código aleatorio de 5 caracteres
    function generateCode() {
        const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

        let code;

        do {
            code = '';

            for (let i = 0; i < 5; i++) {
                code += characters.charAt(
                    Math.floor(Math.random() * characters.length)
                );
            }

        } while (rooms.has(code));

        return code;
    }

    // Crear una sala
    function createRoom(sessionId, nickname) {

        const code = generateCode();

        const room = {
            code: code,
            players: [
                {
                    sessionId: sessionId,
                    nickname: nickname
                }
            ]
        };

        rooms.set(code, room);

        console.log('Sala creada:', code);

        return room;
    }

    // Unirse a una sala
    function joinRoom(code, sessionId, nickname) {

        const room = rooms.get(code.toUpperCase());

        if (!room) {
            return { error: 'La sala no existe' };
        }

        if (room.players.length >= 2) {
            return { error: 'La sala está llena' };
        }

        room.players.push({
            sessionId: sessionId,
            nickname: nickname
        });

        console.log('Jugador unido a la sala:', code);

        return room;
    }

    // Consultar una sala
    function getRoom(code) {
        return rooms.get(code.toUpperCase()) || null;
    }

    return {
        createRoom,
        joinRoom,
        getRoom
    };
}
