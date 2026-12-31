
import Phaser from 'phaser';
import { createBackground } from '../utils/Background.js';
import { connectionManager } from '../managers/connectionManager.js';

export class OnlineScene extends Phaser.Scene {

    constructor() {
        super('OnlineScene');
    }

    create() {

        createBackground(this);

        const width = this.scale.width;
        const height = this.scale.height;

        this.currentRoom = null;

        // Título
        this.add.text(width / 2, height * 0.12, 'MODO ONLINE', {
            fontSize: '42px',
            color: '#ffffff'
        }).setOrigin(0.5);

   // Campo de nickname
this.nicknameInput = this.add.dom(
    width / 2,
    height * 0.25
).createFromHTML(`
    <input
        id="nickname"
        type="text"
        maxlength="16"
        placeholder="Tu nickname"
        style="font-size: 20px; padding: 8px; width: 220px; text-align: center;"
    >
`);

const nicknameElement = this.nicknameInput.node.querySelector('#nickname');

nicknameElement.addEventListener('pointerdown', (event) => {
    event.stopPropagation();
    nicknameElement.focus();
});

console.log('Input:', nicknameElement);
console.log('DOM container:', this.game.domContainer);
console.log('Active element:', document.activeElement);
// Campo de código de sala
this.codeInput = this.add.dom(
    width / 2,
    height * 0.55
).createFromHTML(`
    <input
        id="room-code"
        type="text"
        maxlength="5"
        placeholder="Código de sala"
        style="font-size: 20px; padding: 8px; width: 220px; text-align: center;"
    >
`);

const codeElement = this.codeInput.node.querySelector('#room-code');

codeElement.addEventListener('pointerdown', (event) => {
    event.stopPropagation();
    codeElement.focus();
});
        // Mensajes
        this.messageText = this.add.text(
            width / 2,
            height * 0.68,
            '',
            {
                fontSize: '20px',
                color: '#ffffff',
                align: 'center'
            }
        ).setOrigin(0.5);

        // Información de la sala
        this.roomCodeText = this.add.text(
            width / 2,
            height * 0.30,
            '',
            {
                fontSize: '28px',
                color: '#ffff00'
            }
        ).setOrigin(0.5).setVisible(false);

        this.playersText = this.add.text(
            width / 2,
            height * 0.43,
            '',
            {
                fontSize: '20px',
                color: '#ffffff',
                align: 'center'
            }
        ).setOrigin(0.5).setVisible(false);
        // Botón para iniciar la partida
this.startButton = this.add.text(
    width / 2,
    height * 0.56,
    'INICIAR PARTIDA',
    {
        fontSize: '32px',
        color: '#00ff00',
        fontStyle: 'bold'
    }
)
.setOrigin(0.5)
.setInteractive({ useHandCursor: true })
.setVisible(false);

this.startButton.on('pointerover', () => {
    this.startButton.setStyle({ color: '#ffff00' });
});

this.startButton.on('pointerout', () => {
    this.startButton.setStyle({ color: '#00ff00' });
});

this.startButton.on('pointerdown', () => {
    this.requestStartGame();
});

// Evitar iniciar varias veces la misma partida
this.startingOnlineGame = false;

        // Estado de conexión: solo visible dentro de una sala
this.connectionText = this.add.text(20, 20, 'Comprobando servidor...', {
    fontSize: '18px',
    color: '#ffff00'
});
this.time.addEvent({
    delay: 2000,
    loop: true,
    callback: () => {
        if (connectionManager.live) {
            this.connectionText
                .setText('Servidor: Conectado')
                .setColor('#00ff00');
        } else {
            this.connectionText
                .setText('Servidor: Desconectado')
                .setColor('#ff0000');
        }
    }
});
        // Crear sala
        this.createButton = this.add.text(
            width / 2,
            height * 0.38,
            'Crear sala',
            {
                fontSize: '32px',
                color: '#00ff00'
            }
        ).setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.createButton.on('pointerover', () => {
            this.createButton.setStyle({ color: '#ffff00' });
        });

        this.createButton.on('pointerout', () => {
            this.createButton.setStyle({ color: '#00ff00' });
        });

        this.createButton.on('pointerdown', () => {
            this.createRoom();
        });

        // Unirse a sala
        this.joinButton = this.add.text(
            width / 2,
            height * 0.62,
            'Unirse a sala',
            {
                fontSize: '32px',
                color: '#00ff00'
            }
        ).setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.joinButton.on('pointerover', () => {
            this.joinButton.setStyle({ color: '#ffff00' });
        });

        this.joinButton.on('pointerout', () => {
            this.joinButton.setStyle({ color: '#00ff00' });
        });

        this.joinButton.on('pointerdown', () => {
            this.joinRoom();
        });

        // Volver al menú
        this.backButton = this.add.text(
            width * 0.12,
            height * 0.90,
            'Volver',
            {
                fontSize: '26px',
                color: '#ffffff'
            }
        ).setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.backButton.on('pointerdown', () => {
    this.leaveRoom();
});

        // Actualizar información de la sala
        this.time.addEvent({
            delay: 2000,
            loop: true,
            callback: () => {
                if (this.currentRoom) {
                    this.updateRoom();
                }
            }
        });
    }

