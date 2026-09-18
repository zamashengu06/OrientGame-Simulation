import "./Intro.css";   //importing the styling rules 
import React, { useEffect, useState } from "react";
import { Home } from "lucide-react";
import welcomepage from "/assets/Welcoming.png"; 
import {Game} from "../game/scenes/Game";
import { Preloader } from "../game/scenes/Preloader";  
import AvatarPreview from "../components/AvatarPreview";

const timer_for_welcomepage = 4000;   //basically how long the welcome screen stays up before moving on

export default function intro({ name, onIntroComplete, onGoHome}) {

    const [step, setStep] = useState("welcome");  // step ="welcome", we are currently on the welcome screen | setStep() - change which screen we are on 

    useEffect(() => {   ///once the component is loaded, we are going to? 
        if(step !== "welcome") return;    //Asking whether the current screen we are on is not the welcome screen (return - to not start the welcome page timer)
        const timer = setTimeout(() => setStep("confirm"), timer_for_welcomepage);       // we wait 2.5 seconds(to showcase the welcome screen with the avatar) then change the current step to the name scene(where we prompt the user for the name)
        return () => clearTimeout(timer);   //cleanup the timer- cancel
    }, [step]); 

    function confirmation() {
        onIntroComplete();   // the introduction is finished and the player has entered a name
    }

    return (     //where react decides what should appear on the screen 
        <div className="intro-root">               {/*the box that contains the entire introduction screen*/}
            {/* Home button  */}
      
            <button
                className="levels-home-btn"
                onClick={onGoHome}
                aria-label="Back to home"
            >
                <Home size={20} />
            </button>   
                           
            <img src={welcomepage} alt="" aria-hidden="true" className="intro-bg" />     {/*use the image provided for the welcoming intro - connect it to the  styling css which determines where and how big the background is*/}
            <div className="intro-scrim" />     

            {step === "welcome" && (   //condition rendering - only show the following if step equals welcome
                <div className="intro-avatar-center"><AvatarPreview mode = "body" width={220} height={340} avatarScale={0.2} /></div> //display the avatar in the center page of the welcome image - intro.css decides where the avatar is positioned 
            )}


            {step === "confirm" && (   // only show wen the current step is confirm
                <div className="intro-dialogue-wrap">   {/*container holding the avatar and speech bubble*/}
                 <div className="intro-avatar-circle intro-avatar-corner">     {/*avatar container - which there is 2 css classes that are useful to style and postion the avatar next to the speech bubble*/}
                    <AvatarPreview width={90} height={85} mode="face" faceOffsetX={15} faceOffsetY={50} />     {/*placing the avatar image inside the container*/}
                 </div>
                 

                 <div className="intro-bubble">   {/*creates the speech bubble container - css will control what its going to look like*/}
                    <p>
                        Hey, my  name is <strong>{name}</strong>, and this is my first day at UCT! I am so nervous yet so excited. I want to navigate UCT and I need your help. Ready to embark on this journey together?
                    </p>
                    <button className="intro-btn" onClick={confirmation}>   {/*creating another confirming button- after player clicks the button, we are now finished with the introduction.*/}
                        Yes, let's go!
                    </button>
                 </div>
                </div>
            )}
            </div>
    );
}

