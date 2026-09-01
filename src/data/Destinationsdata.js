/*Content for the "you have arrived" dialogue shown once a player reaches a
destination on the campus map.

*/

export const Destinations = {
    FinancialAid: {
        backgroundKey: 'fa-background',
        npcHeadKey: 'npc-head',
        messages: [
            "Quest complete! 🎉 You found Financial Aid!", 
            "If funding is your concern, you have options. UCT Financial Aid can help you explore bursaries and loans, NSFAS, scholarships and GAP Funding.", 
            "And here's the most important tip: don't wait until you're stuck. Check the requirements, apply before deadlines, and reach out for guidance if you're unsure.",
            "Knowing where to find help is the first step - now you know!",
        ]
    },

    CareerServices:{
        backgroundKey:'cs-background',
        npcHeadKey: 'npc-head',
        messages:[
            "Quest complete 🎉! You have found the Career Services Builing by Hoerikwaggo on your left",
            "Career Services is available to help you learn about career opportunities, develop your employability skills, and access support for planning your future career."
        ]

    },
    //next destination goes here, use same format above please
    DisabilityServices: {
        backgroundKey: 'sb-background',
        npcHeadKey: 'npc-head',
        messages: [
            "Quest complete! 🎉 You found the Disability Services Office at Steve Biko Building!",
            "Your disability shouldn't be a barrier to your UCT journey. Disability Services can help put the right support and accomodations in place so you can focus on what matters - making the most of your time at UCT. 💙",

        ]
    }
};