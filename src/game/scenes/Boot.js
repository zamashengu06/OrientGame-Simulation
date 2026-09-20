import { Scene } from 'phaser';

// Boot is the very first scene that runs when the game starts,
// it does not do anything itslef, it just hands over to the preloader

export class Boot extends Scene
{
    constructor ()
    {
        super('Boot');
    }

    preload ()
    {
  
    }

    create ()
    {
        
        this.scene.start('Preloader');
    }
}
