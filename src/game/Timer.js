export default class Timer{
    constructor(scene, config){
        this.scene = scene;
        this.remaining = config.durationMs;
        //this.onTick = config.onTick;
        this.over = config.over;
        this.createTimerUI(config.x, config.y, config.durationMs);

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
        
        this.timerText.setColor('#040522');

        this.timerText.setText(this.formatTime()).setScale(1.1, 1.6);
        if (this.remaining <= 10000){
            this.timerText.setColor('#970101');
        }
    }
    
    // handleTimeUp(){
    //     //method that handles what happens when time is over
    // }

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