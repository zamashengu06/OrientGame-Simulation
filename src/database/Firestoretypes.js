

/**
 *@typedef {Object level}
 *@property {string} id
 *@property {string} index
 *@property {string} maxScore
 *@property {"dialogue"|"trueFalse"|"matching"|"tapCategory"} type 
 */

 /**
 *@typedef {Object} Attempt
 *@property {string} id
 *@property {string} levelId
 *@property {string} itemId
 *@property {string} num
 *@property {Import("firebase/Firestore").Timestamp}timeStamp
 *@property {boolean} isCorrect
 *@property {boolean} isTimeOut
 */

 /**
 *@typedef {Object} Certificate
 *@property {string} id
 *@property {number} pointsAwarded
 *@property {import("firebase/firestore").Timestamp} dateIssued
 */

/**
 *@typedef {Object} Completion
 *@property {string} levelId
 *@property {string} isFinished
 *@property {string} passed
 *@property {string} totalScore
 */

/**
 *@typedef {Object} PLayerAccount
 *@property {string} id
 *@property {string} userName
 *@property {{hairstyle: string, top: string, bottommL string, tone: string, sex: string}} avatar
 *@property {{currentLevelId: string, lastUpdate: import("firebase/firestore").Timestamp}}gameState
 */

/**
 *@typedef {Object} Level4Item
 *@property {string} id
 *@property  {"ICTS"|"Eduroam"|Amathuba"|"PeopleSoft"} category
 *@property {string} text
 *@property {boolean} isCorrectForCategory
 */

 export {};