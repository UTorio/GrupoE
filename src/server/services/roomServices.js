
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
    hostSessionId: sessionId,
    started: false,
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
        if (room.started) {
    return { error: 'La partida ya ha comenzado' };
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
    // Iniciar una partida
function startRoom(code, sessionId) {

    const room = rooms.get(code.toUpperCase());

    if (!room) {
        return { error: 'La sala no existe' };
    }

    if (room.hostSessionId !== sessionId) {
        return { error: 'Solo el anfitrión puede iniciar la partida' };
    }

    if (room.players.length !== 2) {
        return { error: 'Se necesitan dos jugadores para empezar' };
    }

    if (room.started) {
        return { error: 'La partida ya ha comenzado' };
    }

    room.started = true;

    console.log('Partida iniciada:', code);

    return room;
}

    // PUT: actualizar el nickname de un jugador
    function updatePlayer(code, sessionId, nickname) {

        const room = rooms.get(code.toUpperCase());

        if (!room) {
            return { error: 'La sala no existe' };
        }

        const player = room.players.find(
            player => player.sessionId === sessionId
        );

        if (!player) {
            return { error: 'El jugador no está en esta sala' };
        }

        player.nickname = nickname;

        console.log('Nickname actualizado:', nickname);

        return room;
    }

    // DELETE: abandonar una sala
    function removePlayer(code, sessionId) {

        const room = rooms.get(code.toUpperCase());

        if (!room) {
            return { error: 'La sala no existe' };
        }

        const playerIndex = room.players.findIndex(
            player => player.sessionId === sessionId
        );

        if (playerIndex === -1) {
            return { error: 'El jugador no está en esta sala' };
        }

        const nickname = room.players[playerIndex].nickname;

        room.players.splice(playerIndex, 1);

        console.log('Jugador abandonó la sala:', nickname);

        // Si no quedan jugadores, eliminar la sala
        if (room.players.length === 0) {
            rooms.delete(code.toUpperCase());

            console.log('Sala eliminada:', code);

            return {
                message: 'Jugador eliminado y sala eliminada'
            };
        }

        return room;
    }

    return {
        createRoom,
        joinRoom,
        getRoom,
        updatePlayer,
        removePlayer,
        startRoom
    };
}
