

export const LevelIntros = {
    1: {
        title: 'Welcome to Level 1',
        bodyLines: [
            "University life comes with challenges.",
            "Knowing where to find support can make all the difference.",
            "UCT has services to help students when they need it.",
        ],
        bullets: ['Know your options', 'Discover services available', 'Find you way around'],
        missionLines: [
            "Your mission:",
            "Complete the Destination Quest and figure out where to go.",
            "Choose the service, then find it on the campus map.",
            "Pick the correct destination to move forward, but watch out for the wrong buildings!",
            "Ready? Let's go!",
        ],
        nextScene: 'PredicamentScene', nextSceneData: {scenarioId:'financialAid'}
    },

    2: {
        title: 'Welcome to Level 2',
        bodyLines: [
            "You know your way around campus.",
            "But do you know what to do when real campus situations come up?",
        ],
        bullets: ['Safety', 'Personal Boundaries', 'Wellbeing'],
        missionLines: [
            "Your mission:",
            "Complete the Word Quest and uncover 9 hidden words.",
            "Click on a clue to reveal its answer spaces, then type your answer.",
            "Get it right to lock in the word and try to beat the clock!",
            "Ready? Let's go!",
        ],
        nextScene: 'CrosswordScene', nextSceneData: {scenarioId:'crossWordGame'},
    },
    3: {
        title: 'Welcome to Level 3',
        bodyLines: [
            "You've learned about the people who keep this campus running.",
            "But do you really understand to what they actually do?",
        ],
        bullets: ['Leadership', 'Who to Ask', 'Role description'],
        missionLines: [
            "Your mission:",
            "Complete the Match Quest — put your knowledge of UCT Science's VIPs to the test.",
            "First, match each person's picture to their correct title.",
            "Then, match each title to the role or responsibilities it belongs to.",
            "Get the matches right before time runs out to complete the level!",
            "Ready? Let's go!",
        ],
        nextScene: 'MatchingScene',nextSceneData: {scenarioId:'matchingGame'}
    }, 
    4: {
        title: 'Welcome to Level 4',
        bodyLines: [
            "UCT has some technical services like ICTS, PeopleSoft and Amathuba that you need to know about.",
            "Knowing what these serives offer is essential to your university life!",
        ],
        bullets: ['WIFI', 'Amathuba', 'PeopleSoft'],
        missionLines: [
            "Your mission:",
            "Complete Whack-a-Cateogry!",
            "Spin the wheel and decide whether each fact is true or false.",
            "Tap the correct answers before they disappear to earn points.",
            "Complete all four categories to see your final score.",
             "Ready? Lets go!",
        ],
        nextScene: 'CategoriesQuizScene',nextSceneData: {scenarioId:'whackAMoleGame'}
    }
};