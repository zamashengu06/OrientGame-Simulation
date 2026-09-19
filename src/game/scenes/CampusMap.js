import { EventBus } from "../EventBus";
import Phaser from 'phaser';
import { Scene } from "phaser";
import Timer from "../Timer.js"
import { soundManager } from '../SoundManager';
import { gameState } from "../gameState.js";
import { addPauseButton } from "../Pausebutton.js";
import { trackAttempt } from "../../database/progressService.js";

/* CampusMap scene:
a scene in Phaser is basically one full screen of the game like a slide in a slideshow
 */



// These are the BUILDING COORDINATES -- map image pixel space
// so we can be able to decipher the map coordinates of the buildings we want the avatar to move between

const MAP_IMAGE_WIDTH = 1584; // width of the image map
const MAP_IMAGE_HEIGHT = 672; // height of image map

const LOCATIONS = {
    SarahBaartmanHall: { x:545, y:220, label: 'Sarah Baartman Hall' },
    FinancialAid: { x:1151, y:379, label: 'Financial Aid'},
    PDHahn: { x: 602, y: 64, label:'PD Hahn'},
    SportsCentre: { x: 935, y: 165, label: 'Sports Centre' },
    Centlivres: {x: 309, y: 415, label: 'Centlivres'},
    JaggerLibrary: {x: 483, y: 221, label: 'Jagger Library'},
    Beattie: {x: 449, y: 335, label: 'Beattie'},
    DisabilityServices: {x: 554, y: 131, label: 'Disability Services'},
    CareerServices: {x:464, y:97, label: 'Career Services'},


    // will add more buildings here as we build more scenrio scenes)
};

// decoy buildings that will showup alongside the real destination for a given trip
const DECOYS_BY_ROUTE = {
    'SarahBaartmanHall->FinancialAid': ['JaggerLibrary', 'PDHahn', 'SportsCentre', 'Centlivres', 'Beattie','DisabilityServices','CareerServices'],
    'FinancialAid->CareerServices': ['JaggerLibrary', 'PDHahn', 'SportsCentre', 'Centlivres', 'Beattie','SarahBaartman','DisabilityServices'],
    'CareerServices->DisabilityServices': ['JaggerLibrary', 'PDHahn', 'SportsCentre', 'Centlivres', 'Beattie', 'FinancialAid','SarahBaartman'],
    
}

// ROUTES (the actual walking path between the two buildings):
// start --> point 1 --> point 2 --> ... --> end
const ROUTES = {
    'SarahBaartmanHall->FinancialAid': [
        { x: 615, y:251 }, // down the steps between AC Jordan and the Maths block
        { x: 763, y:321 }, // past Fuller Hall and nearing the steps to Rigby field
        { x: 728, y:378 }, // following the curve of the road (take a left)
        { x: 868, y:433 }, // towards the tunnel steps to middle
        { x: 937, y:474 }, // coming out the tunnel
        { x: 1024, y:427 }, // along the pathway pasing the white building
        { x: 1065, y:400 }, // nearing Kramer
    ],
    'FinancialAid->CareerServices': [
        { x: 1065, y:400 },
        { x: 1024, y:427 },
        { x: 937, y:474 },
        { x: 868, y:433 },
        { x: 728, y:378 },
        { x: 763, y:321 },
        { x: 615, y:251 },
        { x: 545, y:220 },
        { x: 548, y:174 },
        { x: 451, y:146 },
        { x: 483, y:118 },


    ],
    'CareerServices->DisabilityServices': [
        {x: 516, y: 85},
        {x: 548, y: 88},
        {x: 572, y: 104},

    ],
}

