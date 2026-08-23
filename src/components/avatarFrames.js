export const ATLAS_IMAGE = "/assets/avatar/Avatar_source.png";
export const ATLAS_SIZE = { w: 3368, h: 3946 };
export const CANVAS_SIZE = { w: 3508, h: 2480 };
export const VISIBLE_BOUNDS = {x: 467, y: 611, w: 2535, h: 1450};

export const FRAMES = {
  body: {
    frame: { x: 1, y: 1, w: 775, h: 1422 },
    spriteSourceSize: { x: 1356, y: 639, w: 775, h: 1422 },
  },
  hair: {
    frame: { x: 1, y: 3069, w: 1997, h: 792 },
    spriteSourceSize: { x: 476, y: 613, w: 1997, h: 792 },
  },
  top: {
    frame: { x: 2000, y: 3069, w: 1367, h: 876 },
    spriteSourceSize: { x: 609, y: 611, w: 1367, h: 876 },
  },
  bottom: {
    frame: { x: 778, y: 1, w: 463, h: 454 },
    spriteSourceSize: { x: 1464, y: 1440, w: 463, h: 454 },
  },
  smilingFace: {
    frame: { x: 1984, y: 2660, w: 529, h: 247 },
    spriteSourceSize: { x: 1513, y: 823, w: 529, h: 247 },
  },
};

// All 12 blink frames, in order — same sequence her Phaser animation uses
export const EYE_FRAMES = [
  { frame: { x: 1243, y: 1, w: 1503, h: 407 }, spriteSourceSize: { x: 1508, y: 889, w: 1503, h: 407 } },
  { frame: { x: 1, y: 1425, w: 1501, h: 407 }, spriteSourceSize: { x: 1510, y: 889, w: 1501, h: 407 } },
  { frame: { x: 1504, y: 1425, w: 1500, h: 407 }, spriteSourceSize: { x: 1511, y: 889, w: 1500, h: 407 } },
  { frame: { x: 1, y: 1834, w: 1498, h: 407 }, spriteSourceSize: { x: 1513, y: 889, w: 1498, h: 407 } },
  { frame: { x: 1501, y: 1834, w: 1495, h: 407 }, spriteSourceSize: { x: 1516, y: 889, w: 1495, h: 407 } },
  { frame: { x: 1, y: 2243, w: 1506, h: 415 }, spriteSourceSize: { x: 1505, y: 881, w: 1506, h: 415 } },
  { frame: { x: 1, y: 2243, w: 1506, h: 415 }, spriteSourceSize: { x: 1505, y: 881, w: 1506, h: 415 } },
  { frame: { x: 1501, y: 1834, w: 1495, h: 407 }, spriteSourceSize: { x: 1516, y: 889, w: 1495, h: 407 } },
  { frame: { x: 1509, y: 2243, w: 1498, h: 407 }, spriteSourceSize: { x: 1513, y: 889, w: 1498, h: 407 } },
  { frame: { x: 1, y: 2660, w: 1500, h: 407 }, spriteSourceSize: { x: 1511, y: 889, w: 1500, h: 407 } },
  { frame: { x: 1, y: 1425, w: 1501, h: 407 }, spriteSourceSize: { x: 1510, y: 889, w: 1501, h: 407 } },
  { frame: { x: 1243, y: 1, w: 1503, h: 407 }, spriteSourceSize: { x: 1508, y: 889, w: 1503, h: 407 } },
];