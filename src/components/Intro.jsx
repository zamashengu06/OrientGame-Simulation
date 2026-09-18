import "./Intro.css";   //importing the styling rules 
import React, { useEffect, useState } from "react";
import { Home } from "lucide-react";
import welcomepage from "/assets/Welcoming.png"; 
import {Game} from "../game/scenes/Game";
import { Preloader } from "../game/scenes/Preloader";  
import AvatarPreview from "../components/AvatarPreview";

const timer_for_welcomepage = 4000;   //basically how long the welcome screen stays up before moving on

export default function intro({ onIntroComplete, onGoHome }) { //this controls which of the 3 screens is currently showing between the welcome background or the prompting the user for their name or the speech bubble.

    const [step, setStep] = useState("welcome");  // step ="welcome", we are currently on the welcome screen | setStep() - change which screen we are on 
    const [name, setName] = useState("");   //useState is empty because the player hasnt yet typed the name, one they do, setName will update it 

    useEffect(() => {   ///once the component is loaded, we are going to? 
        if(step !== "welcome") return;    //Asking whether the current screen we are on is not the welcome screen (return - to not start the welcome page timer)
        const timer = setTimeout(() => setStep("name"), timer_for_welcomepage);       // we wait 2.5 seconds(to showcase the welcome screen with the avatar) then change the current step to the name scene(where we prompt the user for the name)
        return () => clearTimeout(timer);   //cleanup the timer- cancel
    }, [step]); 

    function userName(e) {          
        e.preventDefault();         //preventing the form from refreshing the page 
        if(!name.trim()) return;    //checking whether a name was entered - and making sure the user cant continue without typing in a name 
        setStep("confirm");         //After entering the name and clicking continue, we move to the confirmation screeen.
    }

    function confirmation() {
        onIntroComplete(name.trim());   // the introduction is finished and the player has entered a name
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

            {step === "name" && (   // condition rending  - only show when step equals name
                <form className="intro-card" onSubmit={userName}>  {/*when the user submits this form(intro-card), run the userName function*/}
                    <h2 className="intro-card-title">Name your avatar</h2>    {/*displays the question prompting them to enter the name- intro-card-title controls how that text is gonna look*/}
                    <input  // the input box where the player types their name.
                       className="Intro-input"
                       type="text"
                       value={name}   //the text displayed inside the input box should come from the name state
                       onChange={(e) => setName(e.target.value)}   // detecting when the user is typing - everytime the user changes what is inside the input, update name
                       placeholder = "Enter your name"
                       autoFocus    //automatically put the cursor in this input box
                       maxLength={20}   // limiting the name length
                    />
                    <button className="intro-btn" type="submit">    {/*creation of our continue button*/}
                        Continue
                    </button>
                </form>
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

