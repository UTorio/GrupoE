import Phaser from 'phaser';
import { createBackground } from '../utils/Background.js';
import { connectionManager } from '../managers/connectionManager.js';




export class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }
preload()
{
    this.load.audio('Main', '/assets/audio/Fairy_Lab_Run__Main.wav');
    this.load.image('FLR', 'img/FairyLabRunLogo.png');
    this.load.image('fondo', '/img/Fondo.png');
    this.load.audio('Click', '/assets/audio/Fairy_Lab_Run__Click.wav');
    this.load.audio('PasarR', '/assets/audio/Fairy_Lab_Run__PasarRaton.wav');
}



    create() {
        
            createBackground(this);
        this.add.image(600, 150, 'FLR')
        .setOrigin(0.5)
        .setScale(0.5);

      const width = this.scale.width;
const height = this.scale.height;


// Campo para introducir el nickname
this.nicknameInput = this.add.dom(
    width / 2,
    height * 0.18
).createFromHTML(`
    <input
        type="text"
        id="nickname"
        placeholder="Introduce tu nickname"
        maxlength="16"
        style="
            font-size: 20px;
            padding: 8px;
            width: 220px;
            text-align: center;
        "
    >
`);


const colors = {
    p1: { h: 190, s: 83, v: 76 },
    p2: { h: 10, s: 83, v: 76 }
};

this.playerColors = colors;

const createColorPanel = (player, x, name) => {

    const data = colors[player];

    // Título
    this.add.text(x, height * 0.25, name, {
        fontSize: '26px',
        color: '#ffffff'
    }).setOrigin(0.5);

    // Muestra del color
    const preview = this.add.rectangle(
        x,
        height * 0.35,
        65,
        65,
        hsvToHex(data.h, data.s, data.v)
    );

    preview.setStrokeStyle(2, 0xffffff);

    const sliders = [];

    // Actualizar muestra y gradientes
    const refresh = () => {

        const color = hsvToHex(data.h, data.s, data.v);

        preview.setFillStyle(color);

        sliders.forEach(slider => slider.redraw());
    };

    // HUE
    sliders.push(createHSVSlider(
        this, x, height * 0.48, 230,
        'H - Tono',
        0, 360, data.h,
        t => hsvToHex(t * 360, 100, 100),
        value => {
            data.h = value;
            refresh();
        }
    ));

    // SATURATION
    sliders.push(createHSVSlider(
        this, x, height * 0.59, 230,
        'S - Saturación',
        0, 100, data.s,
        t => hsvToHex(data.h, t * 100, data.v),
        value => {
            data.s = value;
            refresh();
        }
    ));

    // VALUE
    sliders.push(createHSVSlider(
        this, x, height * 0.70, 230,
        'V - Brillo',
        0, 100, data.v,
        t => hsvToHex(data.h, data.s, t * 100),
        value => {
            data.v = value;
            refresh();
        }
    ));

    refresh();
};

// Crear ambos paneles
createColorPanel('p1', width * 0.27, 'JUGADOR 1');
createColorPanel('p2', width * 0.73, 'JUGADOR 2');




// Local Play
const localBtn = this.add.text(width / 2, height * 0.35, 'Local Play', {
    fontSize: '32px',
    color: '#00ff00'
}).setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on('pointerover', () => {
        this.sound.play('PasarR', { volume: 0.5 });
        localBtn.setStyle({ color: '#ffff00' });
    })
    .on('pointerout', () => localBtn.setStyle({ color: '#00ff00' }))
    .on('pointerdown', () => {
    this.sound.play('Click', { volume: 0.1 });
    this.startGame();
    });

//online
const onlineBtn = this.add.text(width / 2, height * 0.425, 'Online', {
    fontSize: '32px',
    color: '#00ff00'
}).setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on('pointerover', () => {
        this.sound.play('PasarR', { volume: 0.5 });
        onlineBtn.setStyle({ color: '#ffff00' });
    })
    .on('pointerout', () => onlineBtn.setStyle({ color: '#00ff00' }))
    .on('pointerdown', () => {
        this.sound.play('Click', { volume: 0.1 });
        this.scene.start('OnlineScene');
    });



// Tutorial
const tutorialBtn = this.add.text(width / 2, height * 0.50, 'Tutorial', {
    fontSize: '32px',
    color: '#00ff00'
}).setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on('pointerover', () => {
        this.sound.play('PasarR', { volume: 0.5 });
        tutorialBtn.setStyle({ color: '#ffff00' });
    })
    .on('pointerout', () => tutorialBtn.setStyle({ color: '#00ff00' }))
    .on('pointerdown', () => {
    this.sound.play('Click', { volume: 0.1 });
    this.scene.start('TutorialScene');
    });

// Ajustes
const AjusBtn = this.add.text(width * 0.85, height * 0.90, 'Ajustes', {
    fontSize: '32px',
    color: '#000000'
}).setOrigin(0.5)
    .setInteractive({ useHandCursor: true })
    .on('pointerover', () => {
        this.sound.play('PasarR', { volume: 0.5 });
        AjusBtn.setStyle({ color: '#000000' });
    })
    .on('pointerout', () => AjusBtn.setStyle({ color: '#a7a7a7' }))
    .on('pointerdown', () => {
    this.sound.play('Click', { volume: 0.1 });
    this.scene.start('AjustesScene');
    });

// Música
this.backgroundMusic = this.sound.add('Main', {
    loop: true,
    volume: 0.5
});


if (!this.backgroundMusic.isPlaying) {
    this.backgroundMusic.play();
}
this.time.addEvent({
    delay: 500,
    loop: true,
    callback: () => {
        if (connectionManager.live) {
            this.connectionText.setText('Servidor: Conectado');
            this.connectionText.setColor('#00ff00');

            this.playersText.setText(
                `Jugadores conectados: ${connectionManager.connected}`
            );
        } else {
            this.connectionText.setText('Servidor: Desconectado');
            this.connectionText.setColor('#ff0000');

            this.playersText.setText('Jugadores conectados: --');
        }
    }
});    
}

    startGame()
    {
        const color1 = hsvToHex(
        this.playerColors.p1.h,
        this.playerColors.p1.s,
        this.playerColors.p1.v
    );

    const color2 = hsvToHex(
        this.playerColors.p2.h,
        this.playerColors.p2.s,
        this.playerColors.p2.v
    );

    this.backgroundMusic.stop();

    this.scene.start('RunScene', {
        player1Color: color1,
        player2Color: color2
    });
    }
}

