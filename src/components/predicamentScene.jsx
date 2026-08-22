import "./predicamentScene.css";
import React, { useEffect, useState } from "react";
import background from "/assets/image.png";
import avatar from "/assets/avatar.png";

const timer_firstSpeechBubble = 2500;
const timer_secondSpeechBubble = 2500;

function predicScene ({ onComplete }) {
    const [bubbleStep, setBubbleStep]  = useState(1);    // 1 = first  line, 2 = second line

    useEffect(() => {
        const  firstTimer = setTimeout(() => {
            setBubbleStep(2);
        }, timer_firstSpeechBubble);
    }, []);

    useEffect(() => {
        if (bubbleStep === 2)  {
            const secondTimer = setTimeout(()  => {
                onComplete();  //move to next scene
            }, timer_secondSpeechBubble);

            return () => clearTimeout(secondTimer);
        }
    }, [bubbleStep, onComplete]);

    return (
        <div className="predicament-root">
            <img src={background} alt="UCT background"  className="predicament-bg" />
            <div className="predicament-scrim" />

            <img src={avatar} alt="Player avatar" className="predicament-avatar-left" />

            <div className="predicament-bubble">
                {bubbleStep === 1
                ? "I'm so worried..i need your help"
                : "I'm in need of funding...where can i get assistance to any funding opportunities here at UCT"}
            </div>
        </div>
    );
}

export default PredicamentScene;