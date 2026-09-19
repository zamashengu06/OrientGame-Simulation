import React, { useEffect, useState, useCallback } from "react";
import { preloadAvatarAtlas } from "./AvatarPreview";
import { gameState } from "../game/gameState";
import { 
  Play,
  Settings,
  X,
  Volume2,
  VolumeX,
  Music,
  HelpCircle,
  Trophy,
  LogOut,
} from "lucide-react";


// we are navigating to the folder that has the svg files we need 
// anything in public/ gets automatially served as-is at the site root
//import bgUrl from "/assets/homepage-background.png";
//import logoUrl from "/assets/gamelogo.svg";

/**
 * SciQuest — Homepage / Main Menu
 * This whole screen lives in React, not Phaser. React should own all the menu 
 * and screens and Phaser only the actual interactive game canvas once you hit PLay
 */ 

// this is how long the fake loading bar takes to fill up (millisecs)
const TOTAL_LOAD_MS = 3500;

//keeps track of whether the homepage has already finished loading
let homepageHasLoaded = false;

// HOMEPAGE REACT COMPONENT
export default function HomePage({ onPlay }) {
  //on Play is a function passed dwon from App.jsx
  // when we call it --> switches the screen over to the phaser game
  // const [progress, setProgress] = useState(0); // loading bar is filled from 0% to 100%
  // const [ready, setReady] = useState(false); // once 100%, goes to the main menu
  const [progress, setProgress] = useState(
    homepageHasLoaded ? 100 : 0
  );
  const [ready, setReady] = useState(homepageHasLoaded);

  const [settingsOpen, setSettingsOpen] = useState(false); // settings popup
  const [soundOn, setSoundOn] = useState(gameState.soundOn); // not yet wired to real audio yet; just UI
  const [musicOn, setMusicOn] = useState(gameState.musicOn); // placeholder for now
  const [howToPlayOpen, setHowToPlayOpen] = useState(false); // opens/closes to display "how to play" in settings
  const [toast, setToast] = useState(null); // popup message

  // this runs once when the homepage first loads. its when the loading bar shows
  useEffect(() => {
    // if the homepage has already loaded before,
    // dont show the loading bar again.
    if (homepageHasLoaded) {
      preloadAvatarAtlas();
      return;
    }

    // first time opening the homepage:
    preloadAvatarAtlas(); // starts the wamr up in the background
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const pct = Math.min(100, ((now - start) / TOTAL_LOAD_MS) * 100);
      setProgress(pct);
      if (pct < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        homepageHasLoaded = true;
        setTimeout(() => setReady(true), 250);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  }, []);

  // CSS STYLE TAG: this is where the all the CSS lives - bsically for styling and arranging

  return (
    <div className="og-root">
      <style>{` 
        .og-root { /* all our colours */
          --sandstone: #C9A868;
          --sandstone-light: #E4D3A5;
          --fynbos: #4F6B4A; 
          --fynbos-light: #7A9873;
          --ink: #10175E;
          --parchment: #F5EFE0;
          --ember: #E3A857;
          --ember-dark: #B9822F;

          position: relative;
          width: 100%;
          min-height: 100vh;
          overflow: hidden;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          color: var(--parchment);
        }

        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap');

        .og-bg-img { /* backgroung image */
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 65%;
          z-index: 0;
        }

        .og-scrim {
          position: absolute;
          inset: 0;
          z-index: 1;
          background: linear-gradient(
            180deg,
            rgba(16, 23, 94, 0) 0%,
            rgba(16, 23, 94, 0.1) 45%,
            rgba(16, 23, 94, 0.5) 78%,
            rgba(16, 23, 94, 0.75) 100%
          );
        }

        .og-content { /* the content wrapper */
          position: relative;
          z-index: 5;
          width: 100%;
          min-height: 100vh;
        }
        /* The small caps text at the very top ("UCT SCIENCE FACULTY..."). */
        .og-eyebrow {
          position: absolute;
          top: clamp(1.1rem, 4vh, 2rem);
          left: 0;
          right: 0;
          text-align: center;
          letter-spacing: 0.28em;
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--sandstone-light);
          text-shadow: 0 2px 4px rgba(16,23,94,0.9), 0 2px 12px rgba(16,23,94,0.75) ;
        }

        /* Settings — small circular button, top left */
        .og-settings-fab {
          position: absolute;
          top: clamp(1rem, 4vh, 1.75rem);
          left: clamp(1rem, 4vw, 2rem);
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid rgba(245,239,224,0.35);
          background: rgba(16,23,94,0.35);
          backdrop-filter: blur(4px);
          color: var(--parchment);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.15s ease, background 0.15s ease;
        }
        .og-settings-fab:hover {
          background: rgba(16,23,94,0.55);
          transform: translateY(-2px);
        }
        .og-settings-fab:focus-visible {
          outline: 2px solid var(--sandstone-light);
          outline-offset: 3px;
        }

        /* SciQuest Logo — large, and low on the stairs */
        .og-logo {
          position: absolute;
          left: 50%;
          bottom: clamp(-8%, -5vh, -3%);
          transform: translateX(-50%);
          width: min(760px, 95vw);
          height: auto;
          filter: drop-shadow(0 8px 22px rgba(16,23,94,0.5));
          animation: og-fade-up 0.6s ease both;
        }
        @media (prefers-reduced-motion: reduce) {
          .og-logo, .og-play-side { animation: none; }
        }
        @keyframes og-fade-up {
          from { opacity: 0; transform: translateX(-50%) translateY(14px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }

        /* Loading bar — centered on screen while assets load */
        .og-load-wrap {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .og-trail-track {
          width: min(420px, 82vw);
          height: 6px;
          border-radius: 999px;
          background: rgba(245,239,224,0.2);
          position: relative;
          overflow: hidden;
        }
        .og-trail-fill {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, var(--fynbos-light), var(--ember));
          transition: width 0.1s linear;
        }
        .og-load-pct {
          font-size: 0.8rem;
          letter-spacing: 0.08em;
          font-weight: 700;
          color: #FFFFFF;
          margin-top: 0.5rem;
          text-shadow: 0 2px 10px rgba(16,23,94,0.85), 0 0 8px rgba(16,23,94,0.5);
        }

        /* Play — on the right side, top right so it doesnt hide building */
        .og-play-side {
          position: absolute;
          left: 41%;
          bottom: 2rem;
          transform: translateX(-50%);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: clamp(190px, 20vw, 260px);
          padding: 1.35rem 1.5rem;
          border-radius: 999px;
          font-weight: 700;
          font-size: 1.4rem;
          border: none;
          cursor: pointer;
          background: linear-gradient(180deg, var(--ember), var(--ember-dark));
          color: var(--ink);
          box-shadow: 0 8px 24px rgba(227,168,87,0.45);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          animation: og-fade-in-play 0.6s ease both;
        }
        .og-play-side:hover { transform: translateY(-2px); }
        .og-play-side:active { transform: translateY(0); }
        @keyframes og-fade-in-play {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .og-play-side:focus-visible {
          outline: 2px solid var(--sandstone-light);
          outline-offset: 3px;
        }
        /* on small devices to avoid any images (play) being pinned or overlapping*/
        @media (max-width: 640px) {
          .og-play-side {
            right: 50%;
            top: auto;
            bottom: clamp(1.25rem, 4vh, 2rem);
            transform: translateX(50%);
            width: min(230px, 62vw);
          }
          .og-play-side:hover, .og-play-side:active {
            transform: translateX(50%);
          }
          .og-logo {
            bottom: clamp(18%, 24vh, 28%);
          }
        }
        /*  settings popup */
        .og-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(16,23,94,0.72);
          backdrop-filter: blur(3px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 20;
          padding: 1rem;
        }
        .og-modal {
          background: var(--parchment);
          color: var(--ink);
          border-radius: 14px;
          width: min(420px, 100%);
          padding: 1.5rem;
          box-shadow: 0 20px 60px rgba(0,0,0,0.4);
        }
        .og-modal-title {
          font-family: 'Fraunces', serif;
          font-size: 1.3rem;
          font-weight: 700;
          margin: 0 0 0.9rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .og-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.65rem 0;
          border-bottom: 1px solid rgba(16,23,94,0.1);
        } /*  sound and music */
        .og-toggle {
          width: 42px;
          height: 24px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
          position: relative;
          background: rgba(16,23,94,0.2);
          transition: background 0.15s ease;
        }
        .og-toggle[data-on="true"] { background: var(--fynbos); }
        .og-toggle-dot {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          transition: transform 0.15s ease;
        }
        .og-toggle[data-on="true"] .og-toggle-dot { transform: translateX(18px); }

        .og-htp-toggle {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: transparent;
          border: none;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--ink);
          cursor: pointer;
          padding: 0.65rem 0;
        }
        .og-htp-body {
          font-size: 0.85rem;
          line-height: 1.5;
          color: rgba(16,23,94,0.8);
          padding-bottom: 0.5rem;
        }
        .og-htp-body ul { margin: 0.4rem 0 0; padding-left: 1.1rem; }

        .og-icon-btn {
          background: transparent;
          border: none;
          cursor: pointer;
        }

        .og-toast {
          position: fixed;
          bottom: 1.5rem;
          left: 50%;
          transform: translateX(-50%);
          background: var(--ink);
          color: var(--parchment);
          padding: 0.6rem 1.1rem;
          border-radius: 999px;
          font-size: 0.82rem;
          box-shadow: 0 10px 30px rgba(0,0,0,0.35);
          z-index: 30;
        }
      `}</style>

      <img src="/assets/homepage-background.png" alt="" aria-hidden="true" className="og-bg-img" />
      <div className="og-scrim" />

      <div className="og-content">
        <p className="og-eyebrow">UCT Science Faculty · Orientation</p>

        {/* while we're loading --> prgress bar --> then once ready flips to true, swap it out for main menu*/}
        {!ready ? (
          <div className="og-load-wrap">
            <div className="og-trail-track">
              <div className="og-trail-fill" style={{ width: `${progress}%` }} />
            </div>
            <p className="og-load-pct">ARE YOU READY KIDS? I CAN'T HEAR YOUUU… {Math.floor(progress)}%</p>
          </div>
        ) : (
          <>
            <img src="/assets/gamelogo.svg" alt="SciQuest" className="og-logo" />

            <button
              className="og-play-side"
              onClick={() => (onPlay ? onPlay() : showToast("Starting game…"))}
            >
              <Play size={26} /> Play
            </button>

            <button
              className="og-settings-fab"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
            >
              <Settings size={20} />
            </button>
          </>
        )}
      </div>

      {settingsOpen && (
        <div className="og-modal-backdrop" onClick={() => setSettingsOpen(false)}>
          <div className="og-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="og-modal-title">
              Settings
              <button
                className="og-icon-btn"
                style={{ color: "var(--ink)", opacity: 0.6 }}
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
              >
                <X size={20} />
              </button>
            </h2>

            <div className="og-row">
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />} Sound effects
              </span>
              <button
                className="og-toggle"
                data-on={soundOn}
                onClick={() => {
                  setSoundOn((v) => {
                    const newValue = !v;
                    gameState.soundOn = newValue;
                    return newValue;
                  });
                }}
                aria-label="Toggle sound effects"
              >
                <span className="og-toggle-dot" />
              </button>
            </div>

            <div className="og-row">
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Music size={17} /> Music
              </span>
              <button
                className="og-toggle"
                data-on={musicOn}
                onClick={() => {
                  setMusicOn((v) => {
                    const newValue =!v;
                    gameState.musicOn = newValue;
                    return newValue; 
                  });

                }}
                aria-label="Toggle music"
              >
                <span className="og-toggle-dot" />
              </button>
            </div>

            {/* How to play*/}
            <button
              className="og-htp-toggle"
              onClick={() => setHowToPlayOpen((v) => !v)}
            >
              <HelpCircle size={17} /> How to play
            </button>

            {howToPlayOpen && (
              <div className="og-htp-body">
                <p>
      <strong>Welcome to UCT! 🎓✨</strong>
    </p>

    <p>
      Your journey starts here! Explore campus, make the right choices,
      and discover the people and places that will help you thrive at UCT.
    </p>

    <p>
      🗺️ <strong>Level 1 — Find Your Support</strong><br />
      Discover UCT’s support services and learn where to go when you need a helping hand.
    </p>

    <p>
      🛡️ <strong>Level 2 — Stay Safe & Settled</strong><br />
      Learn about health, safety and campus living as you find your feet at UCT.
    </p>

    <p>
      👋 <strong>Level 3 — Meet the Important People</strong><br />
      Get to know the people who can guide, support and help you along your UCT journey.
    </p>

    <p>
      👋 <strong>Level 4 — Master the UCT systems</strong><br />
      Put your technical knowledge to the test as you learn how to navigate essential UCT systems.
    </p>

    <p>
      🎓 <strong>Complete all four levels, earn your graduation badge,
      and you’re ready to start your UCT adventure!</strong>
    </p>

    <p>
      <strong>Explore • Learn • Choose • Graduate 🎓</strong>
    </p>
              </div>
            )}

           <div
              style={{
                borderBottom: '1px solid rgba(16,23,94,0.1)'
              }}
            />

            {/* Leaderboards and Stats button */}
            <button
              className="og-htp-toggle"
              onClick={() => showToast("Leaderboards & stats are coming soon!")}
            >
              <Trophy size={17} /> Leaderboards & Stats
            </button>

            <div
              style={{
                borderBottom: '1px solid rgba(16,23,94,0.1)'
              }}
            />

            {/* Log out button */}
            <button
              className="og-htp-toggle"
              style={{ color: '#E04B4B' }}
              onClick={() => showToast("Log out isn't set up yet — no accounts exist!")}
            >
              <LogOut size={17} /> Log Out
            </button>
          </div>
        </div>
      )}
      

      
    </div>
  );
}