function createHSVSlider(scene, x, y, width, label, min, max, initialValue, getColor, onChange) {

    const left = x - width / 2;

    scene.add.text(left, y - 25, label, {
        fontSize: '17px',
        color: '#ffffff'
    });

    const graphics = scene.add.graphics();

    const handle = scene.add.circle(left, y, 9, 0xffffff);
    handle.setStrokeStyle(2, 0x000000);

    const zone = scene.add.zone(x, y, width + 20, 35)
        .setInteractive({ useHandCursor: true });

    let value = initialValue;

    function redraw() {

        graphics.clear();

        const segments = 60;
        const segmentWidth = width / segments;

        for (let i = 0; i < segments; i++) {

            graphics.fillStyle(getColor(i / (segments - 1)), 1);

            graphics.fillRect(
                left + i * segmentWidth,
                y - 5,
                segmentWidth + 1,
                10
            );
        }

        const t = (value - min) / (max - min);

        handle.setPosition(left + t * width, y);
    }

    function update(pointer) {

        const t = Phaser.Math.Clamp(
            (pointer.x - left) / width,
            0,
            1
        );

        value = Math.round(min + t * (max - min));

        onChange(value);
        redraw();
    }

    zone.on('pointerdown', update);

    zone.on('pointermove', pointer => {
        if (pointer.isDown) update(pointer);
    });

    redraw();

    return { redraw };
}


function hsvToHex(h, s, v) {
    return Phaser.Display.Color.HSVToRGB(
        h / 360,
        s / 100,
        v / 100
    ).color;
}