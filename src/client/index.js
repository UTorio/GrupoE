import Phaser from 'phaser';

import { MenuScene } from './scenes/MenuScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { RunScene } from './scenes/RunScene.js';
import { TutorialScene } from './scenes/TutorialScene.js';
import { AjustesScene } from './scenes/AjustesScene.js';
import { OnlineScene } from './scenes/OnlineScene.js';
import {RunSceneOnline} from  './scenes/RunSceneOnline.js'

const config = {
    type: Phaser.AUTO,

    parent: document.body,

    dom: {
        createContainer: true
    },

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

    scene: [
        MenuScene,
        PauseScene,
        RunScene,
        TutorialScene,
        AjustesScene,
        OnlineScene,
        RunSceneOnline
    ]
};

const game = new Phaser.Game(config);