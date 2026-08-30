import Phaser from 'phaser';


export class Avatar extends Phaser.GameObjects.Container{
    constructor(scene, x, y, config){
        super(scene, x, y)
        this.eyes = scene.add.sprite(0,0, 'avatar', "Face/Blinking_Eyes0000.png");
        this.body = scene.add.sprite(0,0,'avatar',config.body);
        this.hair = scene.add.sprite(0,0, 'avatar', config.hair);
        this.top = scene.add.sprite(0,0,'avatar', config.top);
        this.bottom = scene.add.sprite(0,0, 'avatar', config.bottom);
        this.expression = scene.add.sprite(0,0, 'avatar', config.expression);
        
        if (config.tint !== undefined) {          
            this.setTint(config.tint);
        }
        if (!(scene.anims.exists('blink'))){
            scene.anims.create({
                key: 'blink', frames: scene.anims.generateFrameNames('avatar', {
                    prefix:'Face/Blinking_Eyes',
                    suffix:'.png',
                    start: 0,
                    end: 11,
                    zeroPad:4

                }),
                frameRate: 24, 
                repeat:0

            });
        }
        this.add([this.body,this.hair,this.top, this.bottom,this.expression, this.eyes])
        scene.add.existing(this);

        if(config.tin) {
            this.setTint(config.tint);
        }
        
        this.triggerBlink(scene);
    }

    //used to change the skin colour of the avatar
    setTint(colour){
        this.body.setTint(colour)
    }

    /*used to change the specifc layer during customization 
    instead of buliding the avatar(container all over again 
    e.g changing the hairstyles*/
    setLayer(layerName, frameKey) { 
        if (this[layerName]) {
            this[layerName].setTexture('avatar', frameKey);
        }
    }


    destroy(fromScene){
        if (this.blinkTimer) {
            this.blinkTimer.remove();
            super.destroy(fromScene);
        }
    }

    triggerBlink(scene){
        const delay = Phaser.Math.Between(2000, 4000);
        this.blinkTimer = scene.time.delayedCall(delay, () => {
        
        const doubleBlink = Phaser.Math.Between(1, 4) === 1;

        if (doubleBlink) {
            this.eyes.play('blink');
            
            this.eyes.once('animationcomplete-blink', () => {
                this.eyes.play('blink');
                this.triggerBlink(scene); 
            });
        } else {
            
            this.eyes.play('blink');
            this.triggerBlink(scene);
        }
    });



    }

}
