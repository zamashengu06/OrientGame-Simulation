/* This class presents the central data stored for every "predicament" scenario in the game.
To add a new scenario later - and a new entry in the same shape*/

export  const Scenarios = {
    financialAid: {
        levelId: 1,
        dialogueLines: [
            "I am so worried...i need your help",
            "I  am in need of funding, where do i go to get assistance to any funding opportunities?"

        ],
        speechTimer: 5000,


        //choices
        choices: [
            {id: 1, label: 'UCT BANK', correct: false},
            {id: 2, label: 'BackUpBuddy', correct: false},
            {id: 3, label: 'Financial Aid', correct: true},
            {id: 4, label: 'Pay n Connect', correct: false},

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
    
    /*careerServices: {      //zama
        levelId: 1,
        dialogueLines: [
            "placeholder line 1",
            "placeholder line 2"
        ],
        speechTimer: 5000,

        choices: [
            {id: 1, label: 'option A', correct: false},
            {id: 2, label: 'career services}
        ]

        
        
    },*/

    disabilityServices: {     /// me ooo
        levelId: 2,
        dialogueLines: [
            "I need your help",
            "Do you perhaps know where can i enquire about the disability services that uct offers"
        ],
        speechTimer: 5000,

        choices: [
            {id: 1, label: 'New LT', correct: false},
            {id: 2, label: 'Steve Biko', correct: true},
            {id: 3, label: 'Oppenheimer', correct: false},
            {id: 4, label: 'Ghetto cafe', correct: false},

        ],

        onCorrect: {
            destination: 'disabilityServices',
            campusMap: {
                from: 'FinancialAid',
                to: 'DisabilityServices',
                nextScene: 'DestinationDialogue'
            }
        }
        

    },

    //studentWellness: {      //Blessings
        //levelId: 2,   
        
    //},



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