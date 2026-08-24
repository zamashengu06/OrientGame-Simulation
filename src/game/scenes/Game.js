import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import {Avatar} from "../entities/Avatar.js"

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

        //this.add.image(1024, 384, 'background').setAlpha(0.5);
        this.playerAvatar = new Avatar(this, 512, 400, {
            body : 'Body/body_idle_01.png', hair: 'Hairstyle/Hairstyle_01.png', top:'Top/T-shirt_01.png', bottom: "Bottom/Grey skirt.png", expression: 'Face/Smiling Face.png'})
        
        this.add.existing(this.playerAvatar);
        //sthis.add.image(1000, 600,'logo.png');

        //this.add.text(512, 384, 'CATCH THE NEXT GAME SCENERIO\nNEXT TIME ONLY HERE\nON SCIQUEST!!\nWHERE IMAGINATION IS\nYOUR REALITY.', {
         //   fontFamily: 'Arial Black', fontSize: 38, color: '#ffffff',
          //  stroke: '#000000', strokeThickness: 8,
           // align: 'center'
        //}).setOrigin(0.5).setDepth(100);
        // this.add.text(1024, 384, 'Make something fun!\nand share it with us:\nsupport@phaser.io', {
        //     fontFamily: 'Arial Black', fontSize: 38, color: '#ffffff',
        //     stroke: '#000000', strokeThickness: 8,
        //     align: 'center'
        // }).setOrigin(0.5).setDepth(100);

        EventBus.emit('current-scene-ready', this);
    }

    changeScene ()
    {
        this.scene.start('GameOver');
    }
}
