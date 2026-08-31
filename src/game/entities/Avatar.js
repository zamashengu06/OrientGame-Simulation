import Phaser from 'phaser';


export class Avatar extends Phaser.GameObjects.Container{
    constructor(scene, x, y, config){
        super(scene, x, y)

        const sex = config.sex ??'F';
        if (config.sex === "M"){
            this.eyesPrefix = "Face/Blinking_EyesM";
        }
        else{
            this.eyesPrefix = "Face/Blinking_Eyes";
        }

        this.blinkKey = `blink-${sex}`;
        
        this.eyes = scene.add.sprite(0,0, 'avatar', `${this.eyesPrefix}0000.png`);
        this.body = scene.add.sprite(0,0,'avatar',config.body);
        this.hair = scene.add.sprite(0,0, 'avatar', config.hair);
        this.top = scene.add.sprite(0,0,'avatar', config.top);
        this.bottom = scene.add.sprite(0,0, 'avatar', config.bottom);
        this.expression = scene.add.sprite(0,0, 'avatar', config.expression);
        this.shoes = scene.add.sprite(0,0,'avatar', "Shoes/Shoes_01.png");
        
        if (config.tint !== undefined) {          
            this.setTint(config.tint);
        }
        //change prefix of the frames depending on the sex of the avatar 
        this.createBlinkAnimation(scene, sex);

        this.add([this.body,this.hair,this.top, this.bottom,this.expression, this.eyes, this.shoes])
        scene.add.existing(this);


        this.triggerBlink(scene);
    }

    createBlinkAnimation(scene){
        const key = this.blinkKey;

        if (!(scene.anims.exists(key))){
                scene.anims.create({
                    key, frames: scene.anims.generateFrameNames('avatar', {
                        prefix: this.eyesPrefix,
                        suffix:'.png',
                        start: 0,
                        end: 11,
                        zeroPad:4

                    }),
                    frameRate: 24, 
                    repeat:0

                });
            }
    }
    //used to change the skin colour of the avatar
    setTint(colour){
        this.currentTint= colour;
        this.body.setTint(colour)
    }

    setSex(scene, sex){
        if (sex === "M"){
            this.eyesPrefix = "Face/Blinking_EyesM";
        }
        else{
            this.eyesPrefix = "Face/Blinking_Eyes";
        }

        this.eyes.setTexture('avatar',`${this.eyesPrefix}0000.png`);
        this.blinkKey = `blink-${sex}`;
        this.createBlinkAnimation(scene);

        const defaultBody = sex === 'M' ? 'Body/BodyM_01.png' : 'Body/BodyF_01.png';
        this.body.setTexture('avatar', defaultBody);

        if (this.currentTint !== undefined) {
            this.body.setTint(this.currentTint); // re-apply tint, since setTexture doesn't preserve it
        }


        // once the full atlas (including blink frames) is ready, switch over and start blinking
        if (scene.textures.exists('avatar')) {
            this.switchToAnimatedEyes(scene);
        } else {
            scene.load.once('complete', () => this.switchToAnimatedEyes(scene));
        }
            
    }
    /*used to change the specifc layer during customization 
    instead of buliding the avatar(container all over again 
    e.g changing the hairstyles*/
    setLayer(layerName, frameKey) { 
        if (this[layerName]) {
            this[layerName].setTexture('avatar', frameKey);
        }
    }

    switchToAnimatedEyes(scene) {
        this.eyes.setTexture('avatar', `${this.eyesPrefix}0000.png`); // swap to the atlas frame, same visual, now animatable
        this.createBlinkAnimation(scene);
        this.triggerBlink(scene);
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
            this.eyes.play(this.blinkKey);
            
            this.eyes.once(`animationcomplete-blink-${this.blinkKey}`, () => {
                this.eyes.play(this.blinkKey);
                this.triggerBlink(scene); 
            });
        } else {
            
            this.eyes.play(this.blinkKey);
            this.triggerBlink(scene);
        }
    });



    }

}
