import "./PickingChoices.css";
import React, { useEffect, useState } from "react";
import background from "/assets/image.png";
import StaticAvatar from "./StaticAvatar";
import correctAnswer from "/assets/correctAnswer.wav";
import wrongAnswer from "/assets/wrongAnswer.wav";

//labeling the choices and whether it's correct or not 
const choices = [
    {id: 1, label: "UCT Bank", correct: false},
    {id: 2, label: "BackUpBuddy", correct: false},
    {id: 3, label: "Financial Aid", correct: true},
    {id: 4, label: "Pay n Connect", correct: false},

];


function PickingChoices ({onPickingComplete}) {
   const[clickedID, setClickedID] = useState(null);
   const[status, setStatus] = useState(null);     //"correct" | "wrong" | "null"

   function choiceClick(choice) {
       setClickedID(choice.id);
       if(choice.correct) {
          setStatus("correct");
          const correctAnswerSound = new Audio(correctAnswer);
          correctAnswerSound.play();
          setTimeout(() => {
            onPickingComplete();   //moving along to the next scene
          }, 1000);      //small pause so the green shows before moving on 
       }else {
        setStatus("wrong");
        const wrongAnswerSound = new Audio(wrongAnswer);
        wrongAnswerSound.play();
       }
   }

   function getButtonClass(choice) {
    if(clickedID !== choice.id) return "PickingChoices-btn";
    if(status === "correct") return "PickingChoices-btn PickingChoices-btn-correct";
    if(status === "wrong") return "PickingChoices-btn PickingChoices-btn-wrong";
    return "PickingChoices-btn";
   }

   return(
    <div className="PickingChoices-root">
        <img src={background} alt="UCT background" className="PickingChoices-bg" />
        <div className="PickingChoices-scrim" />

        <div className="PickingChoices-avatar-center">
            <StaticAvatar scale={0.35} />
        </div>

        <div className="PickingChoices-buttons-left">
            <button className={getButtonClass(choices[0])} onClick={() => choiceClick(choices[0])}>
                {choices[0].label}
            </button>
            <button className={getButtonClass(choices[1])} onClick={() => choiceClick(choices[1])}>
                {choices[1].label}
            </button>
        </div>

        <div className="PickingChoices-button-right">
            <button className={getButtonClass(choices[2])} onClick={() => choiceClick(choices[2])}>
                {choices[2].label}
            </button>
            <button className={getButtonClass(choices[3])} onClick={() => choiceClick(choices[3])}>
                {choices[3].label}
            </button>
        </div>
    </div>
   );
}

export default PickingChoices;