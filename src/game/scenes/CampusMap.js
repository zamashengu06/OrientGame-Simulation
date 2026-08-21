import { EventBus } from "../EventBus";
import Phaser from 'phaser';
import { Scene } from "phaser";

/* CampusMap scene:
a scene in Phaser is basically one full screen of the game like a slide in a slideshow
 */

/* what i will need from Khanyi:
this.scene.start('CampusMap', {
    from: 'SarahBaartmanHall',
    to: 'FinancialAid',
    nextScene: 'FinancialAidScene'
});
"from" and "to" must match the keys in the locations object below.
*/

// These are the BUILDING COORDINATES -- map image pixel space
// so we can be able to decipher the map coordinates of the buildings we want the avatar to move between

const MAP_IMAGE_WIDTH = 1584; // width of the image map
const MAP_IMAGE_HEIGHT = 672; // height of image map

const LOCATIONS = {
    SarahBaartmanHall: { x:545, y:220, label: 'Sarah Baartman Hall' },
    FinancialAid: { x:1207, y:400, label: 'Financial Aid (Kramer Law)'},

    // will add more buildings here as we build more scenrio scenes
};

const TRAIL_DOT_COUNT = 22; // how many little dots make up the trail
const TRAVEL_DURATION_MS = 2200; // how long (in ms) the blip takes to travel from A to B

export class CampusMap extends Scene {
    // every phaser scene needs a constructor that calls super() with a unique name
    // - this is the 'key' other scenes use to start it 

    constructor() 
    {
        super('CampusMap');
    }

    // init() runs first before anything else in this scene and its where Phaser hands you whatever data object was passes in scene.start('CampusMap', { data }). 
    // its like the scene's incoming mail - we grab it and move on

    init(data) 
    {
        this.fromKey = data?.from ?? 'SarahBaartmanHall';
        this.toKey = data?.to ?? 'FinancialAid';
        this.nextScene = data?.nextScene ?? null; // because we dont know the name of the next scene we leave blank for now
    }

    // preload() is where Phaser loads any images/sounds etc and its what this scene needs before create() can run.

    preload()
    {
        this.load.image('campus-map', 'assets/campus-map.webp');
        
    }

    // create() is where the scene actually gets built - it runs once after preload() finishes
    // mostly everything about this scene gets set up here

    create() 
    {
        this.setupMapScale();

        const from = LOCATIONS[this.fromKey];
        const to = LOCATIONS[this.toKey];

        if (!from || !to) // warning will show if we get from and to keys that arent in LOCATIONS list

        { 
            console.warn(`CampusMap: unknown loaction key. from="${this.fromKey}" to="${this.toKey}". Check LOCATIONS in CampusMap.js.`);

        }

        this.drawMapBackground();
        this.drawLocationMarkers(from, to);

        if (from && to) 
        {
            this.animateTravel(from, to);

        } else {
            this.showContinuePrompt('Map data missing - lets check with Khanyi.');

        }

        

        // How does React know when a scene is ready and running?
        EventBus.emit('current-scene-ready', this);
        // via the EventBus
    }


    // we needed to scale the campus image to fit the gamecanvas -- this function shrinks it so it fits well 
    setupMapScale()
    {
        const scaleX = this.scale.width / MAP_IMAGE_WIDTH;
        const scaleY = this.scale.height / MAP_IMAGE_HEIGHT;
        this.mapScale = Math.min(scaleX, scaleY);

        // how far we need to nudge the map right and left to center it

        this.mapOffsetX = (this.scale.width - MAP_IMAGE_WIDTH * this.mapScale) / 2;
        this.mapOffsetY = (this.scale.height - MAP_IMAGE_HEIGHT * this.mapScale) / 2;

    }

    // This is the important helper function that ties everything:
    // it takes a coordinate from the ORIGINAL image and converts it into "where does that
    // actually land on the player's screen right now." Every marker, the
    // moving blip, and the trail dots all get their position from this function - that's what keeps them lined up correctly with the map
    // no matter what size screen someone's playing on. Basically its realigning the map in relation to a user's screen 
    mapToScreen (x, y) 
    {
        return{
            x: this.mapOffsetX + x * this.mapScale,
            y: this.mapOffsetY + y * this.mapScale,
        };
    }

    // we want to draw the actual map picture onto the screen
    // it will set the map image at a x/y position
    drawMapBackground()
    {
        
        const image = this.add.image(this.mapOffsetX, this.mapOffsetY, 'campus-map');
        image.setOrigin(0,0);
        image.setScale(this.mapScale);
    }

