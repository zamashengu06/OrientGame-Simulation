/*This class creates a short stroy scene where an avatar explains their problem to the player
, then automatically takes the player to the next scene to choose what to do*/

import {EventBus} from '../EventBus';
import {Scene} from "phaser";
import { Avatar } from '../entities/Avatar.js';

const first_Line = "I'm so worried...i need your help";
const second_Line = "I am in need of funding.. where do i got to get assistance to any funding opportunites here at UCT?";
const speech_Timer = 5000;

export class PredicamentScene extends Scene 
{
    constructor()  // is a function that runs when the scene is created 
    {
        super('PredicamentScene');  //parent class
    }

    create() {
        this.cameras.main.setBackgroundColor(0x10175E);   //setting up the background color

        if (this.textures.exists('image'))
        {
            const bg = this.add.image(this.scale.width/2, this.scale.height/2, 'image');
            const coverScale = Math.max(this.scale.width / bg.width, this.scale.height/bg.height);  //making sure the image is big enough to  cover my background
            bg.setScale(coverScale);
        }

        //avatar sits on the left side, leaving room for the speech bubble on the right
        this.avatar = new Avatar(this, this.scale.width * 0.22, this.scale.height * 0.72, {
            body: 'Body/body_idle_01.png',
            hair: 'Hairstyle/Hairstyle_01.png',
            top: 'Top/T-shirt_01.png',
            bottom: 'Bottom/Grey skirt.png',
            expression: 'Face/Smiling Face.png'
        });
        this.avatar.setScale(0.35);

        const bubbleWidth = this.scale.width * 0.55;
        const bubbleHeight = 140;
        const bubbleX = this.scale.width * 0.38;
        const bubbleY = this.scale.height - 250;
        
        // create a speech bubble here, at this size, and put this text inside
        const { bubble, bubbleText } = this.createSpeechBubble(
            bubbleX, bubbleY, bubbleWidth, bubbleHeight, first_Line
        );
        this.bubble = bubble;
        this.bubbleText = bubbleText;


        this.time.delayedCall(speech_Timer, () => {
            this.bubbleText.setText(second_Line);

            this.time.delayedCall(speech_Timer, () => {
                this.scene.start('PickingChoicesScene', {question: second_Line});
            });
        });

        EventBus.emit('current-scene-ready', this);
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