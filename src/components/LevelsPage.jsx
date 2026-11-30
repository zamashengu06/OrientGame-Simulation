import { Levels } from "../data/LevelsData";
import "./LevelsPage.css";
import lockIcon from "/lock.png";
import gameLogo from "/assets/gamelogo.svg";
import scoreBadgeIcon from "/assets/scoreBadge.png";
import scoreLabelIcon from "/assets/score.png";
import levelsBackground from "/assets/homepage-background.png";
import { Home } from "lucide-react";

import { gameState } from "../game/gameState";
import { useEffect, useState } from "react";
import { EventBus } from "../game/EventBus";

export default function LevelsPage({ onSelectLevel, onGoHome }) {
    // onSelectLevel is a callback received from App.jsx, same relationship Intro has with onIntroComplete.
    // We don't need to receive "levels" as a prop right now since we're importing it directly here for testing -
    // this can move up to App.jsx later once level data comes from Firestore instead of a static file.
    const [score, setScore] = useState(gameState.score || 0);
    const [levels, setLevels] = useState(Levels);

    useEffect(() => {
        const handleScoreUpdate = (newScore) => setScore(newScore);
        const handleLevelsUpdated = () => setLevels([...Levels]);

        EventBus.on("score-updated", handleScoreUpdate);
        EventBus.on("levels-updated", handleLevelsUpdated);

        return () => {
            EventBus.off("score-updated", handleScoreUpdate);
            EventBus.off("levels-updated", handleLevelsUpdated);
        };
    }, []);

    return (
        <div
            className="levels-root"
            style={{ backgroundImage: `url(${levelsBackground})` }}
        >
            <div className="levels-scrim" />

            <img src={gameLogo} className="levels-logo"></img>

            <div className="score-badge">
                <img src={scoreBadgeIcon} className="score-badge-img" />
                <span className="score-badge-text">{score}</span>
                <img
                    src={scoreLabelIcon}
                    alt="score label"
                    className="score-label-img"
                />
            </div>

            {/* Home button */}
            <button
                className="levels-home-btn"
                onClick={onGoHome}
                aria-label="Back to home"
            >
                <Home size={20} />
            </button>

            <h2 className="levels-title">Select a Level</h2>

            <div className="levels-grid">
                {levels.map((level) => {
                    const unlocked = level.unlocked;

                    return (
                        // turning each object in the Levels array into a button
                        <button
                            key={level.id}
                            // required by React whenever rendering a list from .map()
                            className={`levels-btn ${
                                unlocked ? "unlocked" : "locked"
                            }`}
                            // conditional styling based on that level's own unlocked flag
                            disabled={!unlocked}
                            // native HTML attribute - blocks clicks and gives free accessibility behavior
                            onClick={() => onSelectLevel(level.id)}
                            // inline wrapper function - this is the "callback with an argument attached" pattern.
                            // we can't just write onClick={onSelectLevel} because that would pass the click event,
                            // not the level's id. Wrapping it lets us control exactly what gets passed up to App.jsx.
                        >
                            <span className="levels-btn-name">
                                {level.name}
                            </span>

                            <div className="levels-btn-row">
                                <span className="levels-btn-desc">
                                    {level.description}
                                </span>

                                <span
                                    className={`levels-btn-lock ${
                                        unlocked ? "hidden" : ""
                                    }`}
                                >
                                    <img src={lockIcon} />
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}