/* This class draws the real Avata.js character inside the small
standalone phaser canvas  that will be used by avatarPreview.jsx.

*/

import { Scene } from 'phaser';
import { Avatar } from '../entities/Avatar.js';
import { gameState } from '../gameState.js';
import { EventBus } from '../EventBus.js';


export class AvatarPreviewScene extends Scene {
    constructor() {
        super('AvatarPreviewScene');
    }

    init(data) {
        this.mode = data?.mode ?? 'body';  // body = whole character | face = zoomed headshot
        this.avatarScale = data?.avatarScale ?? null;  //only used in body mode
        this.avatarOffsetY = data?.avatarOffsetY ?? 0.5;
        this.faceOffsetX = data?.faceOffsetX ?? 0; 
        this.faceOffsetY = data?.faceOffsetY ?? 0;
    }

    preload()
    {
        
        this.load.setPath('assets');
        this.load.multiatlas('avatar', 'avatar/Avatar_source.json');
        
    }

    create() {
        
        
        this.avatar = new Avatar(this, this.scale.width /2, this.scale.height * this.avatarOffsetY, 
            gameState.avatarConfig ?? {
                body: 'Body/BodyF_01.png',
                hair: 'Hairstyle/Hairstyle_01.png',
                top: 'Top/T-shirt_01.png',
                bottom: 'Bottom/Bottom_01.png',
                expression: 'Face/Smiling.png',
                eyes:"Face/Blinking_Eyes0000.png" ,
                sex:'F'
            });

        
        //this.avatar.setScale(this.avatarScale);


        if (this.mode == 'face') {
            this.showFaceOnly();
        }else {
            const scale = this.avatarScale ?? 0.2;
            this.avatar.setScale(scale);
            this.avatar.setPosition(this.scale.width/2, 300*this.avatarOffsetY);
        }
        EventBus.removeListener('avatar-preview-update');
        EventBus.on('avatar-preview-update', this.managePreviewUpdate, this);
        
        EventBus.emit('current-scene-ready', this);
    }
        
    managePreviewUpdate(partialConfig){
        Object.entries(partialConfig).forEach(([layer, frameKey]) => {
                if (layer === 'tint') {
                    this.avatar.setTint(frameKey);
                } 
                else if(layer === 'sex'){
                        this.avatar.setSex(this,frameKey);
                }
                else {
                    this.avatar.setLayer(layer, frameKey);
                }
            });
        
    }

    showFaceOnly() {
        // The preview is showing the avatar's head,
        //so calculate the scale from the face frame.
        const faceWidth = this.avatar.expression.frame.width;
        const faceHeight = this.avatar.expression.frame.height;

        //leave some space aroun the avatar
        const padding = 0.85;

        //calculate how much we can scale it
        const scaleX = (this.scale.width*padding) / faceWidth;
        const scaleY = (this.scale.height*padding) / faceHeight; 

        //use which ever dimension is more restrictive
        const portraitScale = Math.min(scaleX, scaleY);

        this.avatar.setScale(portraitScale);

        //keep the avatar centered
        this.avatar.setPosition(
            this.scale.width/2 + this.faceOffsetX,
            this.scale.height/2 + this.faceOffsetY
        );
    }
}