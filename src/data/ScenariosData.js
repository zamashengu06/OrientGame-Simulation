/* This class presents the central data stored for every "predicament" scenario in the game.
To add a new scenario later - and a new entry in the same shape*/

import { getLevelItems } from "../database/levelContent";
import { Destinations } from "./Destinationsdata";

export  const Scenarios = {
    financialAid: {
        levelId: 1,
        dialogueLines: [
            "I'm really worried about funding my studies...I need your help.",
            "Where can I go to find out about what funding opportunities are available to me at UCT?"

        ],
        speechTimer: 5000,

        //choices
        choices: [
            {id: 1, label: 'UCT Bank', correct: false},
            {id: 2, label: 'BackABuddy', correct: false},
            {id: 3, label: 'Financial Aid', correct: true},
            {id: 4, label: 'Pay N Connect', correct: false},

        ],

        //after picking the right choice
        onCorrect: {
            destination: 'FinancialAid',
            campusMap: {
                from: 'SarahBaartmanHall',
                to: 'FinancialAid',
                nextScene: 'DestinationDialogue'
            }
        }

        
    },
    
    
    careerServices: {     
        levelId: 1,
        dialogueLines: [
            "I have an interview coming up next week. I feel anxious and I need some help preparing for the interview!",
            "Where can I go to get help with interview preperations and learn about developing my employability skills, and access support for planning my future career. "
        ],
        speechTimer: 5000,

        choices: [
            {id: 1, label: 'UCT Reception', correct: false},
            {id: 2, label: 'Career Services', correct: true},
            {id: 3, label: 'Student Records Office', correct: false},
            {id: 4, label: 'UCT Writing Centre', correct: false},

        ],

         onCorrect: {
            destination: 'CareerServices',
            campusMap: {
                from: 'FinancialAid',
                to: 'CareerServices',
                nextScene: 'DestinationDialogue'
            }
         }
        
        
    },

    disabilityServices: { 
        levelId: 1,
        dialogueLines: [
            "I often struggle to complete my tests and exams within the allocated time and may require additional time",
            "Where can I find out more about support or accommodations available for students who need extra time during assessments"
        ],
        speechTimer: 5000,

        choices: [
            {id: 1, label: 'Disability Services', correct: true},
            {id: 2, label: 'UCT Writing Centre', correct: false},
            {id: 3, label: 'Student Wellness Services', correct: false},
            {id: 4, label: 'UCT Main Library', correct: false},

        ],

        onCorrect: {
            destination: 'DisabilityServices',
            campusMap: {
                from: 'CareerServices',
                to: 'DisabilityServices',
                nextScene: 'DestinationDialogue'
            }
        }
        

    },

};

//all the scenrio keys that belong to a given level
export function getScenarioKeysForLevel(levelId) {
    return Object.entries(Scenarios)
        .filter(([, scenario]) => scenario.levelId === levelId)
        .map(([key]) => key);
}

//level 1 is always open, any later level unlocks once every scenario belonging to the previous level has been completed by the player.
export function isLevelUnlocked(levelId, completedScenarios = []) {
    if(levelId == 1) return true;

    const previousLevelScenarios = getScenarioKeysForLevel(levelId - 1);

    if (previousLevelScenarios.length === 0) return false;

    return previousLevelScenarios.every((key) => completedScenarios.includes(key));

}

// one global ordered list of every scenario across all levels, sorted by
// levelId then by the order they were written within that level.
export function getAllScenarioKeysOrdered() {
    return Object.entries(Scenarios)
        .sort(([,a], [,b]) => a.levelId - b.levelId)
        .map(([key]) => key);
}

// what comes right after this scenario
// returns null if this was the very last scenario (nothing left to play).
export function getNextScenarioId(currentScenarioId) {
    const order = getAllScenarioKeysOrdered();
    const currentIndex = order.indexOf(currentScenarioId);

    if(currentIndex === -1 || currentIndex === order.length -1) {
        return null;
    }
    return order[currentIndex + 1];
}

export async function loadLevelContent() {
    try {
        const docs = await getLevelItems("level1");
        docs.forEach(({ id, kind, order, ...content}) => {
            if (kind === "scenario") Scenarios[id] = content;
            else if (kind === "destination") Destinations[id.replace("dest-", "")] = content;

        });

    }catch (e) {
        console.warn("Level 1: using local content", e);
    }
}