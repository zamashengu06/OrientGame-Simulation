export default class Timer{
    constructor(scene, config){
        this.scene = scene;
        this.remaining = config.durationMs;
        //this.onTick = config.onTick;
        this.over = config.over;
        this.createTimer(config.x, config.y, config.durationMs);

        this.timerEvent = scene.time.addEvent({
            delay:1000,
            callback: this.tick,
            callbackScope: this,
            loop:true

        });
    }

    createTimerUI(x,y, remainingMs){
        this.timerText = this.scene.add.text(x, y, this.formatTime(), {
        //fontFamily: '"fraunces", serif',
        font: ' 40px monospace',
        //fontSize: '100px',
        fill: "#000000",
        })
        this.timerText.setFontStyle('bold');

        this.updateTimerUI
    }

    formatTime(){
        const minutes = Math.floor(this.remaining/60000);
        const seconds = (this.remaining%60000)/1000;
        const secondsStr = String(seconds).padStart(2, '0');
        const minsStr = String(minutes).padStart(2, '0');
        
        return (`${minsStr}:${secondsStr}`);
    }

    updateTimerUI(){
        this.timerText.setColor('#000000');
        this.timerText.setText(this.formatTime());
        
        if (minutes ==0 && seconds == remainingMs/6000){
            this.timerText.setColor('#ff0000');
        }
    }
    
    handleTimeUp(){
        //method that handles what happens when time is over
    }

    tick(){
        this.remaining-=1000;
        this.updateTimerUI()

        if(this.remaining<=0){
            this.timerEvent.remove();
            this.over?.();
        }

    }

    destroy(){this.timerEvent.remove();}
}