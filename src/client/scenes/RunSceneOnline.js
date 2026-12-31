
import Phaser from 'phaser';
import { Player } from '../entities/Player.js';
import { GameMap } from '../map/Map.js';
import { Yuliya } from '../entities/Yuliya.js';
import { HappyMeal } from '../entities/HappyMeal.js';
import { createBackground } from '../utils/Background.js';
import { connectionManager } from '../managers/connectionManager.js';
export class RunSceneOnline extends Phaser.Scene {


init(data) {

    this.roomCode = data.roomCode;
    this.sessionId = data.sessionId;
    this.playerNumber = data.playerNumber;

    this.player1Color = data.player1Color ?? 0x21A7C2;
    this.player2Color = data.player2Color ?? 0xC23C21;

}

   constructor() {
    super('RunSceneOnline');
}
    preload() {
    this.load.image('fondo', '/img/Fondo.png');
        //cargar audio
         this.load.audio('RaceStart', '/assets/audio/Fairy_Lab_Run__Race.wav');
    this.load.audio('Race', '/assets/audio/Fairy_Lab_Run__Race_loop.wav');
    this.load.audio('jump', '/assets/audio/Fairy_Lab_Run__Jump.wav');
    this.load.audio('onda', '/assets/audio/Fairy_Lab_Run__Onda.wav');
    this.load.audio('box', '/assets/audio/Fairy_Lab_Run__Item.wav');
    this.load.audio('Win', '/assets/audio/Fairy_Lab_Run__Victoria.wav');
    this.load.audio('Damage', '/assets/audio/Fairy_Lab_Run__Impacto.wav');
    this.load.audio('Yuli', '/assets/audio/Fairy_Lab_Run__Alas.wav');
    this.load.audio('Start', '/assets/audio/Fairy_Lab_Run__Countdown.wav');
    this.load.audio('Disparo', '/assets/audio/Fairy_Lab_Run__Disparo.wav');
    
    this.load.image('turbo', 'img/Powerups/Bebida.png');

    // Animación de correr: 6 fotogramas
    for (let i = 1; i <= 6; i++) {
        this.load.image(
            `walkrun${i}`,
            `img/walkrun/fotograma000${i}.png`
        );
    }

    // Animación de salto: 2 fotogramas
    for (let i = 1; i <= 2; i++) {
        this.load.image(
            `jump${i}`,
            `img/jump/fotograma000${i}.png`
        );
    }

    // Animación de muerte: 5 fotogramas
    for (let i = 0; i <= 4; i++) {
        this.load.image(
            `death${i}`,
            `img/Muerte/fotograma000${i}.png`
        );
    }
        // Animación de yuliya: 4 fotogramas
    for (let i = 0; i <= 3; i++) {
        this.load.image(
            `yuli${i}`,
            `img/hada sprites/fotograma000${i}.png`
        );
    }
}
    create() {
      
// Reiniciar estado de la partida
    this.gameFinished = false;
this.width = 10000
    // Reactivar físicas
    this.physics.resume();
     // Dimensiones del nivel
this.worldWidth = 3000;
this.worldHeight = 600;
      
this.createPlayerAnimations();
console.log('¿Walkrun 1?', this.textures.exists('walkrun1'));
console.log('¿Walkrun 6?', this.textures.exists('walkrun6'));
console.log('¿Jump 1?', this.textures.exists('jump1'));
console.log('¿Jump 2?', this.textures.exists('jump2'));
this.player1 = new Player(
    this,
    200,
    500,
    {
        up: 'UP',
        left: 'LEFT',
        right: 'RIGHT',
        down: 'DOWN',
        object: 'L'
    }, this.player1Color
);

// Jugador 2: WASD
this.player2 = new Player(
    this,
    400,
    500,
    {
        up: 'UP',
        left: 'LEFT',
        right: 'RIGHT',
        down: 'DOWN',
        object: 'L'
    },
    this.player2Color
);
this.players = [this.player1, this.player2];
// Identificar qué jugador controla este cliente
this.localPlayer = this.playerNumber === 1
    ? this.player1
    : this.player2;

// El otro jugador será controlado por la red
this.remotePlayer = this.playerNumber === 1
    ? this.player2
    : this.player1;

// El jugador remoto no debe moverse por las físicas locales
this.remotePlayer.sprite.body.setAllowGravity(false);
this.remotePlayer.sprite.body.moves = false;
this.remotePlayer.sprite.body.setVelocity(0, 0);

// Variables de conexión
this.ws = null;
this.wsJoined = false;
this.lastNetworkUpdate = 0;

// Conectar con el servidor
this.connectWebSocket();




// Crear mapa
this.map = new GameMap(
    this,
    [this.player1, this.player2]
);

this.map.create();
// Límites físicos del mundo
this.physics.world.setBounds(
    0, 0,
    this.map.width,
    this.map.height
);

this.cameras.main.setBounds(
    0, 0,
    this.map.width,
    this.map.height
);

// Suelo


this.enemy1 = new Yuliya(
    this,
    1000,
    300,
    { x: -1, y: 0 },
    {
        fireRate: 2000,
        projectileSpeed: 350,
        slowDuration: 2000,
        slowMultiplier: 0.5
    }
);
this.enemy2 = new Yuliya(
    this,
    2550,
    380,
    { x: 1, y: 0 },
    {
        fireRate: 2000,
        projectileSpeed: 350,
        slowDuration: 2000,
        slowMultiplier: 0.5
    }
);

// META
this.finish = this.add.rectangle(
    this.map.width - 100,
    500,
    20,
    360,
    0xffff00,
    0.3
);

// Salida

this.startWallX = 550;

this.startWall = this.add.rectangle(
    this.startWallX,
    this.map.height / 2,
    30,
    this.map.height,
    0xff0000,
    0.35
);

this.physics.add.existing(this.startWall, true);

// Colisión de ambos jugadores con la pared
this.players.forEach(player => {
    this.physics.add.collider(
        player.sprite,
        this.startWall
    );
});

// Cuenta atrás

this.countdownFinished = false;

this.countdownValue = 3;

// Texto de cuenta atrás
this.countdownText = this.add.text(
    this.cameras.main.centerX,
    150,
    '3',
    {
        fontSize: '110px',
        color: '#ffff00',
        fontStyle: 'bold',
        stroke: '#000000',
        strokeThickness: 10
    }
);

this.countdownText.setOrigin(0.5);
this.countdownText.setScrollFactor(0);
this.countdownText.setDepth(2000);

// Iniciar cuenta atrás
this.startCountdown();


// Cajas de objetos
this.HappyMeals = [

    new HappyMeal(this, 700, 400),
    new HappyMeal(this, 1400, 400),
    new HappyMeal(this, 2610, 510),
    new HappyMeal(this, 3500, 300)

];

// Comprobar llegada de los jugadores
this.players.forEach(player => {

    this.physics.add.overlap(
        player.sprite,
        this.finish,
        () => this.playerWins(player)
    );

});

this.physics.add.existing(this.finish, true);

// Colisión con el suelo


    // Colisiones entre todos los jugadores
    for (let i = 0; i < this.players.length; i++) {

        for (let j = i + 1; j < this.players.length; j++) {

            this.physics.add.collider(
                this.players[i].sprite,
                this.players[j].sprite
            );

        }

    }
    // Teclas para pausar
this.pauseKeys = this.input.keyboard.addKeys({
    escape: Phaser.Input.Keyboard.KeyCodes.ESC,
    p: Phaser.Input.Keyboard.KeyCodes.P
});

//música
 this.mainLoopS = this.sound.add('RaceStart', {
    loop: false,
    volume: 0.1
});
 this.mainLoop = this.sound.add('Race', {
    loop: true,
    volume: 1.0
});
this.Win = this.sound.add('Win', {
    loop: false,
    volume: 0.7
});
this.start = this.sound.add('Start', {
    loop: false,
    volume: 0.3
});
this.start.play();
this.start.once('complete', () => {
this.mainLoopS.play();
this.mainLoopS.once('complete', () => {
this.mainLoop.play();
})});
this.Win.once('complete', () => {
this.mainLoop.stop();
this.mainLoopS.stop();
});
this.start.play();
createBackground(this);
    }

connectWebSocket() {

    const protocol = window.location.protocol === 'https:'
        ? 'wss:'
        : 'ws:';

    // En desarrollo usamos el puerto 8080.
    // En un futuro despliegue utilizaremos el mismo dominio.
    const host = ['localhost', '127.0.0.1'].includes(window.location.hostname)
        ? `${window.location.hostname}:8080`
        : window.location.host;

    this.ws = new WebSocket(`${protocol}//${host}`);

    this.ws.onopen = () => {

        console.log('WebSocket conectado.');

        // Identificarse en la sala
        this.ws.send(JSON.stringify({
            type: 'join',
            roomCode: this.roomCode,
            sessionId: this.sessionId
        }));

    };

    this.ws.onmessage = (event) => {

        const data = JSON.parse(event.data);

        // Confirmación de entrada
        if (data.type === 'joined') {

            this.wsJoined = true;
            console.log('Conectado a la sala WebSocket.');

        }

        // Error del servidor
        if (data.type === 'error') {

            console.error('Error WebSocket:', data.message);

        }

        // Recibir movimiento del otro jugador
        if (data.type === 'position') {

            this.receivePlayerPosition(data);

        }
        if (data.type === 'knockback') {

    this.receiveKnockback(data);

}

    };

    this.ws.onclose = () => {

        this.wsJoined = false;
        console.log('WebSocket desconectado.');

    };

    this.ws.onerror = (error) => {

        console.error('Error en WebSocket:', error);

    };

    // Cerrar conexión al abandonar la escena
    this.events.once('shutdown', () => {

        if (this.ws) {
            this.ws.close();
        }

    });

}
sendPlayerPosition() {

    if (!this.ws || !this.wsJoined || this.ws.readyState !== WebSocket.OPEN) {
        return;
    }

    const sprite = this.localPlayer.sprite;

    const animation = sprite.anims.currentAnim?.key ?? null;

    this.ws.send(JSON.stringify({
        type: 'position',
        x: sprite.x,
        y: sprite.y,
        facing: this.localPlayer.facing,
        animation: animation
    }));

}
sendKnockback(forceX, forceY) {

    if (
        !this.ws ||
        !this.wsJoined ||
        this.ws.readyState !== WebSocket.OPEN
    ) {
        return;
    }

    this.ws.send(JSON.stringify({
        type: 'knockback',
        forceX: forceX,
        forceY: forceY
    }));

}
receivePlayerPosition(data) {

    // Ignorar nuestros propios mensajes
    if (data.sessionId === this.sessionId) {
        return;
    }

    const sprite = this.remotePlayer.sprite;

    // Actualizar posición del rival
    sprite.body.reset(data.x, data.y);

    // Actualizar dirección
    this.remotePlayer.facing = data.facing;
    sprite.setFlipX(data.facing === -1);

    // Actualizar animación
    if (
        data.animation &&
        this.anims.exists(data.animation)
    ) {

        if (sprite.anims.currentAnim?.key !== data.animation) {
            sprite.anims.play(data.animation, true);
        }

    }

}
receiveKnockback(data) {

    // Aplicar el empujón a nuestro propio personaje
    this.localPlayer.applyKnockback(
        data.forceX,
        data.forceY
    );

}



update() {

    if (!connectionManager.live){
        this.physics.pause();
    } else{
        this.physics.resume();
    }

    if (this.gameFinished) return;

    // Comprobar si se quiere pausar
    if (
        Phaser.Input.Keyboard.JustDown(this.pauseKeys.escape) ||
        Phaser.Input.Keyboard.JustDown(this.pauseKeys.p)
    ) {
        this.sound.pauseAll();
        this.scene.launch('PauseScene');
        this.scene.bringToTop('PauseScene');
        this.scene.pause();
        return;
    }
    
// Posiciones de los jugadores
const p1 = this.player1.sprite;
const p2 = this.player2.sprite;

// Centro entre ambos jugadores
const centerX = (p1.x + p2.x) / 2;

// Distancia horizontal
const distance = Math.abs(p1.x - p2.x);

// Zoom según la distancia
const minZoom = 0.35;
const maxZoom = 1;

const zoom = Phaser.Math.Clamp(
    1000 / (distance + 400),
    minZoom,
    maxZoom
);


// Aplicar zoom
this.cameras.main.setZoom(zoom);

// Centrar cámara con desplazamiento

// Desplazar el encuadre vertical según el zoom
const verticalOffset = (1 - zoom) * 600;

this.cameras.main.centerOn(
    centerX + 0,
    0-1000 + verticalOffset
);
// Actualizar jugadores
// Actualizar únicamente nuestro jugador
this.localPlayer.update();

// Enviar su posición al servidor 20 veces por segundo
if (this.time.now - this.lastNetworkUpdate >= 50) {

    this.sendPlayerPosition();

    this.lastNetworkUpdate = this.time.now;

}

    }

