import { useEffect, useRef, useState } from "react";
import { ATLAS_IMAGE, ATLAS_SIZE, CANVAS_SIZE, FRAMES, EYE_FRAMES, VISIBLE_BOUNDS } from "./avatarFrames";

function SpriteLayer({ frame, spriteSourceSize, z }) {
  return (
    <div
      style={{
        position: "absolute",
        left: spriteSourceSize.x,
        top: spriteSourceSize.y,
        width: spriteSourceSize.w,
        height: spriteSourceSize.h,
        backgroundImage: `url(${ATLAS_IMAGE})`,
        backgroundPosition: `-${frame.x}px -${frame.y}px`,
        backgroundSize: `${ATLAS_SIZE.w}px ${ATLAS_SIZE.h}px`,
        backgroundRepeat: "no-repeat",
        zIndex: z,
      }}
    />
  );
}

// Handles the blinking animation on its own, so the rest of the avatar stays still
function BlinkingEyes({ z }) {
  const [eyeFrameIndex, setEyeFrameIndex] = useState(0); // 0 = eyes open
  const timeoutRef = useRef(null);

  useEffect(() => {
    scheduleNextBlink();
    return () => clearTimeout(timeoutRef.current);
  }, []);

  function scheduleNextBlink() {
    const delay = 2000 + Math.random() * 2000; // random 2-4 sec, same as her Phaser code
    timeoutRef.current = setTimeout(playBlink, delay);
  }

  function playBlink() {
    let frame = 0;
    const msPerFrame = 1000 / 24; // 24fps, matching her animation

    const step = () => {
      setEyeFrameIndex(frame);
      frame++;
      if (frame < EYE_FRAMES.length) {
        timeoutRef.current = setTimeout(step, msPerFrame);
      } else {
        setEyeFrameIndex(0); // back to eyes open
        const doubleBlink = Math.random() < 0.25; // 1-in-4 chance, same as her code
        timeoutRef.current = setTimeout(
          doubleBlink ? playBlink : scheduleNextBlink,
          doubleBlink ? 100 : 0
        );
      }
    };
    step();
  }

  const { frame, spriteSourceSize } = EYE_FRAMES[eyeFrameIndex];
  return <SpriteLayer frame={frame} spriteSourceSize={spriteSourceSize} z={z} />;
}

export default function StaticAvatar({ scale = 0.16 }) {
  const visibleWidth = VISIBLE_BOUNDS.w * scale;
  const visibleHeight = VISIBLE_BOUNDS.h * scale;

  return (
    <div style={{ position: "relative", width: visibleWidth, height: visibleHeight, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: -VISIBLE_BOUNDS.y*scale,
          left: -VISIBLE_BOUNDS.x*scale,
          width: CANVAS_SIZE.w*scale,
          height: CANVAS_SIZE.h*scale,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: CANVAS_SIZE.w,
            height: CANVAS_SIZE.h,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <SpriteLayer {...FRAMES.body} z={1} />
          <SpriteLayer {...FRAMES.hair} z={2} />
          <SpriteLayer {...FRAMES.top} z={3} />
          <SpriteLayer {...FRAMES.bottom} z={4} />
          <SpriteLayer {...FRAMES.smilingFace} z={5} />
          <BlinkingEyes z={6} />
        </div>
     </div>
    </div>
  );
}