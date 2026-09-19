import { soundManager } from "./SoundManager";

export default class Timer{
    constructor(scene, config){
        this.scene = scene;
        this.remaining = config.durationMs;
        this.over = config.over;
        this.createTimerUI(config.x, config.y, config.durationMs);
        this.timerSound = null;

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
        this.timerMessage = this.scene.add.text(
            this.scene.scale.width / 2,
            this.scene.scale.height * 0.4,
            "Time's up!",
            {
                fontFamily: 'Georgia',
                fontSize: 60,
                color: '#fff7d9',
                backgroundColor: '#650202b4',
                padding: { x: 16, y: 8 },
                fontStyle: 'bold'
            }
        ).setOrigin(0.5)
        .setDepth(1000);
        return this.timerMessage;
    }

    tick(){
        this.remaining-=1000;
        this.updateTimerUI()

        if(this.remaining<=0){
            this.timerEvent.remove();
            
            this.timeUpText = this.showTimeUpMessage();
            //this.destroy();
            this.scene.time.delayedCall(1200, () => this.over?.());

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
        this.clockImage?.destroy();
        this.timerText?.destroy();
        this.timeUpText?.destroy();
        if (this.timerMessage){
            this.timerMessage.destroy();
            this.timerMessage = null;
        }
        if (this.timerSound){
            this.timerSound.stop();
            this.timerSound.destroy();
        }
    }
}