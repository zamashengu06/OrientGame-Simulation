import { Scene } from 'phaser';
import { gameState } from '../gameState';
import { EventBus } from '../EventBus';
import { soundManager } from '../SoundManager';
import { getAllScenarioKeysOrdered, getScenarioKeysForLevel } from '../../data/ScenariosData';


export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        //  We loaded this image in our Boot Scene, so we can display it here
        this.add.image(512, 384, 'background');

    }

    preload ()
    {
        //  Load the assets for the game - Replace with your own assets
        this.load.setPath('assets');
        this.load.image('score', "scoreBadge.png");
        this.load.image('scoreT', "score.png");
        
        //this.load.image('avatar', 'avatar.png')
        //this.load.image('fa-background', 'fa-background.png');
        this.load.svg('gamelogo', 'gamelogo.svg');
        this.load.image('homepage-bg', 'homepage-background.png');
        this.load.image('image', 'image.png');
        //this.load.image('npc-head', 'npc-head.png');
        this.load.image('welcoming', 'Welcoming.png');
        //this.load.image('avatar-head', 'avatar-head.svg')

        this.load.multiatlas('avatar', 'avatar/Avatar_source.json');
        
        //moved in from CampusMap.js
        this.load.image('campus-map', 'campus-map.webp');
        this.load.svg('avatar-head', 'avatar-head.svg', {width: 128, height: 128});

        this.load.image('landscape picture-graduation', 'landscape picture-graduation.png');
        this.load.image('uct_logo', 'UCT-logo.png');
        this.load.image('ribbon_gold', 'GoldRibbon.png');
        this.load.image('ribbon_silver', 'silverRibbon.png');
        this.load.image('ribbon_bronze', 'bronze.png');
        this.load.image('rugbyField', 'Rugby Field.png');


        this.load.image('fa-background', 'fa-background.png');
        this.load.image('sciquest-load', 'gamelogo.svg');
        this.load.image('sb-background', 'sb-background.png');
        this.load.image('cs-background', 'cs-background.png');
        this.load.image('npc-head', 'npc-head.png');

        this.load.image('level-intro', 'level-intro.png');
        this.load.image('crossword-bg', 'crossword-bg.png');
        this.load.image('wordquest-logo', 'wordquest-logo.png');

        //sounds for the picking choices thingie
        this.load.audio('correctAnswer', 'correctAnswer.wav');
        this.load.audio('wrongAnswer', 'wrongAns.mp3');

        //sound for the game duration
        this.load.audio('GameSound', 'GameSound.wav');

        this.load.image("clock", "clock.png");
        this.load.audio('timeUpSound', "approachingTimeUp.mp3");

        //load images for the matching game
        this.load.image("Dean", "dean.png");
        this.load.image("Deputy", "deputyDean.png");
        this.load.image("ViceC", "ViceC.png");
        this.load.image("Gary", "garyS.png");
        this.load.image("MoKajee", "MoKajee.png");
        this.load.image("matchBG", "uctMatchBG.png"); 

        // for the naivagtion
        this.load.image('pause-icon', 'icons/pause-icon.png');
        this.load.image('volume2-icon', 'icons/volume2-icon.png');
        this.load.image('volumex-icon', 'icons/volumex-icon.png');
        this.load.image('music-icon', 'icons/music-icon.png');
        this.load.image('music-icon', 'icons/logout-icon.png');
        this.load.image('music-icon', 'icons/x-icon.png');
        
    }

    create ()
    {
        
        if (!this.scene.isActive('ScoreScene')) {
            this.scene.launch('ScoreScene');
        }
        soundManager.init(this);

        if (gameState.gameStarted && gameState.musicOn) 
        {
            soundManager.playMusic();
        }
        
        
        const startLevel = (levelId) => {

            const scenarioKeys = getScenarioKeysForLevel(levelId);
            const firstScenarioId = scenarioKeys[0];

            if (levelId >= 1 && levelId <=4) {
                this.scene.start('LevelIntroScene', {levelId});
            
            } 


            // if(firstScenarioId) {
            //     this.scene.start('PredicamentScene', { scenarioId: firstScenarioId});

            // } else {
            //     console.warn('Preloader: no scenarios found for level ${levelId');
            // }
        };
    
        if (gameState.selectedLevel) {
            startLevel(gameState.selectedLevel);

        } 
        else {
            EventBus.once('level-selected', (levelId) => {
                gameState.selectedLevel = levelId;
                startLevel(levelId)
            });
            
        }
        
        
    }
}
