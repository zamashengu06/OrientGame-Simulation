/** 
 * Sound Manager
 * One central place that controls every sound in the game
 * (Background music, correct/wrong answer sound, and the timer sound),
 * Instead of each screen loading its own sound, they all use this one helper,
 * e.g. soundManager.playCorrect()
 */
class SoundManager {
    constructor() {
        this.sound = null;   // will hold the global instnce
        this.correctSound = null;
        this.wrongSound = null;
        this.backgroundMusicSound = null;
        this.timerSound = null;
        
        this.initialized = false;
    }

    // Loads and prepares all the sounds. Call this once, when the game starts
    // (The Sounds are already loaded by the preloader)
    init(scene) {
        if (this.initialized) return;   // guard against double-init 

        this.sound = scene.sound;   
        this.correctSound = this.sound.add('correctAnswer', {volume: 0.7});
        this.wrongSound = this.sound.add('wrongAnswer', { volume: 2 });
        this.backgroundMusicSound = this.sound.add('GameSound', { loop: true, volume: 0.3});
        this.timerSound = this.sound.add('timeUpSound');
        this.initialized = true;
    }
    
    // Starts the background music 
    playMusic() {
        if (!this.backgroundMusicSound) return;
        
        if (!this.backgroundMusicSound.isPlaying) {
            this.backgroundMusicSound.play();
        }
    }
    
    // Stops the backgroun music
    stopMusic() {
        this.backgroundMusicSound?.stop();
    }

    // Changes how lound the music is (0 = silent, 1 = full volume)
    setMusicVolume(vol) {
        this.backgroundMusicSound?.setVolume(vol);
    }
    
    // Mutes or un-mutes the music
    muteMusic(muted = true) {
        this.backgroundMusicSound?.setMute(muted);
    }
    
    // Playes the "correct answer" sound
    playCorrect(config = {}) {
        this.correctSound?.play(config);
    }

    // Playes the "wrong answer" sound
    playWrong(config = {}) {
        this.wrongSound?.play(config);
    }

    // Playes the "time is almost up" sound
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
 
// We create just one SoundManager and share it everywhere that imports this file
export const soundManager = new SoundManager();