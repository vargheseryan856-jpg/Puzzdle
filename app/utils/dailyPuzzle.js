// Daily puzzle generator - generates same puzzle for each day

const PUZZLE_POOL = [
  { question: "What has keys but can't open locks?", answer: "A piano", type: "riddle" },
  { question: "What goes up but never comes down?", answer: "Age", type: "riddle" },
  { question: "What has a heart that doesn't beat?", answer: "A deck of cards", type: "riddle" },
  { question: "What can you catch but not throw?", answer: "A cold", type: "riddle" },
  { question: "What has hands but can't clap?", answer: "A clock", type: "riddle" },
  { question: "What has a neck but no head?", answer: "A bottle", type: "riddle" },
  { question: "What gets wetter as it dries?", answer: "A towel", type: "riddle" },
  { question: "What has cities but no houses?", answer: "A map", type: "riddle" },
  { question: "What belongs to you but others use it more?", answer: "Your name", type: "riddle" },
  { question: "What can run but never walks?", answer: "A river", type: "riddle" },
  // Geo locations
  { question: "Which country is home to the Eiffel Tower?", answer: "France", type: "geo" },
  { question: "Which country is known as the Land of the Rising Sun?", answer: "Japan", type: "geo" },
  { question: "Which city is the capital of Australia?", answer: "Canberra", type: "geo" },
  { question: "Which country is home to Machu Picchu?", answer: "Peru", type: "geo" },
  { question: "Which country is shaped like a boot?", answer: "Italy", type: "geo" },
  { question: "Which country is home to the Great Wall?", answer: "China", type: "geo" },
  { question: "Which country is home to the pyramids of Giza?", answer: "Egypt", type: "geo" },
  { question: "Which country is home to the Taj Mahal?", answer: "India", type: "geo" },
  { question: "Which country is home to Big Ben?", answer: "United Kingdom", type: "geo" },
  { question: "Which country is home to the Colosseum?", answer: "Italy", type: "geo" },
];

const CIPHER_TYPES = [
  'CAESAR', 'ATBASH', 'KEYWORD', 'RAIL_FENCE', 
  'MORSE', 'VIGENERE', 'BACONIAN', 'COLUMNAR', 'PLAYFAIR'
];

// Generate deterministic puzzle based on date
export function generateDailyPuzzle(date) {
  // Use date as seed for deterministic generation
  const dateStr = date.toISOString().split('T')[0];
  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) {
    seed = ((seed << 5) - seed) + dateStr.charCodeAt(i);
    seed = seed & seed;
  }
  
  // Simple seeded random
  const seededRandom = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  
  // Select puzzle based on seed
  const puzzleIndex = Math.floor(seededRandom() * PUZZLE_POOL.length);
  const puzzle = PUZZLE_POOL[puzzleIndex];
  
  // Select cipher type based on seed
  const cipherIndex = Math.floor(seededRandom() * CIPHER_TYPES.length);
  const cipherType = CIPHER_TYPES[cipherIndex];
  
  // Generate cipher key based on seed
  let cipherKey = null;
  switch (cipherType) {
    case 'CAESAR':
      cipherKey = Math.floor(seededRandom() * 25) + 1;
      break;
    case 'KEYWORD':
      const keywords = ['CRYPTO', 'PUZZLE', 'SECRET', 'CIPHER', 'DECODE', 'DAILY', 'SOLVE', 'BRAIN'];
      cipherKey = keywords[Math.floor(seededRandom() * keywords.length)];
      break;
    case 'VIGENERE':
      const vigenereKeys = ['KEY', 'CODE', 'SOLVE', 'PUZZLE', 'CRYPT'];
      cipherKey = vigenereKeys[Math.floor(seededRandom() * vigenereKeys.length)];
      break;
    case 'RAIL_FENCE':
      cipherKey = Math.floor(seededRandom() * 3) + 2;
      break;
    case 'COLUMNAR':
      const columnarKeys = ['KEY', 'CODE', 'WORD'];
      cipherKey = columnarKeys[Math.floor(seededRandom() * columnarKeys.length)];
      break;
    case 'PLAYFAIR':
      const playfairKeys = ['KEYWORD', 'PUZZLE', 'SECRET'];
      cipherKey = playfairKeys[Math.floor(seededRandom() * playfairKeys.length)];
      break;
  }
  
  return {
    puzzle,
    cipherType,
    cipherKey,
    date: dateStr
  };
}

