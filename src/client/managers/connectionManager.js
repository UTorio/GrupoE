export class ConnectionManager{
    constructor(){
        this.connected = 1;
        this.sessionId = `session-${Date.now()}`;

        setInterval(() => this.checkConnection, 2000);
    }

    async checkConnection(){
        const response = await fetch('/api/connected', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({sessionId: this.sessionId})
        });
        const data = await response.json();
        this.connected = data.connected;
    }
}