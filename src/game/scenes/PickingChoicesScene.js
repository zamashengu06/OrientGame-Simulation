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
import { soundManager } from '../SoundManager';
import { addPauseButton } from '../Pausebutton.js';
import { trackAttempt  } from '../../database/progressService.js';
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
        this.triedChoices = new Set();
        this.choiceButtons=[];
       
        this.cameras.main.setBackgroundColor(0x10175E);      //set the background colour

        const backgroundKey = {
            financialAid: 'image',
            careerServices: 'fa-background',
            disabilityServices: 'cs-background'
        }[this.scenarioId];

        if(backgroundKey && this.textures.exists(backgroundKey)) {
            const bg = this.add.image(this.scale.width/2, this.scale.height/2, backgroundKey);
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

            this.question = this.createSpeechBubble(bubbleX, bubbleY, bubbleWidth, bubbleHeight, this.questionText);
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
            const btnText = this.add.text(choiceX, y, choices.label, {                            // add the choice's label as text in the middle of the buttton
                fontFamily: 'Arial', fontSize: 20, color: '#FFFDf5' 
            }).setOrigin(0.5);

            btnBg.setInteractive({ useHandCursor: true });
            btnBg.on('pointerdown', () => this.handleChoice(choices, btnBg, i));
            this.choiceButtons.push({ choices, btnBg , btnText});
        });
        
        this.timer = new Timer(this, {
            x:80, y: 60, durationMs: 15000, over:()=> this.handleTimeUp(), 
             timeOverMessage:{ text: `🧭Time's Over!! The correct answer is highlighted in green`, 
                        marginRight: 25, 
                        marginTop:50,
                        padX:18,
                        padY:10, 
                        alignment: 'center'
                }
        });

        addPauseButton(this);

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
            fontFamily: 'Nunito', fontSize: 22, color: '#10175E',
            wordWrap: { width: width - 40 }, align: 'center'
        }).setOrigin(0.5)

        return { bubble, bubbleText };     // send both the bubble and its text back in case we need to use them later 
    }

    removeQuestionText(question){
        if (this.question.bubbleText)
            this.question.bubbleText.destroy();
    }
    
    // this function decides what happens after the player clicks one of the answer buttons
    handleChoice(choice, btnBg, choiceIndex) {
        if(this.answered) return;
        
        if (!this.triedChoices.has(choiceIndex)) {
            this.triedChoices.add(choiceIndex);
            this.attempts++;
        } else {
            soundManager.playWrong();
            return; // already tried this exact button before — ignore the click entirely
        }
        trackAttempt('level1', this.scenarioId, choice.correct, false, this.attempts);

        recordAttempt({levelId: 1, itemId: this.scenarioId, num: this.attempts, isCorrect: !!choice.correct});

        if(choice.correct) {
            this.answered = true;
            const fraction = this.getAttemptsFraction(this.attempts);
            const scoreAwarded = this.maxScore* fraction;
            this.awardScore(scoreAwarded)

            btnBg.setStrokeStyle(3, 0x4F6B4A);
            soundManager.playCorrect();
            this.timer.destroy();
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
            soundManager.playWrong();
        }
    }

    handleTimeUp(){
        this.removeQuestionText();
        if(this.answered) return;

        this.answered= true;
        trackAttempt('level1', this.scenarioId, false, true, this.attempts + 1);
        const scoreAwarded =  0;
        this.awardScore(scoreAwarded);

        this.choiceButtons.forEach(entry => {
            if (entry.choices.correct) {
                entry.btnBg.setStrokeStyle(3, 0x4F6B4A);
                entry.btnBg.setFillStyle(0x4F6B4A);
            } else {
                entry.btnBg.setVisible(false);
                entry.btnText.setVisible(false);

            }
        });   
        
        const xCoord = this.scale.width * 0.78;
        const yCoord= (this.scale.height * 0.45)+ 280;
        const continueBtn = this.add.rectangle(
            xCoord,
            yCoord,
            260, 50,
             0x202A7A
        ).setStrokeStyle(2, 0xE3A857);
        
        const continueText = this.add.text(
            xCoord,
            yCoord,
            'Continue',
                { fontFamily: 'Arial', fontSize: 20, color: '#FFFDf5'}
        ).setOrigin(0.5);
        //this.timer.destroy();
        continueBtn.setInteractive({ useHandCursor: true });
        continueBtn.on('pointerdown', () => {
            const { destination, campusMap } = this.scenario.onCorrect;
            gameState.destination = destination;
            this.scene.start('CampusMap', { ...campusMap, scenarioId: this.scenarioId });
        });
    
    }

    awardScore(score){
        gameState.sessionScore = (gameState.sessionScore || 0) + score;

        
        EventBus.emit('score-updated', gameState.score + gameState.sessionScore); 
    }
    
}