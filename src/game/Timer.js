/**
 * A countdown clock that shows up on screen during a level
 * it counts down every second, turns red and plays a sound when time is 
 * almost up, and shows a "time's up" message when it hits zero.
 */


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
    
    // Draws the clock picture and the time text on screen 
    createTimerUI(x,y){
        
        this.clockImage = this.scene.add.image(x,y, 'clock').setScale(0.1);
        this.timerText = this.scene.add.text(x, y, this.formatTime(), {
        font: ' 25px monospace',
        fill: "#252751",
        }). setOrigin(0.5);
        this.timerText.setFontStyle('bold').setScale(1.2, 1.55);

        this.updateTimerUI();
    }


    // Turns the remaining milliseconds into a nice "MM:SS text"
    formatTime(){
        const minutes = Math.floor(this.remaining/60000);
        const seconds = (this.remaining%60000)/1000;
        const secondsStr = String(seconds).padStart(2, '0');
        const minsStr = String(minutes).padStart(2, '0');
        
        return (`${minsStr}:${secondsStr}`);
    }
    
    // Refreshes the numbers on screen and changes the color/sound as time gets low.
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
    
    // Shows the red "times up" message on screen once the countdown ends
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
        return this.timerMessage;
    }
    
    // Runs every second: takes 1 second off the clock and checks if time is up
    tick(){
        this.remaining-=1000;
        this.updateTimerUI();

        if(this.remaining<=0){
            this.timerEvent.remove();
            this.scene.time.delayedCall(600, () => this.over?.());
            this.scene.time.delayedCall(800, ()=> this.showTimeUpMessage());
        }

    }
    
    // Pauses the warning sound (used when the game is paused)
    pause() 
    {
        if (this.timerSound?.isPlaying) 
        {
            this.timerSound.pause();
        }
    }

    // Continues the warning sound (used when the game is un-paused)
    resume()
    {
        if (this.timerSound?.isPaused)
        {
            this.timerSound.resume();
        }
    }

    // Cleans everything up: stops the countdow and removes the clock, text,
    // message and sound from the screen 
    destroy(){
        
        this.timerEvent.remove();
        // remove the clock picture and numbers after a short delay
        this.scene.time.delayedCall(800, ()=> this.clockImage?.destroy());
        this.scene.time.delayedCall(800, ()=> this.timerText?.destroy());
 
        // remove the time's up message, but only if it was created
        if (this.timerMessage instanceof Phaser.GameObjects.Text){
            this.timerMessage.destroy();
            this.timerMessage = null;
        }

        // stop the warning sound if its playing 
        if (this.timerSound){
            this.timerSound.stop();
        }
    }
}