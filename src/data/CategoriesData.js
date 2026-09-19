//Data for level 4's "tap-the-right-one" quizz.
//Every category has a pool of times - some correct, some incorrect.




export const CategoriesData = {
    
    icts: {
        name: "ICTS",
        items: [
            { text: "Fixes my UCT laptop", correct: true },
            { text: "Sorts out my tuition fees", correct: false },
            { text: "Helps with WiFi problems", correct: true },
            { text: "Provides tech support on campus", correct: true },
            { text: "Books my residence room", correct: false },
            { text: "Helps with resetting my student email and password", correct: true },
        ],
    },

    eduroam: {
        name: "EDUROAM",
        items: [
            { text: "Connects me to WiFi on campus", correct: true },
            { text: "Works at the airport too", correct: true },
            { text: "Is a printing service", correct: false },
            { text: "Uses my student number and password to log in", correct: true },
            { text: "Works at other universities too", correct: true },
            
        ],
    },

    amathuba: {
        name: "AMATHUBA",
        items: [
            { text: "Where you pay your fees", correct: false },
            { text: "Where I can find course materials", correct: true },
            { text: "Where I book accomodation", correct: false },
            { text: "Where lectures post announcements and grades", correct: true },
            { text: "Where I submit assignments online", correct: true },
            { text: "UCT's online learning platform", correct: true },
        ],
    },

    peoplesoft: {
        name: "PEOPLESOFT",
        items: [
            { text: "Where you can fix your laptop", correct: false },
            { text: "Where I submit assignments", correct: false },
            { text: "Where i register for classes", correct: true },
            { text: "Shows my fees and financial statements", correct: true },
            { text: "Where I check for my exam results", correct: true },
            { text: "Helps with resetting my student email and password", correct: false },
        ],
    },
};

// Simple Fisher-Yates shuffle, used by the scene for both
// category order and item order within a round
export function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    
    return arr;
}