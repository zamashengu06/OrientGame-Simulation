/* This class presents the central data stored for every "predicament" scenario in the game.
To add a new scenario later - and a new entry in the same shape*/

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
            {id: 1, label: 'UCT BANK', correct: false},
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
    
    // it need to follow the same fortmat as above please
    
    careerServices: {      //zama
        levelId: 1,
        dialogueLines: [
            "I have an interview for a bursary opportunity coming up next week and I need some help preparing for the interview!",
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
            "I could use some help! I need extra-time for my tests and exams",
            "Where can I find out more about the disability support services at UCT?"
        ],
        speechTimer: 5000,

        choices: [
            {id: 1, label: 'NEW LT', correct: false},
            {id: 2, label: 'Steve Biko', correct: true},
            {id: 3, label: 'Oppenheimer', correct: false},
            {id: 4, label: 'Ghetto cafe', correct: false},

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

//     studentWellness: {
//     levelId: 3,
//     dialogueLines: [
//         "I haven't been feeling like myself lately...",
//         "Is there somewhere on campus I can go if I need to talk to someone, or just get checked out?"
//     ],
//     speechTimer: 5000,

//     choices: [
//         { id: 1, label: 'Campus Security', correct: false },
//         { id: 2, label: 'IT Help Desk', correct: false },
//         { id: 3, label: 'Student Wellness', correct: true },
//         { id: 4, label: 'Sports Centre', correct: false },
//     ],

//     onCorrect: {
//         destination: 'StudentWellness',
//         campusMap: {
//             from: 'SarahBaartmanHall',
//             to: 'StudentWellness',
//             nextScene: 'DestinationDialogue'
//         }
//     }
// },

    

};

//all the scenrio keys that belong to a given level
export function getScenarioKeysForLevel(levelId) {
    return Object.entries(Scenarios)
        .filter(([, scenario]) => scenario.levelId === levelId)
        .map(([key]) => key);
}

//level 1 is always open, any later level unlocks once every scenario belonging to the previous level has been completed by the player.
export function isLevelUnlocked(levelId, completedScenarios = []) {
    if(levelId == 1 || levelId == 2) return true;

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