export class ConnectionManager {
    constructor() {
        this.connected = 1;
        this.live = true;
        this.sessionId = `session-${Date.now()}`;
        this.nickname = '';

        // El modo local no necesita comprobar ningún servidor.
        this.localMode = true;

        setInterval(() => {
            if (!this.localMode) {
                this.checkConnection();
            }
        }, 2000);
    }

    async checkConnection() {
        if (this.localMode) return;

        try {
            const response = await fetch('/api/connected', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sessionId: this.sessionId
                })
            });

            if (!response.ok) {
                throw new Error('Servidor no disponible');
            }

            const data = await response.json();

            this.connected = data.connected;
            this.live = true;

        } catch (error) {
            this.connected = 0;
            this.live = false;
        }
    }

    setNickname(nickname) {
        this.nickname = nickname;
    }

    setLocalMode(local) {
        this.localMode = local;

        if (local) {
            this.connected = 1;
            this.live = true;
        }
    }
}

export const connectionManager = new ConnectionManager();