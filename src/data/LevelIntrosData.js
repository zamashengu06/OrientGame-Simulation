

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
            "Complete the Destination Quest — you'll be given a situation and need to figure out where to go.",
            "Choose the service you think can help, then navigate the campus map to find its location.",
            "Pick the correct destination to move forward, but watch out for the wrong buildings!",
            "Once you've found all three, you'll complete the level.",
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
            "Complete the Word Quest — you'll need to uncover words linked to three important areas.",
            "Click on a clue to reveal its answer spaces, then type your answer.",
            "Get it right to lock in the word, but a wrong answer means you'll have to try again.",
            "Find all 9 words across the three areas to complete the level.",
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
            "This one is a bit different - it's called Whack-a-Cateogry.",
            "A wheel will spin and land on one of four categories.",
            "Facts will appear - some true, some false.",
            "Tap the correct ones as fast as you can before they disappear to earn points.",
            "Be careful - wrong answers cost you points!",
            "Complete all four categories to see your final score.",
             "Ready? Lets go!",
        ],
        nextScene: 'CategoriesQuizScene',nextSceneData: {scenarioId:'whackAMoleGame'}
    }
};