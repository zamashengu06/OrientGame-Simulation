
import Phaser from "phaser";
import { soundManager } from "./SoundManager";

export default class Timer{

    init(){

    }
    constructor(scene, config){
        this.scene = scene;
        this.remaining = config.durationMs;
        this.over = config.over;
        this.createTimerUI(config.x, config.y, config.durationMs);
        this.timerSound = null;
        this.timerMessage= config.timeOverMessage;
        this.timerEvent = scene.time.addEvent({
            delay:1000,
            callback: this.tick,
            callbackScope: this,
            loop:true

        });
        
        

    }

    createTimerUI(x,y){
        
        this.clockImage = this.scene.add.image(x,y, 'clock').setScale(0.1);
        this.timerText = this.scene.add.text(x, y, this.formatTime(), {
        //fontFamily: '"fraunces", serif',
        font: ' 25px monospace',
        //fontSize: '100px',
        fill: "#252751",
        }). setOrigin(0.5);
        this.timerText.setFontStyle('bold').setScale(1.2, 1.55);

        this.updateTimerUI();
    }

    formatTime(){
        const minutes = Math.floor(this.remaining/60000);
        const seconds = (this.remaining%60000)/1000;
        const secondsStr = String(seconds).padStart(2, '0');
        const minsStr = String(minutes).padStart(2, '0');
        
        return (`${minsStr}:${secondsStr}`);
    }

    updateTimerUI(){
        
        this.timerText.setText(this.formatTime()).setScale(1.1, 1.6);
        
        if (this.remaining == 5000){
            this.timerText.setColor('#970101');
            this.timerSound= soundManager.timerSound;
            soundManager.playTimer({seek: 5, duration: 7, volume: 1.5});
            
        }
        else if (this.remaining <= 5000){
            this.timerText.setColor('#970101');
        }
        else{
            this.timerText.setColor('#040522');
        }
        
    }

    showTimeUpMessage(){
        const messageInfo = this.timerMessage;
        const message = messageInfo.text ;
        const marginR = messageInfo.marginRight;
        const marginT = messageInfo.marginTop;
        const padX= messageInfo.padX;
        const padY= messageInfo.padY;
        const sceneWidth = this.scene.scale.width;
        const wrapW = messageInfo.wrap;
        const alignment = messageInfo.align;

        const style = {
            fontFamily: 'Ariel',
            fontSize: 25,
            color: "#b60d0d",
            fontStyle: 'bold', align: alignment,
        }

        if (wrapW) {
            style.wordWrap=  {width: wrapW}
        };

        this.timerMessage = this.scene.add.text(0, 0,message, style).setDepth(51);

        const bubbleWidth =  this.timerMessage.width + padX * 3;
        const newMarginR = marginR === 0 ? (sceneWidth - bubbleWidth) / 4 : marginR; 
          
        const bubbleX = (sceneWidth - bubbleWidth)/2  + newMarginR;
        const bubbleY = marginT + padY;

        this.timerMessage.setPosition(bubbleX, bubbleY);     
        console.log({
            bubbleWidth, newMarginR, marginR, sceneWidth,
            bubbleX, bubbleY,padX,
            textWidth:  this.timerMessage.width,
            active:  this.timerMessage.active,
            visible:  this.timerMessage.visible,
            onCamera: this.scene.cameras.main.worldView.contains(bubbleX, bubbleY),
            });
        return this.timerMessage;
    }

    tick(){
        this.remaining-=1000;
        this.updateTimerUI();

        if(this.remaining<=0){
            this.timerEvent.remove();
            this.scene.time.delayedCall(600, () => this.over?.());
            this.scene.time.delayedCall(800, ()=> this.showTimeUpMessage());
        }

    }

    pause() 
    {
        if (this.timerSound?.isPlaying) 
        {
            this.timerSound.pause();
        }
    }

    resume()
    {
        if (this.timerSound?.isPaused)
        {
            this.timerSound.resume();
        }
    }

    destroy(){
        
        this.timerEvent.remove();
        this.scene.time.delayedCall(800, ()=> this.clockImage?.destroy());
        this.scene.time.delayedCall(800, ()=> this.timerText?.destroy());

        if (this.timerMessage instanceof Phaser.GameObjects.Text){
            this.timerMessage.destroy();
            this.timerMessage = null;
        }
        if (this.timerSound){
            this.timerSound.stop();
            this.timerSound.destroy();
        }
    }
}