export function createConnectionServices() {

    const connectedUsers = new Map();

    function updateConnection(sessionId) {

        const now = Date.now();

        connectedUsers.set(sessionId, now);

        return connectedUsers.size;
    }

    function removeInactiveUsers() {

        const now = Date.now();

        connectedUsers.forEach((lastSeen, sessionId) => {

            if (now - lastSeen > 10000) {
                connectedUsers.delete(sessionId);
                console.log('Cliente desconectado:', sessionId);
            }

        });
    }

    setInterval(removeInactiveUsers, 2000);

    return { updateConnection };
}