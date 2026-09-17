import {Scene} from 'phaser';
import { gameState } from '../gameState';
import { EventBus } from '../EventBus';

export class ScoreScene extends Scene {
    constructor() {
        super('ScoreScene');
    }

    create() {
        
        this.scoreImage = this.add.image(this.scale.width - 110, 60, 'score').setScale(0.09,0.15);
        this.scoreTImage = this.add.image(this.scale.width - 95, 105, 'scoreT').setScale(0.05, 0.05);
        
        this.scoreText = this.add.text(this.scale.width - 100, 60, `${gameState.score || 0}`, {
            font: 'bold 22px monospace',
            fill: '#040522'
        }).setOrigin(0.4).setScale(1.2, 1.5);

        // listen for score changes from anywhere in the game
        EventBus.on('score-updated', (newScore) => {
            this.scoreText.setText(`${newScore}`);
        });
        //place the scoreBadge accordinging the current scene width
        this.scale.on('resize', (gameSize) => {
        this.scoreImage.setPosition(gameSize.width - 110, 60);
        this.scoreText.setPosition(gameSize.width - 100, 60);
    });
    }
}