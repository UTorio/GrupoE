import Phaser from 'phaser';

import { MenuScene } from './scenes/MenuScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { RunScene } from './scenes/RunScene.js';
import { TutorialScene } from './scenes/TutorialScene.js';
import { AjustesScene } from './scenes/AjustesScene.js';
const config = {
    type: Phaser.AUTO,      // WebGL if available; otherwise, Canvas

scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1200,
    height: 700
},
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 900 }
        }
    },
    scene: [MenuScene, PauseScene, RunScene, TutorialScene, AjustesScene]      // The first scene starts automatically
};

const game = new Phaser.Game(config);
