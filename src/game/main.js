import { Boot } from './scenes/Boot';
import { Game } from './scenes/Game';
import { GameOver } from './scenes/GameOver';
import { MainMenu } from './scenes/MainMenu';
import Phaser from 'phaser';
import { Preloader } from './scenes/Preloader';
import { DestinationDialogue } from './scenes/Destinationdialogue';
import { CampusMap } from './scenes/CampusMap'; // we added a new scene Campus Map  
import {Avatar} from './entities/Avatar';
import '../components/LevelsPage.css';
import { PredicamentScene } from './scenes/PredicamentScene';
import {PickingChoicesScene} from './scenes/PickingChoicesScene';
import { AvatarPreviewScene } from './scenes/AvatarPreviewScene';
import { LevelIntroScene } from './scenes/LevelIntroScene';
import { CrosswordScene } from './scenes/CrosswordScene';
import {ScoreScene} from './scenes/ScoreScene';

import { MatchingScene } from './scenes/MatchingScene';
import { PauseMenuScene } from './scenes/PauseMenuScene';
import { CategoriesQuizScene } from './scenes/CategoriesQuizScene';
import { GraduateScene } from './scenes/GraduationScene';


// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config = {
    type: Phaser.AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#10175E',
    scale: {
        mode: Phaser.Scale.RESIZE, // scales the whole game up/down to fit its container
        autoCenter: Phaser.Scale.CENTER_BOTH // keeps it centered while doing so
    },
    scene: [
        Boot,
        Preloader,
        MainMenu,
        Game,
        GameOver,
        MatchingScene,
        PredicamentScene,
        PickingChoicesScene,
        DestinationDialogue,
        CampusMap, 
        AvatarPreviewScene,
        LevelIntroScene,
        CrosswordScene, 
        ScoreScene,
        PauseMenuScene,
        CategoriesQuizScene,
        GraduateScene,
    ],
    entities:[Avatar]
};

const StartGame = (parent) => {

    return new Phaser.Game({ ...config, parent });

}

export default StartGame;
