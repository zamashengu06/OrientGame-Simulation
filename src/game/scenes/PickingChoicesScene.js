/*these scene asks the player a question and gives them multiple choices

This class is now generic: choices, the question, and what hppens on the correct answer
all come from ScenarioData.js using  scenario ID

*/

import {Scene} from 'phaser';
import {gameState} from '../gameState';
import { Avatar } from '../entities/Avatar.js';
import { Scenarios } from '../../data/ScenariosData.js';
import Timer from "../Timer.js"
import { EventBus } from '../EventBus.js';
//import { DEFAULT_AVATAR_CONFIG } from '../../data/avatarOptions.js';


/*This creates a Picking Choices scene which is responsible for
showing the question and answer choices.*/
export class PickingChoicesScene extends Scene {

    //give phaser the name it will use to identify this scene
    constructor () {
        super('PickingChoicesScene');
    }
    
    /* this receives information from the previous scene */
    init(data) {
        this.scenarioId = data.scenarioId;
        this.scenario = Scenarios[this.scenarioId];

        //the question shown at the top is just the last line the avatar said
        this.questionText = this.scenario?.dialogueLines?.slice(-1)[0] || '';
    }
    
    create() {
        this.maxScore = 40;
        this.attempts=0;
        this.answered = false;

        

        this.cameras.main.setBackgroundColor(0x10175E);      //set the background colour
        this.correctAnswerSound = this.sound.add('correctAnswer');
        this.wrongAnswerSound = this.sound.add('wrongAnswer');

        if(this.textures.exists('image')) {
            const bg = this.add.image(this.scale.width/2, this.scale.height/2, 'image');
            const coverScale = Math.max(this.scale.width / bg.width, this.scale.height/bg.height);
            bg.setScale(coverScale);
        }

        //avatar is created and placed near the bottom centre
        this.avatar = new Avatar(
            this,
            this.scale.width / 2, 
            this.scale.height * 0.75, 
            gameState.avatarConfig
        );

        this.avatar.setScale(0.35);   // how big/small the avatar looks on screen
        if (gameState.avatarConfig?.tint) {
            this.avatar.setTint(gameState.avatarConfig.tint);
        }

        //question bubble pinned near the top, spanning most of the width
        if (this.questionText) {
            const bubbleWidth = this.scale.width * 0.7;
            const bubbleHeight = 100;
            const bubbleX = (this.scale.width - bubbleWidth) / 2;
            const bubbleY = 20;

            this.createSpeechBubble(bubbleX, bubbleY, bubbleWidth, bubbleHeight, this.questionText);
        }
         // these values decide where the answer buttons will start and 
         // and where they will appear on the screen
        const choiceX = this.scale.width * 0.78;
        const startY = this.scale.height * 0.45;

        /* Go through every choice in the choices array 
        and create a button for each one*/
        this.scenario.choices.forEach((choices,i)  => {
            const y = startY + i  * 70;                              // the vetical position of each button
            const btnBg = this.add.rectangle(choiceX, y, 260, 50, 0x202A7A).setStrokeStyle(2, 0xE3A857);   // create the rectangular background of the button
            this.add.text(choiceX, y, choices.label, {                            // add the choice's label as text in the middle of the buttton
                fontFamily: 'Arial', fontSize: 20, color: '#FFFDf5' 
            }).setOrigin(0.5);

            btnBg.setInteractive({ useHandCursor: true });
            btnBg.on('pointerdown', () => this.handleChoice(choices, btnBg));
        });
        
        this.timer = new Timer(this, {
            x:80, y: 60, durationMs: 60000, over:()=> handleTimeUp()
        });

    }
    
    getAttemptsFraction(attempt){
        switch(attempt){
            case 1: return 1;
            case 2: return 3/4;
            case 3: return 1/2;
            case 4: return 1/4;

        }
    }

    //this function created the speech bubble
    createSpeechBubble(x, y, width, height, text) {
        const bubble = this.add.graphics();
        bubble.fillStyle(0xFFFDF5, 1);
        bubble.lineStyle(3, 0x10175E, 1);
        bubble.fillRoundedRect(x, y, width, height, 16);
        bubble.strokeRoundedRect(x, y, width, height, 16);

        const bubbleText = this.add.text(x + width / 2, y + height / 2, text, {
            fontFamily: 'Nunito', fontSize: 18, color: '#10175E',
            wordWrap: { width: width - 40 }, align: 'center'
        }).setOrigin(0.5)

        return { bubble, bubbleText };     // send both the bubble and its text back in case we need to use them later 
    }
    
    // this function decides what happens after the player clicks one of the answer buttons
    handleChoice(choice, btnBg) {
        if(this.answered) return;

        this.attempts++;

        if(choice.correct) {
            this.answered = true;
            this.timer.destroy();

            const fraction = this.getAttemptsFraction(this.attempts);
            const scoreAwarded = this.maxScore* fraction;
            this.awardScore(scoreAwarded)

            btnBg.setStrokeStyle(3, 0x4F6B4A);
            this.correctAnswerSound.play();

            //mark this scenario as done - this is what levels page checks to decide whether the next level should unlock
            if(!gameState.completedScenarios.includes(this.scenarioId)) {
                gameState.completedScenarios.push(this.scenarioId);
            }

            const { destination, campusMap } = this.scenario.onCorrect;
            gameState.destination = destination;

            this.time.delayedCall(1000, () => {
                //scenarioId rides along so destination dialogue knows what comes next
                this.scene.start('CampusMap', {...campusMap, scenarioId: this.scenarioId });
            });
        } else {
            btnBg.setStrokeStyle(3, 0xE2aB4A);
            this.wrongAnswerSound.play();
        }
    }

    handleTimeUp(){
        if(this.answered) return;

        this.answered= true;
        const scoreAwarded = this.maxScore* 1/4;
        this.awardScore(scoreAwarded);
    }

    awardScore(score){
        gameState.score = (gameState.score || 0)+ score;
        EventBus.emit('score-updated', gameState.score);
    }
    
}