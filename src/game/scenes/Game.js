import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import {Avatar} from "../entities/Avatar.js"

export class Game extends Scene
{
    constructor ()
    {
        super('Game');
    }

    create ()
    {
        this.cameras.main.setBackgroundColor(0x00ff00);

        this.add.image(512, 384, 'background').setAlpha(0.5);
        this.playerAvatar = new Avatar(this, 300, 400, {
            body : 'body_idle_01', hair: 'hairstyle_01', top:'T-shirt_01', bottom: "Grey skirt", expression: 'Smiling Face'})




        // this.add.text(512, 384, 'Make something fun!\nand share it with us:\nsupport@phaser.io', {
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
