import { Scene } from 'phaser';
import { gameState } from '../gameState';

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        //  We loaded this image in our Boot Scene, so we can display it here
        this.add.image(512, 384, 'background');

        //  A simple progress bar. This is the outline of the bar.
        //this.add.rectangle(512, 384, 468, 32).setStrokeStyle(1, 0xffffff);

        //  This is the progress bar itself. It will increase in size from the left based on the % of progress.
        //const bar = this.add.rectangle(512-230, 384, 4, 28, 0xffffff);

        //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
        //this.load.on('progress', (progress) => {

            //  Update the progress bar (our bar is 464px wide, so 100% = 464px)
            //bar.width = 4 + (460 * progress);

        //});
    }

    preload ()
    {
        //  Load the assets for the game - Replace with your own assets
        this.load.setPath('assets');

        //this.load.image('logo', 'logo.png');
        //this.load.image('star', 'star.png');
        this.load.image('campus-map', 'campus-map.webp');
        this.load.image('avatar', 'avatar.png')
        this.load.image('fa-background', 'fa-background.png');
        this.load.svg('gamelogo', 'gamelogo.svg');
        this.load.image('homepage-bg', 'homepage-background.png');
        this.load.image('image', 'image.png');
        this.load.image('npc-head', 'npc-head.png');
        this.load.image('welcoming', 'Welcoming.png');
        this.load.image('avatar-head', 'avatar-head.svg')



        this.load.atlas('avatar','avatar/Avatar_source.png', 'avatar/Avatar_source.json');
    }

    create ()
    {

        //  When all the assets have loaded, it's often worth creating global objects here that the rest of the game can use.
        //  For example, you can define global animations here, so we can use them in other scenes.

        // if PickingChoices sent us a destination (e.g Financial Aid) we'll route thru the campus map animation first
        if (gameState.destination)
        {
            this.scene.start('CampusMap', {
                from: 'SarahBaartmanHall',
                to: gameState.destination,
                nextScene: 'FinancialAidDialogue' // placeholder until the "arrived outside building" scene exists
            });
        }
        else {
            this.scene.start('Game');
        }
        
        
    }
}