    // now we wnat to HIGHLIGHT the destination and starting buildings by drawing a small ring around both
    drawLocationMarkers(from, to) 
    {
        [from, to].forEach((loc, i) => {
            if (!loc) return;
            const isStart = i === 0;
            const p = this.mapToScreen(loc.x, loc.y); 


            // this.add.circle(x,y radius,color,alpha) draws a circle.
            // alpha = makes the inside on circle empty so it creates a "ring"
            const marker = this.add.circle(p.x, p.y, 9, isStart ? 0x4F6B4A : 0xE3A857, 0);
            marker.setStrokeStyle(3, isStart ? 0x4F6B4A : 0xE3A857); // this outlines thickness and colour
        });
    }


    // MOVING BLIP + TRAIL
    // this is the heart of the whole feature!!! 
    // we are animating a dot travelling from the "from" building to the "to" building with little breadcrumn dots left behind to show the path it took.
    animateTravel(from, to) 
    {
        const startPoint = this.mapToScreen(from.x, from.y);
        const endPoint = this.mapToScreen(to.x, to.y);

        // we are using a GRPAHICS objects to make assets
        // we're using it to draw the little trail dots as the blip moves
        this.trailGraphics = this.add.graphics();

        // before the animation starts we need to work out all the trail dots positions in advance so they are evnly spaced
        // the dots gradually show as the blip travels
        this.trailPoints =[];
        for (let i = 0; i <= TRAIL_DOT_COUNT; i++) 
        {
            const t = i/TRAIL_DOT_COUNT;
            this.trailPoints.push({
                x: Phaser.Math.Linear(startPoint.x, endPoint.x, t),
                y: Phaser.Math.Linear(startPoint.y, endPoint.y, t),

            });
        }
        this.trailDotsPlaced = 0; // how many trail dots we've drawn so far

        // the moving blip itself: 
        this.blip = this.add.circle(startPoint.x, startPoint.y, 8, 0xE3A857);
        this.blip.setStrokeStyle(2, 0x10175E);
        this.blip.setDepth(10); // the higher the depth, the more visible the dot is ontop of other things

        // PULSING RING (ping):
        // fades in and out in a loop
        this.pulseRing = this.add.circle(startPoint.x, startPoint.y, 8, 0xE3A857, 0.35);
        this.pulseRing.setDepth(9);
        this.tweens.add({
            targets: this.pulseRing,
            scale: { from: 1, to: 2.4}, // grows
            alpha: { from: 0.5, to: 0}, // fades
            duration: 900,
            repeat: -1,
        });

        // MAIN TRAVELLING animation:
        // a "tween" is Phaser's word for smoothly animate a value from A to B over time.
        // we are essentially making it fast and then slow at times so its not going at a robotic boring speed
        this.tweens.add({
            targets: this.blip,
            x: endPoint.x, 
            y: endPoint.y,
            duration: TRAVEL_DURATION_MS,
            ease: 'Sine.easeInOut',

            // so what does update do? -- it fires continously WHILE the tween is running
            // it connects the pulsing ring to the position of the blip and we turn on the trail dots
            onUpdate: (tween) => {
                const t = tween.progress; // 0 to 1 - how far we are through the animation
                this.pulseRing.x = this.blip.x;
                this.pulseRing.y = this.blip.y;


                // this is where we work out how many trail dots should be visible by now,
                // has the effects of the trail 'growing' behind the blip
                const dotsThatShouldBeVisible = Math.floor(t * TRAIL_DOT_COUNT); 
                if (dotsThatShouldBeVisible > this.trailDotsPlaced)
                { 
                    for (let i = this.trailDotsPlaced; i < dotsThatShouldBeVisible; i++)
                    {
                        const p = this.trailPoints[i];
                        this.trailGraphics.fillStyle(0x10175E, 0.55); 
                        this.trailGraphics.fillCircle(p.x, p.y, 4);
                    }
                    this.trailDotsPlaced = dotsThatShouldBeVisible;
                }
            },

            // what does oncomplete do?
            // right when the blip reaches the destination, we stop the pulse ring
            onComplete: () => {
                this.pulseRing.destroy(); // stop the pulsing ring
                this.showContinuePrompt('Arrived at ${to.label}');
                this.tryAutoAdvance();
            }

        });
    }
    showContinuePrompt(message)
    {
        this.add.text(this.scale.width / 2, this.scale.height - 40, message, {fontFamily:'Arial', fontSize: 18, color:'#F5EFE0', backgroundColor: '#10175E', padding: { x: 14, y: 8}}).setOrigin(0.5);
    }

    // NEXT SCENE PROMPT 
    tryAutoAdvance() 
    {
        if (this.nextScene && this.scene.manager.keys[this.nextScene])
        {
            this.time.delayedCall(700, () => {
                this.scene.start(this.nextScene);
            });
        }
        else if (this.nextScene)
        {
            console.warn(`CampusMap: nextScene "${this.nextScene}" isn't registered in main.js yet — staying on the map for now.`);
        }
    }



}