    playerWins(player) {
        
    // Evitar que se active varias veces
    if (this.gameFinished) return;

    this.gameFinished = true;

    // Identificar ganador
    const winner = player === this.player1
        ? 'JUGADOR 1'
        : 'JUGADOR 2';
this.Win.play();
    // Mostrar mensaje
    const text = this.add.text(
        this.cameras.main.centerX,
        this.cameras.main.centerY,
        winner + ' HA GANADO!',
        {
            fontSize: '48px',
            color: '#ffff00',
            fontStyle: 'bold',
            backgroundColor: '#000000',
            padding: {
                x: 20,
                y: 15
            }
        }
    );

    text.setOrigin(0.5);
    text.setScrollFactor(0);
    text.setDepth(1000);

    // Detener físicas
    this.physics.pause();

    // Volver al menú después de 3 segundos
    this.time.delayedCall(3000, () => {

        this.scene.start('MenuScene');

    });

}


createPlayerAnimations() {

    // Correr
    this.anims.create({
        key: 'player-walk',
        frames: [
            { key: 'walkrun1' },
            { key: 'walkrun2' },
            { key: 'walkrun3' },
            { key: 'walkrun4' },
            { key: 'walkrun5' },
            { key: 'walkrun6' }
        ],
        frameRate: 10,
        repeat: -1
    });

    // Saltar
    this.anims.create({
        key: 'player-jump',
        frames: [
            { key: 'jump1' },
            { key: 'jump2' }
        ],
        frameRate: 8,
        repeat: -1
    });

    // Morir
    this.anims.create({
        key: 'player-death',
        frames: [
            { key: 'death0' },
            { key: 'death1' },
            { key: 'death2' },
            { key: 'death3' },
            { key: 'death4' }
        ],
        frameRate: 8,
        repeat: 0
    });
//enemigo
    this.anims.create({
        key: 'yuli',
        frames: [
            { key: 'yuli0' },
            { key: 'yuli1' },
            { key: 'yuli2' },
            { key: 'yuli3' }
        ],
        frameRate: 16,
        repeat: 1000000
    });


}

startCountdown() {

    this.countdownValue = 3;

    this.countdownText.setText('3');

    this.countdownTimer = this.time.addEvent({

        delay: 1250,

        repeat: 3,

        callback: () => {

            this.countdownValue--;

            if (this.countdownValue > 0) {

                this.countdownText.setText(
                    this.countdownValue.toString()
                );

            } else {

                // ¡COMIENZA LA CARRERA!

                this.countdownText.setText('¡YA!');

                // Destruir la pared
                this.startWall.destroy();

                this.countdownFinished = true;

                // Desaparecer el texto después de un instante
                this.time.delayedCall(500, () => {

                    this.countdownText.destroy();

                });

            }

        },

        callbackScope: this

    });

}

}