    // Crear una sala
    async createRoom() {

        const nickname = this.nicknameInput.node
            .querySelector('#nickname').value.trim();

        if (!nickname) {
            this.messageText.setText('Introduce un nickname.');
            return;
        }

        this.messageText.setText('Creando sala...');

        try {

            const response = await fetch('/api/rooms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sessionId: connectionManager.sessionId,
                    nickname: nickname
                })
            });

            const data = await response.json();

            if (!response.ok) {
                this.messageText.setText(data.error);
                return;
            }

            this.enterRoom(data);

        } catch (error) {
            this.messageText.setText('No se pudo conectar con el servidor.');
            console.error(error);
        }
    }

    // Unirse a una sala
    async joinRoom() {

        const nickname = this.nicknameInput.node
            .querySelector('#nickname').value.trim();

        const code = this.codeInput.node
            .querySelector('#room-code').value.trim().toUpperCase();

        if (!nickname || !code) {
            this.messageText.setText('Introduce tu nickname y el código.');
            return;
        }

        this.messageText.setText('Buscando sala...');

        try {

            const response = await fetch(
                `/api/rooms/${code}/join`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        sessionId: connectionManager.sessionId,
                        nickname: nickname
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                this.messageText.setText(data.error);
                return;
            }

            this.enterRoom(data);

        } catch (error) {
            this.messageText.setText('No se pudo conectar con el servidor.');
            console.error(error);
        }
    }

    // Mostrar la sala
    enterRoom(room) {

        this.currentRoom = room;

        this.nicknameInput.setVisible(false);
        this.codeInput.setVisible(false);

        this.createButton.setVisible(false);
        this.joinButton.setVisible(false);

        this.messageText.setText('Sala creada correctamente.');

        this.roomCodeText
            .setText(`Código: ${room.code}`)
            .setVisible(true);

        this.playersText.setVisible(true);


        this.showPlayers(room);

        this.updateRoom();
    }


   // Mostrar los jugadores
showPlayers(room) {

    const players = room.players
        .map(player => player.nickname)
        .join('\n');

    this.playersText.setText(
        `Jugadores (${room.players.length}/2):\n${players}`
    );

    // Solo el anfitrión puede iniciar
    const isHost =
        room.hostSessionId === connectionManager.sessionId;

    // Solo se puede iniciar cuando hay dos jugadores
    const canStart =
        isHost &&
        room.players.length === 2 &&
        !room.started;

    if (canStart) {
        this.startButton.setVisible(true);
    } else {
        this.startButton.setVisible(false);
    }
}

    // Consultar periódicamente la sala
    async updateRoom() {

        try {

            const response = await fetch(
                `/api/rooms/${this.currentRoom.code}`
            );

            if (!response.ok) {
                this.messageText.setText('La sala ya no existe.');
                return;
            }

            const room = await response.json();

            this.currentRoom = room;

            this.showPlayers(room);
            // Si el servidor ha iniciado la partida,
// este cliente también debe entrar.
if (room.started) {
    this.startOnlineGame(room);
    return;
}

            if (connectionManager.live) {
                this.connectionText
                    .setText('Servidor: Conectado')
                    .setColor('#00ff00');
            } else {
                this.connectionText
                    .setText('Servidor: Desconectado')
                    .setColor('#ff0000');
            }

        } catch (error) {
            this.connectionText
                .setText('Servidor: Desconectado')
                .setColor('#ff0000');
        }
    }
// Solicitar al servidor que inicie la partida
async requestStartGame() {

    if (!this.currentRoom || this.startingOnlineGame) {
        return;
    }

    this.messageText.setText('Iniciando partida...');

    try {

        const response = await fetch(
            `/api/rooms/${this.currentRoom.code}/start`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    sessionId: connectionManager.sessionId
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            this.messageText.setText(data.error);
            return;
        }

        this.currentRoom = data;

        // El anfitrión también puede entrar directamente
        this.startOnlineGame(data);

    } catch (error) {

        this.messageText.setText(
            'No se pudo iniciar la partida.'
        );

        console.error(error);
    }
}



    async leaveRoom() {

    if (this.currentRoom) {

        try {
            const response = await fetch(
                `/api/rooms/${this.currentRoom.code}/players/${connectionManager.sessionId}`,
                {
                    method: 'DELETE'
                }
            );

            if (!response.ok) {
                console.error('No se pudo abandonar la sala.');
            }

        } catch (error) {
            console.error('Error al abandonar la sala:', error);
        }
    }

    this.scene.start('MenuScene');
}
// Entrar en la partida online
startOnlineGame(room) {

    // Evitar cambios de escena repetidos
    if (this.startingOnlineGame) {
        return;
    }

    const playerIndex = room.players.findIndex(
        player => player.sessionId === connectionManager.sessionId
    );

    // Comprobar que seguimos perteneciendo a la sala
    if (playerIndex === -1) {
        return;
    }

    this.startingOnlineGame = true;

    const playerNumber = playerIndex + 1;

    console.log('Iniciando partida online');
    console.log('Jugador asignado:', playerNumber);

    this.scene.start('RunSceneOnline', {
        roomCode: room.code,
        sessionId: connectionManager.sessionId,
        playerNumber: playerNumber
    });
}
}
