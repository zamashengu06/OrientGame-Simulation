// ScoreScene is the little score badge in the top-right corner.
// It stays running on top of every other scene, so the score is always visible

import {Scene} from 'phaser';
import { gameState } from '../gameState';
import { EventBus } from '../EventBus';

export class ScoreScene extends Scene {
    constructor() {
        super('ScoreScene');
    }

    create() {
        
        // the 3 pieces of the badge
        this.scoreImage = this.add.image(this.scale.width - 110, 60, 'score').setScale(0.09,0.15);
        this.scoreTImage = this.add.image(this.scale.width - 95, 105, 'scoreT').setScale(0.05, 0.05);
        this.scoreText = this.add.text(this.scale.width - 100, 60, `${gameState.score || 0}`, {
            font: 'bold 22px monospace',
            fill: '#040522'
        }).setOrigin(0.4).setScale(1.2, 1.5);
        
        // bundling the 3 pieces into one grup so they can be moved together
        this.scoreUI = this.add.container(this.scale.width - 110, 60, [
            this.scoreImage.setPosition(0, 0),
            this.scoreText.setPosition(10, 0),
            this.scoreTImage.setPosition(15, 45),
        ]);
  
        // updates the number on the badge whenever the score changes
        const handleScoreUpdate = (newScore) => this.scoreText.setText(`${newScore}`);

        // when a level is picked close every other scene, then open that level's intro
        const handleLevelSelected = (levelId) => {
            gameState.selectedLevel = levelId;
            this.scene.manager.getScenes(true).forEach((activeScene) => {
                if (activeScene.scene.key !== 'ScoreScene') {
                    this.scene.manager.stop(activeScene.scene.key);
                }
            });
            this.scene.manager.start('LevelIntroScene', { levelId })
        };
        
        const handleResize = (gameSize) => {
           this.scoreUI.setPosition(gameSize.width - 110, 60);
        };

        // listen for score changes from anywhere in the game
        EventBus.on('score-updated', handleScoreUpdate);
        EventBus.on('level-selected', handleLevelSelected);
        this.scale.on('resize', handleResize);

        // persistent listener — catches EVERY level-selected event, not just the first,
        // since this scene stays alive for the entire game session
        this.events.once('shutdown', () => {
            EventBus.off('score-updated', handleScoreUpdate);
            EventBus.off('level-selected', handleLevelSelected);
            this.scale.off('resize', handleResize);
        });
    }
}