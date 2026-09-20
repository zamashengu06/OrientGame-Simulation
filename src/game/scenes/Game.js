import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import {Avatar} from "../entities/Avatar.js"

// A basic test scene: shows a default avatar on a white background.

export class Game extends Scene
{
    constructor ()
    {
        super('Game');
    }

    init(data){
        this.levelId = data.levelId;
    }

    create ()
    {
        this.cameras.main.setBackgroundColor(0xffffff);
        this.playerAvatar = new Avatar(this, 512, 400, {
            body : 'Body/BodyF_01.png', hair: 'Hairstyle/Hairstyle_01.png', top:'Top/T-shirt_01.png', bottom: "Bottom/Bottom_01.png", expression: 'Face/Smiling.png'})
        
        this.add.existing(this.playerAvatar);

        EventBus.emit('current-scene-ready', this);
    }

    changeScene ()
    {
        this.scene.start('GameOver');
    }
}
