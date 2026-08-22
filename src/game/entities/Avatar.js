import {scene} from 'phaser';

export class Avatar extends Phaser.GameObjects.Container{
    constructor(scene, x, y, config){
        super(scene, x, y)
        this.eyes = scene.add.image(0,0, 'sprites', config.eyes);
        this.body = scene.add.image(0,0,'sprites',config.body);
        this.hair = scene.add.image(0,0, 'sprites', config.hair);
        this.top = scene.add.image(0,0,'sprites', config.top);
        this.bottom = scene.add.image(0,0, 'sprites', config.bottom);
        this.expression = scene.add.image(0,0, 'sprites', config.expression);

        this.add([this.body,this.hair,this.top, this.bottom,this.expression, this.eyes ])
        scene.add.existing(this);
    }

    setTint(colour){
        this.body.setTint(colour)
    }



}
