// ─── Country configs ──────────────────────────────────────────────────────────
//
// mainFormat describes the main plate section only (region is separate).
// Every part in mainFormat counts toward the sum.
// letterValues: position in the relevant full alphabet (RU: 33-letter, EN: 26-letter).
// Letters I, O, Q excluded from EN plates (visually ambiguous) — their ordinal
// positions in the Latin alphabet are still used as values when they appear in other
// positions (they don't appear on generated plates, but values must still be defined).

export const COUNTRIES = {
  ru: {
    id: 'ru',
    name: 'Россия',
    plateCode: 'RUS',
    flag: '🇷🇺',
    mainFormat: ['letter', 'digit', 'digit', 'digit', 'letter', 'letter'],
    letters: ['А', 'В', 'Е', 'К', 'М', 'Н', 'О', 'Р', 'С', 'Т', 'У', 'Х'],
    letterValues: {
      'А': 1,  'В': 3,  'Е': 6,  'К': 12, 'М': 14,
      'Н': 15, 'О': 16, 'Р': 18, 'С': 19, 'Т': 20, 'У': 21, 'Х': 23,
    },
    regions: [
      '01','02','03','04','05','06','07','08','09','10',
      '11','12','13','14','15','16','17','18','19','21',
      '22','23','24','25','26','27','28','29','30',
      '31','32','33','34','35','36','37','38','39','40',
      '41','42','43','44','45','46','47','48','49','50',
      '51','52','53','54','55','56','57','58','59','60',
      '61','62','63','64','65','66','67','68','69','70',
      '71','72','73','74','75','76','77','78','79',
      '82','83','86','87','89',
      '90','91','92','93','95','96','97','98','99',
      '102','113','116','121','123','124','125','126',
      '134','136','138','142','147','150','152','154',
      '159','161','163','164','174','177','178','190',
      '193','197','199','750','777','799',
    ],
  },

  en: {
    id: 'en',
    name: 'England',
    plateCode: 'GB',
    flag: '🇬🇧',
    // Same format as RU: letter + 3 digits + 2 letters
    mainFormat: ['letter', 'digit', 'digit', 'digit', 'letter', 'letter'],
    // A–Z minus I (9), O (15), Q (17) — visually ambiguous on plates
    letters: ['A','B','C','D','E','F','G','H','J','K','L','M','N','P','R','S','T','U','V','W','X','Y','Z'],
    // Ordinal positions in the 26-letter Latin alphabet
    letterValues: {
      'A': 1,  'B': 2,  'C': 3,  'D': 4,  'E': 5,  'F': 6,  'G': 7,
      'H': 8,  'J': 10, 'K': 11, 'L': 12, 'M': 13, 'N': 14, 'P': 16,
      'R': 18, 'S': 19, 'T': 20, 'U': 21, 'V': 22, 'W': 23, 'X': 24,
      'Y': 25, 'Z': 26,
    },
    // Stub two-digit region codes
    regions: [
      '01','02','03','04','05','06','07','08','09','10',
      '11','12','13','14','15','16','17','18','19','20',
    ],
  },
};

// ─── Default settings ─────────────────────────────────────────────────────────

export const DEFAULT_SETTINGS = {
  // Plate game
  timer: 15,
  showLetterValues: true,
  country: 'ru',
  onCorrect: 'show-result',  // 'next' | 'show-result' | 'wait'
  onWrong: 'show-answer',    // 'show-answer' | 'next' | 'retry'
  regionMode: 'real',        // 'real' | 'random'
  plateStyle: 'stylized',    // 'stylized' | 'gost'
  // Card game
  cardMemoryTime: 7,         // seconds to show the card
  cardOnCorrect: 'next',     // 'next' | 'show-result'
  cardOnWrong: 'show-answer', // 'show-answer' | 'next'
  // General
  lang: 'ru',
  theme: 'dark',             // 'light' | 'dark'
};

// ─── Stats entry factory ──────────────────────────────────────────────────────

export function createStatsEntry({ gameType = 'plate', country, plate, userAnswer, correctAnswer, result, timeSpent }) {
  return {
    date: new Date().toISOString(),
    gameType,   // 'plate' | 'card'
    country,
    plate,
    userAnswer,
    correctAnswer,
    result,     // 'correct' | 'wrong' | 'timeout'
    timeSpent,  // seconds, one decimal place
  };
}
