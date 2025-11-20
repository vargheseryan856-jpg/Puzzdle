// Additional cipher implementations

// Morse Code Cipher
export function morseEncrypt(text) {
  const morseCode = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.', 'G': '--.',
    'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..', 'M': '--', 'N': '-.',
    'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.', 'S': '...', 'T': '-', 'U': '..-',
    'V': '...-', 'W': '.--', 'X': '-..-', 'Y': '-.--', 'Z': '--..',
    '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....',
    '6': '-....', '7': '--...', '8': '---..', '9': '----.'
  };

  return text
    .toUpperCase()
    .split('')
    .map(char => {
      if (char === ' ') return ' / ';
      return morseCode[char] ? morseCode[char] + ' ' : '';
    })
    .join('')
    .trim();
}

// Vigenère Cipher
export function vigenereEncrypt(text, keyword) {
  keyword = keyword.toUpperCase().replace(/[^A-Z]/g, '');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let keyIndex = 0;

  return text
    .split('')
    .map(char => {
      if (char.match(/[a-z]/i)) {
        const isUpperCase = char === char.toUpperCase();
        const charIndex = alphabet.indexOf(char.toUpperCase());
        const keyChar = keyword[keyIndex % keyword.length];
        const keyIndex_alpha = alphabet.indexOf(keyChar);
        const encryptedIndex = (charIndex + keyIndex_alpha) % 26;
        keyIndex++;
        return isUpperCase 
          ? alphabet[encryptedIndex] 
          : alphabet[encryptedIndex].toLowerCase();
      }
      return char;
    })
    .join('');
}

// Baconian Cipher (Binary)
export function baconianEncrypt(text) {
  const baconMap = {
    'A': 'AAAAA', 'B': 'AAAAB', 'C': 'AAABA', 'D': 'AAABB', 'E': 'AABAA',
    'F': 'AABAB', 'G': 'AABBA', 'H': 'AABBB', 'I': 'ABAAA', 'J': 'ABAAB',
    'K': 'ABABA', 'L': 'ABABB', 'M': 'ABBAA', 'N': 'ABBAB', 'O': 'ABBBA',
    'P': 'ABBBB', 'Q': 'BAAAA', 'R': 'BAAAB', 'S': 'BAABA', 'T': 'BAABB',
    'U': 'BABAA', 'V': 'BABAB', 'W': 'BABBA', 'X': 'BABBB', 'Y': 'BBAAA',
    'Z': 'BBAAB'
  };

  return text
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('')
    .map(char => baconMap[char] || '')
    .join(' ');
}

// Columnar Transposition Cipher
export function columnarTranspositionEncrypt(text, key) {
  text = text.replace(/\s+/g, '').toUpperCase();
  const numCols = key.length;
  const numRows = Math.ceil(text.length / numCols);

  // Create grid
  const grid = [];
  for (let i = 0; i < numRows; i++) {
    grid[i] = [];
    for (let j = 0; j < numCols; j++) {
      const index = i * numCols + j;
      grid[i][j] = index < text.length ? text[index] : 'X';
    }
  }

  // Sort columns by key
  const keyOrder = key.split('').map((char, idx) => ({ char, idx }))
    .sort((a, b) => a.char.localeCompare(b.char));

  // Read columns in key order
  let result = '';
  for (const { idx } of keyOrder) {
    for (let row = 0; row < numRows; row++) {
      result += grid[row][idx];
    }
    result += ' ';
  }

  return result.trim();
}

// Playfair Cipher (simplified)
export function playfairEncrypt(text, key) {
  // Create 5x5 key square
  const keySquare = createPlayfairKeySquare(key);
  text = text.toUpperCase().replace(/[^A-Z]/g, '').replace(/J/g, 'I');

  // Prepare digraphs
  const digraphs = [];
  for (let i = 0; i < text.length; i += 2) {
    let pair = text[i];
    if (i + 1 < text.length) {
      pair += text[i + 1] === text[i] ? 'X' : text[i + 1];
    } else {
      pair += 'X';
    }
    digraphs.push(pair);
  }

  return digraphs.map(digraph => encryptDigraph(digraph, keySquare)).join(' ');
}

function createPlayfairKeySquare(key) {
  const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
  const keyString = (key.toUpperCase() + alphabet).replace(/J/g, 'I');
  const seen = new Set();
  const square = [];

  for (const char of keyString) {
    if (!seen.has(char)) {
      seen.add(char);
      square.push(char);
    }
  }

  return square;
}

function encryptDigraph(digraph, keySquare) {
  const [a, b] = digraph.split('');
  const posA = keySquare.indexOf(a);
  const posB = keySquare.indexOf(b);
  const rowA = Math.floor(posA / 5);
  const colA = posA % 5;
  const rowB = Math.floor(posB / 5);
  const colB = posB % 5;

  if (rowA === rowB) {
    return keySquare[rowA * 5 + ((colA + 1) % 5)] + 
           keySquare[rowB * 5 + ((colB + 1) % 5)];
  } else if (colA === colB) {
    return keySquare[((rowA + 1) % 5) * 5 + colA] + 
           keySquare[((rowB + 1) % 5) * 5 + colB];
  } else {
    return keySquare[rowA * 5 + colB] + keySquare[rowB * 5 + colA];
  }
}

