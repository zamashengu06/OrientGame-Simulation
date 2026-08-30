export const AvatarOptions = {
    hair:[
        "Hairstyle/Hairstyle_01.png",
        "Hairstyle/Hairstyle_02.png",
        "Hairstyle/Hairstyle_03.png",
        "Hairstyle/Hairstyle_04.png",

    ],

    top:[
        "Top/T-shirt_01.png",
        "Top/T-shirt_02.png",
        "Top/T-shirt_03.png",
        "Top/T-shirt_04.png",

    ],

    bottom:[
        "Bottom/Bottom_01.png",
        "Bottom/Bottom_02.png",
        "Bottom/Bottom_03.png",
        "Bottom/Bottom_04.png",
    ],

    body: [
        "Body/BodyF_01.png",
        "Body/BodyM_01.png",

    ]
};

export const skinTones =[
    0xffdbac,
    0xc68642,
    0x8d5524,
];

//just a fallback avatar look in case a scene tires to draw the avatar before gameState.avatarConfig has been set (security measures darlings)
export const DEFAULT_AVATAR_CONFIG = {
    body: 'Body/BodyF_01.png',
    hair: 'Hairstyle/Hairstyle_01.png',
    top:  'Top/T-shiirt_01.png',
    bottom: 'Bottom/Bottom_02.png',
    expression: 'Face/Smiling.png',
    tint: 0xffffff,
};