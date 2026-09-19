class SoundManager {
    constructor() {
        this.sound = null;   // will hold the global instnce
        this.correctSound = null;
        this.wrongSound = null;
        this.backgroundMusicSound = null;
        this.timerSound = null;
        
        this.initialized = false;
    }

    
    init(scene) {
        if (this.initialized) return;   // guard against double-init 

        this.sound = scene.sound;   
        this.correctSound = this.sound.add('correctAnswer', {volume: 0.7});
        this.wrongSound = this.sound.add('wrongAnswer', { volume: 2 });
        this.backgroundMusicSound = this.sound.add('GameSound', { loop: true, volume: 0.3});
        this.timerSound = this.sound.add('timeUpSound');
        this.initialized = true;
    }
        
    playMusic() {
        if (!this.backgroundMusicSound) return;
        
        if (!this.backgroundMusicSound.isPlaying) {
            this.backgroundMusicSound.play();
        }
    }

    stopMusic() {
        this.backgroundMusicSound?.stop();
    }

    setMusicVolume(vol) {
        this.backgroundMusicSound?.setVolume(vol);
    }

    muteMusic(muted = true) {
        this.backgroundMusicSound?.setMute(muted);
    }

    playCorrect(config = {}) {
        this.correctSound?.play(config);
    }

    playWrong(config = {}) {
        this.wrongSound?.play(config);
    }

    playTimer(config = {}) {
        this.timerSound?.play(config);
    }

    // this mutes the sound effects (not backgroundmusic)
    muteSound(muted = true ) {
        this.correctSound?.setMute(muted);
        this.wrongSound?.setMute(muted);
        this.timerSound?.setMute(muted);
    }
}

export const soundManager = new SoundManager();