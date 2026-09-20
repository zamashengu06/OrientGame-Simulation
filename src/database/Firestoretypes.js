// This whole file does not run any  real code, its jut documentation
// these comments describe the shape fo the data objects used throughout
// the game (what fields they have, and what type each field is)

/**
 *@typedef {Object} level
 *@property {string} id
 *@property {string} index
 *@property {string} maxScore
 *@property {"dialogue"|"crossword"|"matching"|"tapCategory"} type 
 */

 /**
 *@typedef {Object} Attempt
 *@property {string} id
 *@property {string} levelId
 *@property {string} itemId
 *@property {number} num
 *@property {Import("firebase/Firestore").Timestamp} timeStamp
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
 *@property {boolean} isFinished
 *@property {boolean} passed
 *@property {number} totalScore
 *@property {import("firebase/firestore").Timestamp} updatedAt
 */

/**
 *@typedef {Object} PlayerAccount
 *@property {string} id
 *@property {string} userName
 *@property {{hairstyle: string|null, top: string|null, bottom: string|null, tone: string|null, sex: string|null, body: string|null}} avatar
 *@property {{currentLevelId: string, lastUpdate: import("firebase/firestore").Timestamp}} gameState
 *@property {import("firebase/firestore").Timestamp} updatedAt
 */

/**
 *@typedef {Object} Level4Item
 *@property {string} id
 *@property  {"icts"|"eduroam"|amathuba"|"peoplesoft"} category
 *@property {string} text
 *@property {boolean} correct
 *@property {number} order
 */

 /**
  * @typedef {object} Level2Item
  * @property {string} id
  * @property {"CPS|""OIC"|"SWS"} category
  * @property {string} categoryLabel
  * @property {string} answer
  * @property {string} clue
  * @property {boolean} hard
  * @property {string} hint
  * @property {number} order
  */

 /**
  * @typedef {Object} Level3Item
  * @property {string} id
  * @property {string} pairId
  * @property {number} round
  * @property {string} instructions
  * @property {string} [left]
  * @property {string} [leftImage]
  * @property {string} [right]
  * @property {string} [rightImage]
  * @property {number} order
  */

 /**
  * @typedef {Object} Level1Item
  * @property {string} id
  * @property {"scenario" |"destination"} kind
  * @property {number} order
  */

 export {};