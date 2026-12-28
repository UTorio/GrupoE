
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

        // Título
        this.add.text(width / 2, height * 0.18, 'MODO ONLINE', {
            fontSize: '42px',
            color: '#ffffff'
        }).setOrigin(0.5);
        
        this.connectionText = this.add.text(20, 20, 'Servidor: Conectado', {
    fontSize: '18px',
    color: '#00ff00'
});

this.playersText = this.add.text(20, 45, 'Jugadores conectados: 0', {
    fontSize: '18px',
    color: '#ffffff'
});

this.connectionText.setVisible(false);
this.playersText.setVisible(false);
        // Crear sala
        const createButton = this.add.text(
            width / 2,
            height * 0.40,
            'Crear sala',
            {
                fontSize: '32px',
                color: '#00ff00'
            }
        ).setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        createButton.on('pointerover', () => {
            createButton.setStyle({ color: '#ffff00' });
        });

        createButton.on('pointerout', () => {
            createButton.setStyle({ color: '#00ff00' });
        });

        createButton.on('pointerdown', () => {
            console.log('Crear sala');
        });

        // Unirse a sala
        const joinButton = this.add.text(
            width / 2,
            height * 0.55,
            'Unirse a sala',
            {
                fontSize: '32px',
                color: '#00ff00'
            }
        ).setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        joinButton.on('pointerover', () => {
            joinButton.setStyle({ color: '#ffff00' });
        });

        joinButton.on('pointerout', () => {
            joinButton.setStyle({ color: '#00ff00' });
        });

        joinButton.on('pointerdown', () => {
            console.log('Unirse a sala');
        });

        // Volver al menú
        const backButton = this.add.text(
            width * 0.12,
            height * 0.90,
            'Volver',
            {
                fontSize: '26px',
                color: '#ffffff'
            }
        ).setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        backButton.on('pointerdown', () => {
            this.scene.start('MenuScene');
        });
    }
}