// Generate infinite puzzle with filters
export function generateInfinitePuzzle(puzzleTypes = ['riddle', 'geo'], cipherTypes = null, excludeDaily = null, history = []) {
  // Get puzzle pool, excluding daily puzzle if provided
  let availablePuzzles = PUZZLE_POOL;
  
  // Exclude daily puzzle from infinite mode
  if (excludeDaily) {
    availablePuzzles = PUZZLE_POOL.filter(p => 
      p.question !== excludeDaily.question || p.answer !== excludeDaily.answer
    );
  }
  
  // Filter puzzle pool by type
  let filteredPools = availablePuzzles.filter(p => puzzleTypes.includes(p.type));
  
  if (filteredPools.length === 0) {
    filteredPools = availablePuzzles;
  }
  
  // Filter out puzzles that have been used (from history)
  const unusedPuzzles = filteredPools.filter(p => {
    const puzzleKey = `${p.question}|${p.answer}`;
    return !history.includes(puzzleKey);
  });
  
  // If all puzzles have been used, reset history and use all puzzles
  const puzzlesToUse = unusedPuzzles.length > 0 ? unusedPuzzles : filteredPools;
  
  // Select random puzzle
  const puzzleIndex = Math.floor(Math.random() * puzzlesToUse.length);
  const puzzle = puzzlesToUse[puzzleIndex];
  
  // Filter cipher types if specified
  let availableCiphers = CIPHER_TYPES;
  if (cipherTypes && cipherTypes.length > 0) {
    availableCiphers = CIPHER_TYPES.filter(c => cipherTypes.includes(c));
  }
  
  if (availableCiphers.length === 0) {
    availableCiphers = CIPHER_TYPES;
  }
  
  // Select random cipher
  const cipherIndex = Math.floor(Math.random() * availableCiphers.length);
  const cipherType = availableCiphers[cipherIndex];
  
  // Generate cipher key
  let cipherKey = null;
  switch (cipherType) {
    case 'CAESAR':
      cipherKey = Math.floor(Math.random() * 25) + 1;
      break;
    case 'KEYWORD':
      const keywords = ['CRYPTO', 'PUZZLE', 'SECRET', 'CIPHER', 'DECODE', 'DAILY', 'SOLVE', 'BRAIN'];
      cipherKey = keywords[Math.floor(Math.random() * keywords.length)];
      break;
    case 'VIGENERE':
      const vigenereKeys = ['KEY', 'CODE', 'SOLVE', 'PUZZLE', 'CRYPT'];
      cipherKey = vigenereKeys[Math.floor(Math.random() * vigenereKeys.length)];
      break;
    case 'RAIL_FENCE':
      cipherKey = Math.floor(Math.random() * 3) + 2;
      break;
    case 'COLUMNAR':
      const columnarKeys = ['KEY', 'CODE', 'WORD'];
      cipherKey = columnarKeys[Math.floor(Math.random() * columnarKeys.length)];
      break;
    case 'PLAYFAIR':
      const playfairKeys = ['KEYWORD', 'PUZZLE', 'SECRET'];
      cipherKey = playfairKeys[Math.floor(Math.random() * playfairKeys.length)];
      break;
  }
  
  return {
    puzzle,
    cipherType,
    cipherKey,
    date: null,
    puzzleKey: `${puzzle.question}|${puzzle.answer}` // Key for tracking history
  };
}

export { PUZZLE_POOL, CIPHER_TYPES };

