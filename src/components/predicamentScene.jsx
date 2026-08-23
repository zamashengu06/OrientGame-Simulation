import "./predicamentScene.css";
import React, { useEffect, useState } from "react";
import background from "/assets/image.png";
import StaticAvatar from "./StaticAvatar";

//timing how long the dialogue is on the screen - enough time for the user to read before moving on to the next scene
const timer_firstSpeechBubble = 5000;   
const timer_secondSpeechBubble = 5000;

function PredicamentScene ({ onComplete }) {
    const [bubbleStep, setBubbleStep]  = useState(1);    // 1 = first  line, 2 = second line

    useEffect(() => {
        const  firstTimer = setTimeout(() => {
            setBubbleStep(2);    //once dialogue 1's time runs out we set it to the next step, the step being the next bubble dialogue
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
        <div className="predicamentScene-root">
            <img src={background} alt="UCT background"  className="predicamentScene-bg" />
            <div className="predicamentScene-scrim" />

            <div className="predicamentScene-dialogue-wrap">

                <div className="predicamentScene-avatar-left">
                   <StaticAvatar scale={0.35}/>
                </div>
                
                <div className="predicamentScene-bubble">
                       {bubbleStep === 1
                            ? "I'm so worried..i need your help"
                            : "I'm in need of funding...where can i get assistance to any funding opportunities here at UCT?"}
                </div>
            </div>
        </div>
    );
}

export default PredicamentScene;