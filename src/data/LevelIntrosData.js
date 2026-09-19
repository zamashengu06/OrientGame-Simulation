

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
            "Complete the Destination Quest — and try not to get lost, explorer.",
            "Know where to go. Get the right support",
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
            "Complete the Word Quest — we've hidden what you need to know.",
            "9 words, 3 areas. Can you uncover them all?",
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
            "Complete the Match — connect each person to their role.",
            "5 people, 5 roles. Get them all right before time runs out!",
        ],
        nextScene: 'MatchingScene',nextSceneData: {scenarioId:'matchingGame'}
    }, 
    4: {
        title: 'Welcome to Level 4',
        bodyLines: [
            "UCT has some technical services such as your wifi, ICTS, etc that you need to know about",
            "Knowing what these are and the serives they each provide is essential to your uni life here!",
        ],
        bullets: ['WIFI', 'Amathuba', 'PeopleSoft'],
        missionLines: [
            "Your mission:",
            "This one is different - it's called Whack-a-cateogry.",
            "A wheel will spin and land on one of four categories",
            "Once it lands, facts about that category will pop up on screen, some are true, some false.",
            "Tap the correct ones as fast as you can before they disappear to earn points.",
            "But watch out, tapping a wrong one costs you points",
            "Once you done with all categories, you will see you final score.",
             "Ready? Lets go!",
        ],
        nextScene: 'CategoriesQuizScene',nextSceneData: {scenarioId:'whackAMoleGame'}
    }
};