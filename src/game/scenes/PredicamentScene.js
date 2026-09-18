/*This class creates a short stroy scene where an avatar explains their problem to the player
, then automatically takes the player to the next scene to choose what to do

This class is now generic: deals with any predicment scene
By passing in the scenario ID and it looks every up every infomation
it needs about the scene in ScenarioData.js
*/


import {EventBus} from '../EventBus';
import {Scene} from "phaser";
import { Avatar } from '../entities/Avatar.js';
import { Scenarios } from '../../data/ScenariosData.js';
import { gameState } from '../gameState.js';
import { addPauseButton } from '../Pausebutton.js';
//import { DEFAULT_AVATAR_CONFIG } from '../../data/avatarOptions.js';


export class PredicamentScene extends Scene 
{
    constructor()  // is a function that runs when the scene is created 
    {
        super('PredicamentScene');  //parent class
    }

    init(data) {
        
        this.scenarioId = data.scenarioId;
        this.scenario = Scenarios[this.scenarioId];

        if (!this.scenario) {
            console.warn('PredicamentScene: no scenario found+ for id "${this.scenarioId}"')
        }
    }

    create() {
        
        this.cameras.main.setBackgroundColor(0x10175E);   //setting up the background color

        const backgroundKey = {
            financialAid: 'image',
            careerServices: 'fa-background',
            disabilityServices: 'cs-background'
        }[this.scenarioId];

        if (backgroundKey && this.textures.exists(backgroundKey))
        {
            const bg = this.add.image(this.scale.width/2, this.scale.height/2, backgroundKey);

            const coverScale = Math.max(this.scale.width / bg.width, this.scale.height/bg.height);  //making sure the image is big enough to  cover my background
            bg.setScale(coverScale);
        }

        //avatar sits on the left side, leaving room for the speech bubble on the right
        this.avatar = new Avatar(
            this,
            this.scale.width * 0.22,
            this.scale.height * 0.72,
            gameState.avatarConfig
        );

        this.avatar.setScale(0.35);
        if(gameState.avatarConfig?.tint) {
            this.avatar.setTint(gameState.avatarConfig.tint);
        }
        // make them sad when they explain their story
        this.avatar.setLayer('expression', 'Face/Sad.png');

        const bubbleWidth = this.scale.width * 0.55;
        const bubbleHeight = 140;
        const bubbleX = this.scale.width * 0.38;
        const bubbleY = this.scale.height - 250;

        const lines = this.scenario.dialogueLines;
        
        // create a speech bubble here, at this size, and put this text inside
        const { bubble, bubbleText } = this.createSpeechBubble(
            bubbleX, bubbleY, bubbleWidth, bubbleHeight, lines[0]
        );
        this.bubble = bubble;
        this.bubbleText = bubbleText;

        //the dialogue
        this.playDialogueLine(1, lines);
        addPauseButton(this);
        EventBus.emit('current-scene-ready', this);

    }

    playDialogueLine(index, lines) {
        if (index >= lines.length) {
            //done tlking - pass the same scenrio id along
            this.scene.start('PickingChoicesScene', { scenarioId: this.scenarioId });
            return;
        }

        this.time.delayedCall(this.scenario.speechTimer, () => {
            this.bubbleText.setText(lines[index]);
            this.playDialogueLine(index + 1, lines);
        });
    }
    // this function creates the speech bubble
    createSpeechBubble(x, y, width, height, text) {
        const bubble = this.add.graphics();
        bubble.fillStyle(0xFFFDF5, 1);
        bubble.lineStyle(3, 0x10175E, 1);
        bubble.fillRoundedRect(x, y, width, height, 16);
        bubble.strokeRoundedRect(x, y, width, height, 16);

        //tail pointing down-left, toward the avatar
        bubble.fillTriangle(
            x + 40, y + height,
            x + 80, y + height,
            x + 20, y + height + 30
        );
        bubble.strokeTriangle(
            x + 40, y + height,
            x + 80, y + height,
            x + 20, y + height + 30
        );

        const bubbleText = this.add.text(x + width / 2, y  + height / 2, text, {
            fontFamily: 'Nunito', fontSize: 22, color: '#10175E',
            wordWrap: {width: width - 40 }, align: 'center'
        }).setOrigin(0.5);

        return {bubble, bubbleText }; 
    }
}