const TRAIL_DOT_COUNT = 22; // how many little dots make up the trail
const TRAVEL_DURATION_MS = 5000; // how long (in ms) the blip takes to travel from A to B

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
        this.scenarioId = data?.scenarioId ?? null;

        

        this.cameras.main.setBackgroundColor(0x000000)
    }


    

    // create() is where the scene actually gets built - it runs once after preload() finishes
    // mostly everything about this scene gets set up here

    create() 
    {
        this.maxScore = 10;
        this.attempts=0;
        this.answered = false;
        this.triedChoices = new Set();
        this.buildingRings = [];


        this.cameras.main.setBackgroundColor(0x000000); // fills the empty spaces with black
        this.setupMapScale();

        const from = LOCATIONS[this.fromKey];
        const to = LOCATIONS[this.toKey];

        if (!from || !to) // warning will show if we get from and to keys that arent in LOCATIONS list

        { 
            console.warn(`CampusMap: unknown loaction key. from="${this.fromKey}" to="${this.toKey}". Check LOCATIONS in CampusMap.js.`);

        }

        this.drawMapBackground();

        // where the player will start on 'marker' (not clickable)
        this.drawStartMarker(from);

        // building the list of buildings the player can actually click
        // real destination + decoys
        const routeKey = `${this.fromKey}->${this.toKey}`;
        const decoyKeys = DECOYS_BY_ROUTE[routeKey] ?? [];
        const clickableKeys = [this.toKey, ...decoyKeys];

        this.correctKey = this.toKey;
        this.hasArrived = false;

        clickableKeys.forEach((key) => {
            const loc = LOCATIONS[key];
            if (!loc) return;
            this.makeBuildingClickable(key, loc);

        });

        this.showMessage(`🧭Find your way to ${to.label} - tap the right building!`);
        
        this.timer = new Timer(this, {
                    x:80, y: 60, durationMs: 10000,  over:()=> this.handleTimeUp()
                , 
                timeOverMessage:{ text: "🧭Time's Over!! Heading to the right building!", 
                    marginRight: 410 , 
                    marginTop:122 ,
                    padX:18,
                    padY:10,
                    wrap: 300,
                    alignment: 'right',

                }
                
            }); 


        addPauseButton(this);
        // How does React know when a scene is ready and running?
        EventBus.emit('current-scene-ready', this);
        // via the EventBus


    }


    // we needed to scale the campus image to fit the gamecanvas -- this function shrinks it so it fits well 
    // i want to FIT the game canvas without cropping:
    setupMapScale()
    {
        const scaleX = this.scale.width / MAP_IMAGE_WIDTH;
        const scaleY = this.scale.height / MAP_IMAGE_HEIGHT;
        this.mapScale = Math.max(scaleX, scaleY); // 1.3 // max = cover(fill the screen but crops) min= contain(shows whole map)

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

    // ring showing where the player starts
    drawStartMarker(from)
    {
        const p = this.mapToScreen(from.x, from.y);
        const marker = this.add.circle(p.x, p.y, 9, 0x4F6B4A, 0);
        marker.setStrokeStyle(3, 0x4F6B4A);
    }

    // turns one building into a tappable ring using Phaser's add.circle() and setInteractive()
    makeBuildingClickable(key, loc) 
    {
        const p = this.mapToScreen(loc.x, loc.y);

        const ring = this.add.circle(p.x, p.y, 14, 0xE3A857, 0.18);
        ring.setStrokeStyle(3, 0xE3A857);
        ring.setInteractive({useHandCursor: true});
        
    // emits a slow pulse so it can be obvious these are the tappable ones
        this.tweens.add({
            targets: ring,
            scale: { from:0.9, to:1.15 },
            duration: 700,
            yoyo: true,
            repeat: -1,
        });


        
        ring.on('pointerover', () => ring.setStrokeStyle(4, 0xFFFFFF)); // makes it 'feel' clicked
        ring.on('pointerout', () => ring.setStrokeStyle(3, 0xE3A857));
        ring.on('pointerdown', () => this.handleBuildingClick(key, loc, ring)); // when clicked either it correct or incorrect and responds accordingly

        this.buildingRings.push({ key, loc, ring }); 
    }

    // when a building is clicked
    handleBuildingClick(key, loc, ring) 
    {
        if (this.hasArrived) return; //ignore taps once we're already travelling/done
        
        if (!this.triedChoices.has(key)) {
            this.triedChoices.add(key);
            this.attempts++;
        } else {
            soundManager.playWrong();
            return; // already tried this exact button before — ignore the click entirely
        }
        
        if (this.scenarioId) trackAttempt('level1', `${this.scenarioId}-map`, key === this.correctKey, false, this.attempts);

        
        if (key === this.correctKey)
        {
            //add the score based on the number of attempts
            const scoreAwarded = this.maxScore - this.attempts + 1;
            this.awardScore(scoreAwarded);

            this.hasArrived = true; 
            this.disableAllClickableRings();
            this.showMessage(`🎯Nice navigating! Heading to ${loc.label}...`);
            soundManager.playCorrect();
            this.timer.destroy();
            this.animateTravel(LOCATIONS[this.fromKey], loc); // make the avatar blip move
        } else {
            // quick shake + red flash, then let them try again

            ring.setStrokeStyle(3, 0xE04B4B);
            this.tweens.add({
                targets: ring,
                x: ring.x + 6,
                duration: 60,
                yoyo: true,
                repeat: 4,
                onComplete: () => ring.setStrokeStyle(3, 0xE3A857), // after a while, it goes back to normal
            });
            soundManager.playWrong();
            this.showMessage("That's not it — try another building, explorer!");
        }
    }

    handleTimeUp(){
        if(this.hasArrived) return;
        this.removeShowMessageText();

        this.hasArrived= true;
        if(this.scenarioId) trackAttempt('level1', `${this.scenarioId}-map`, false, true, this.attemps + 1);
        this.disableAllClickableRings();

        const scoreAwarded = 0;
        this.awardScore(scoreAwarded);

        
        const correctEntry = this.buildingRings.find(entry => entry.key === this.correctKey);
        if (correctEntry) {
            correctEntry.ring.setStrokeStyle(4, 0x4F6B4A);
            correctEntry.ring.setFillStyle(0x4F6B4A, 0.35);
        }
        // this.timer.destroy();

        //Travel to the correct building after the time is up
        const correctLoc = LOCATIONS[this.correctKey];
        // this.showMessage(` Heading to ${correctLoc.label}...This was the correct building.`);

        
        this.animateTravel(LOCATIONS[this.fromKey], correctLoc);
    }

    awardScore(score){
        gameState.sessionScore = (gameState.sessionScore || 0)+ score;
        
        EventBus.emit('score-updated', gameState.score + gameState.sessionScore);
    }

    // after the right choice is picked...
    disableAllClickableRings()
    {
        this.children.list.forEach((child) => {
            if (child.input) child.disableInteractive(); // of the list of clickable buildings, remove the feature from each one
        });
    }

    showMessage (text)
    {
        if (this.messageText) this.messageText.destroy(); // destroy any text before displaying
        if (this.messageBubble) this.messageBubble.destroy();
        const marginRight = 200;
        const marginTop = 120;
        const paddingX = 18;
        const paddingY = 10;

        this.messageText = this.add.text(0,0, text, {
            fontFamily: 'Arial', fontSize: 22, fontStyle: 'bold', color: '#10175E',
            wordWrap: { width:350 }, 
            align: 'right'
        } ).setDepth(51);

        const bubbleWidth = this.messageText.width + paddingX * 2;
        const bubbleHeight = this.messageText.height + paddingY * 2.5;
        const bubbleX = this.scale.width - marginRight - bubbleWidth;
        const bubbleY = marginTop;

        this.messageBubble = this.add.graphics().setDepth(50);
        this.messageBubble.fillStyle(0xF5EFE0, 0.92);
        // we want to make t bloo like a bubble of some sorts
        // so soft rouned corners
        this.messageBubble.fillRoundedRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, bubbleHeight / 2);
        this.messageBubble.lineStyle(2, 0xE3A857, 1);
        this.messageBubble.strokeRoundedRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, bubbleHeight / 2);
 
        this.messageText.setPosition(bubbleX + paddingX, bubbleY + paddingY);
 
    }

    removeShowMessageText(){
        if (this.messageText) 
            this.messageText.destroy();
    }

    // BUILD THE POINTS the blip needs to pass through
    buildPathPoints (from, to) 
    {
        const routeKey = `${this.fromKey}->${this.toKey}`; //start -> any waypoints from ROUTES -> end
        const waypoints = ROUTES[routeKey] ?? [];

        const rawPoints = [from, ...waypoints, to]; // put it together
        return rawPoints.map((p) => this.mapToScreen(p.x, p.y)); // and map to the campus map

    }

    // we need to work out the distance bet two points
    distanceBetween (a,b) 
    {
        return Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y);
    }

    // FIND ACTUAL X/Y POSITION:
    // lets us move the blip in a constant speed 
    getPointAtDistance (pathPoints, cumulativeLenghts, totalLength, distance)
    {
        const target = Phaser.Math.Clamp(distance, 0, totalLength);

        for (let i = 0; i < cumulativeLenghts.length - 1; i++)
        {
            if (target >= cumulativeLenghts[i] && target <= cumulativeLenghts[i + 1])
            {
                const segmentLength = cumulativeLenghts[i + 1] - cumulativeLenghts[i];
                const segmentT = segmentLength === 0 ? 0 : (target - cumulativeLenghts[i]) / segmentLength;

                return {
                    x: Phaser.Math.Linear(pathPoints[i].x, pathPoints[i + 1].x, segmentT),
                    y: Phaser.Math.Linear(pathPoints[i].y, pathPoints[i + 1].y, segmentT),
                };
            }
        }

        return pathPoints[pathPoints.length - 1]; 
    }

    // CREATION of the thing that will be travelling along the trail (either a dot or avatar head)
    createTravelBlip(startPoint)
    {
        if (this.textures.exists('avatar-head'))
        {
            const head = this.add.image(startPoint.x, startPoint.y, 'avatar-head');
            head.setDisplaySize(32, 32); // can be tweaked if the art looks too big or small
            head.setDepth(10);
            return head;

        
        }
        // if no avater head is used
        console.log('CampusMap: no "avatar-head" asset found yet — using a placeholder circle.');
        const circle = this.add.circle(startPoint.x, startPoint.y, 8, 0xE3A857);
        circle.setStrokeStyle(2, 0x10175E);
        circle.setDepth(10);
        return circle;
    }


    // MOVING BLIP + TRAIL
    // this is the heart of the whole feature!!! 
    // we are animating a dot travelling from the "from" building to the "to" building with little breadcrumn dots left behind to show the path it took.
    animateTravel(from, to) 
    {
        const pathPoints = this.buildPathPoints(from, to);
        const startPoint = pathPoints[0];

        // working out the length of each leg of the path
        const segmentLengths = [];
        for (let i = 0; i < pathPoints.length - 1; i++)
        {
            segmentLengths.push(this.distanceBetween(pathPoints[i], pathPoints[i + 1]));

        }
        const cumulativeLengths = [0];
        segmentLengths.forEach((len) => {
            cumulativeLengths.push(cumulativeLengths[cumulativeLengths.length -1 ] + len);
        });
        const totalLength = cumulativeLengths[cumulativeLengths.length -1];



        // we are using a GRPAHICS objects to make assets
        // we're using it to draw the little trail dots as the blip moves
        this.trailGraphics = this.add.graphics();

        // before the animation starts we need to work out all the trail dots positions in advance so they are evnly spaced
        // the dots gradually show as the blip travels
        this.trailPoints =[];
        for (let i = 0; i <= TRAIL_DOT_COUNT; i++) 
        {
            const t = i/TRAIL_DOT_COUNT;
            this.trailPoints.push(
                this.getPointAtDistance(pathPoints, cumulativeLengths, totalLength, t * totalLength)
            );
        }
        this.trailDotsPlaced = 0; // how many trail dots we've drawn so far

        // the moving blip itself: 
        this.blip = this.createTravelBlip(startPoint);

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
        const progressTracker = { t:0 };
        this.tweens.add({
            targets: progressTracker,
            t: 1, 
            duration: TRAVEL_DURATION_MS,
            ease: 'Sine.easeInOut',

            // so what does update do? -- it fires continously WHILE the tween is running
            // it connects the pulsing ring to the position of the blip and we turn on the trail dots
            onUpdate: () => {
                const point = this.getPointAtDistance(pathPoints, cumulativeLengths, totalLength, progressTracker.t * totalLength); // 0 to 1 - how far we are through the animation
                this.blip.x = point.x;
                this.blip.y = point.y;
                this.pulseRing.x = point.x;
                this.pulseRing.y = point.y;


                // this is where we work out how many trail dots should be visible by now,
                // has the effects of the trail 'growing' behind the blip
                const dotsThatShouldBeVisible = Math.floor(progressTracker.t * TRAIL_DOT_COUNT); 
                if (dotsThatShouldBeVisible > this.trailDotsPlaced)
                { 
                    for (let i = this.trailDotsPlaced; i < dotsThatShouldBeVisible; i++)
                    {
                        const p = this.trailPoints[i];
                        this.trailGraphics.fillStyle(0xFFFFFF, 0.8); 
                        this.trailGraphics.fillCircle(p.x, p.y, 4);
                    }
                    this.trailDotsPlaced = dotsThatShouldBeVisible;
                }
            },

            // what does oncomplete do?
            // right when the blip reaches the destination, we stop the pulse ring
            onComplete: () => {
                this.pulseRing.destroy(); // stop the pulsing ring
                //this.showContinuePrompt(`Arrived at ${to.label}`);
                this.tryAutoAdvance();
            }

        });
    }
    showContinuePrompt(message)
    {
       const centerX = this.scale.width / 2;
        const centerY = 90; // moved up from the bottom so it's easy to see
        const paddingX = 18;
        const paddingY = 12;
 
        const text = this.add.text(centerX, centerY, message, {
            fontFamily: 'Arial', fontSize: 18, fontStyle: 'bold', color: '#dfa103'
        }).setOrigin(0.5).setDepth(21);
 
        const boxWidth = text.width + paddingX * 2;
        const boxHeight = text.height + paddingY * 2;
 
        const box = this.add.graphics().setDepth(20);
        box.fillStyle(0xFFFFFF, 0.95);
        box.fillRoundedRect(centerX - boxWidth / 2, centerY - boxHeight / 2, boxWidth, boxHeight, 14);
    }

    // NEXT SCENE PROMPT 
    tryAutoAdvance() 
    {
        if (this.nextScene && this.scene.manager.keys[this.nextScene])
        {
            this.time.delayedCall(1000, () => {
                this.scene.start(this.nextScene, { scenarioId: this.scenarioId });   // changed here
            });
        }
        else if (this.nextScene)
        {
            console.warn(`CampusMap: nextScene "${this.nextScene}" isn't registered in main.js yet — staying on the map for now.`);
        }
    }



}