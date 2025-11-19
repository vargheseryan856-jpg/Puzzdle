'use client';

import { useState, useEffect } from 'react';

// Cipher implementations - all hand-solvable
const CipherTypes = {
  CAESAR: 'Caesar Cipher',
  ATBASH: 'Atbash Cipher',
  KEYWORD: 'Keyword Cipher',
  RAIL_FENCE: 'Rail Fence Cipher',
};

// Sample puzzle questions and answers
const PUZZLE_POOL = [
  { question: "What has keys but can't open locks?", answer: "A piano" },
  { question: "What goes up but never comes down?", answer: "Age" },
  { question: "What has a heart that doesn't beat?", answer: "A deck of cards" },
  { question: "What can you catch but not throw?", answer: "A cold" },
  { question: "What has hands but can't clap?", answer: "A clock" },
  { question: "What has a neck but no head?", answer: "A bottle" },
  { question: "What gets wetter as it dries?", answer: "A towel" },
  { question: "What has cities but no houses?", answer: "A map" },
  { question: "What belongs to you but others use it more?", answer: "Your name" },
  { question: "What can run but never walks?", answer: "A river" },
];

// Caesar Cipher (shift cipher)
function caesarEncrypt(text, shift) {
  return text
    .split('')
    .map(char => {
      if (char.match(/[a-z]/i)) {
        const code = char.charCodeAt(0);
        const isUpperCase = code >= 65 && code <= 90;
        const base = isUpperCase ? 65 : 97;
        const shifted = ((code - base + shift) % 26 + 26) % 26;
        return String.fromCharCode(base + shifted);
      }
      return char;
    })
    .join('');
}

// Atbash Cipher (A=Z, B=Y, etc.)
function atbashEncrypt(text) {
  return text
    .split('')
    .map(char => {
      if (char.match(/[a-z]/i)) {
        const code = char.charCodeAt(0);
        const isUpperCase = code >= 65 && code <= 90;
        const base = isUpperCase ? 65 : 97;
        const reversed = 25 - (code - base);
        return String.fromCharCode(base + reversed);
      }
      return char;
    })
    .join('');
}

// Keyword Cipher (simple substitution)
function keywordEncrypt(text, keyword) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const keyAlphabet = [...new Set(keyword.toUpperCase().split('').concat(alphabet.split('')))].join('');
  
  return text
    .split('')
    .map(char => {
      if (char.match(/[a-z]/i)) {
        const code = char.charCodeAt(0);
        const isUpperCase = code >= 65 && code <= 90;
        const upperChar = char.toUpperCase();
        const index = alphabet.indexOf(upperChar);
        if (index !== -1) {
          const encrypted = keyAlphabet[index];
          return isUpperCase ? encrypted : encrypted.toLowerCase();
        }
      }
      return char;
    })
    .join('');
}

// Rail Fence Cipher
function railFenceEncrypt(text, rails) {
  const textNoSpaces = text.replace(/\s+/g, '');
  const rows = Array(rails).fill().map(() => []);
  let row = 0;
  let direction = 1;

  for (let i = 0; i < textNoSpaces.length; i++) {
    rows[row].push(textNoSpaces[i]);
    row += direction;
    if (row === rails - 1 || row === 0) {
      direction *= -1;
    }
  }

  return rows.map(row => row.join('')).join(' ');
}

export default function Home() {
  const [encryptedText, setEncryptedText] = useState('');
  const [cipherType, setCipherType] = useState('');
  const [cipherHint, setCipherHint] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [puzzleQuestion, setPuzzleQuestion] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [lastResult, setLastResult] = useState(null);
  const [cipherKey, setCipherKey] = useState(null);
  const [showTip, setShowTip] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const generateNewPuzzle = () => {
    const puzzle = PUZZLE_POOL[Math.floor(Math.random() * PUZZLE_POOL.length)];
    setPuzzleQuestion(puzzle.question);
    setCorrectAnswer(puzzle.answer);

    const cipherTypes = Object.keys(CipherTypes);
    const selectedCipher = cipherTypes[Math.floor(Math.random() * cipherTypes.length)];
    setCipherType(CipherTypes[selectedCipher]);

    let encrypted;
    let hint;
    let key;

    switch (selectedCipher) {
      case 'CAESAR':
        key = Math.floor(Math.random() * 25) + 1;
        setCipherKey(key);
        encrypted = caesarEncrypt(puzzle.answer, key);
        hint = `Each letter is shifted ${key} positions forward in the alphabet. A=${String.fromCharCode(65 + (key % 26))}, B=${String.fromCharCode(66 + (key % 26))}, etc.`;
        break;
      
      case 'ATBASH':
        setCipherKey(null);
        encrypted = atbashEncrypt(puzzle.answer);
        hint = `Reverse the alphabet: A=Z, B=Y, C=X, etc. Each letter is replaced by its opposite in the alphabet.`;
        break;
      
      case 'KEYWORD':
        const keywords = ['CRYPTO', 'PUZZLE', 'SECRET', 'CIPHER', 'DECODE'];
        key = keywords[Math.floor(Math.random() * keywords.length)];
        setCipherKey(key);
        encrypted = keywordEncrypt(puzzle.answer, key);
        hint = `Keyword: "${key}". The alphabet starts with the keyword (no duplicates), followed by the remaining letters. Find the mapping!`;
        break;
      
      case 'RAIL_FENCE':
        key = Math.floor(Math.random() * 3) + 2;
        setCipherKey(key);
        encrypted = railFenceEncrypt(puzzle.answer, key);
        hint = `Rail Fence with ${key} rails. Letters are written diagonally across ${key} horizontal lines, then read line by line.`;
        break;
      
      default:
        encrypted = puzzle.answer;
        hint = '';
    }

    setEncryptedText(encrypted);
    setCipherHint(hint);
    setUserAnswer('');
    setLastResult(null);
    setShowTip(false);
    setShowAnswer(false);
    setAttempts(0);
  };

  useEffect(() => {
    generateNewPuzzle();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userAnswer.trim()) return;

    const normalizedUserAnswer = userAnswer.trim().toLowerCase();
    const normalizedCorrectAnswer = correctAnswer.toLowerCase();

    const isCorrect = normalizedUserAnswer === normalizedCorrectAnswer;
    setLastResult(isCorrect);
    setAttempts(prev => prev + 1);

    if (isCorrect) {
      // Clear input on correct answer but keep form active
      setTimeout(() => {
        generateNewPuzzle();
      }, 2000);
    } else {
      // Clear input for next try
      setUserAnswer('');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }}></div>

      <div className="w-full max-w-2xl relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-black tracking-tighter mb-2 text-white">
            PUZZLEDLE
          </h1>
          <div className="w-32 h-0.5 bg-white mx-auto"></div>
        </div>

        {/* Puzzle Question */}
        <div className="mb-8">
          <p className="text-2xl text-white/90 text-center leading-relaxed font-light">
            {puzzleQuestion}
          </p>
        </div>

        {/* Encrypted Message */}
        <div className="mb-8">
          <div className="border border-white/20 bg-black/50 p-8 backdrop-blur-sm">
            <p className="text-4xl font-mono font-bold text-white text-center tracking-wider">
              {encryptedText}
            </p>
          </div>
        </div>

        {/* Options Row */}
        <div className="mb-8 flex gap-4 justify-center flex-wrap">
          <button
            onClick={() => setShowTip(!showTip)}
            className="px-6 py-2 border border-white/30 bg-black/50 hover:bg-white/10 hover:border-white/50 text-white text-sm font-medium transition-all uppercase tracking-wider"
          >
            {showTip ? 'Hide Tip' : 'Show Tip'}
          </button>
          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className="px-6 py-2 border border-white/30 bg-black/50 hover:bg-white/10 hover:border-white/50 text-white text-sm font-medium transition-all uppercase tracking-wider"
          >
            {showAnswer ? 'Hide Answer' : 'Show Answer'}
          </button>
          <button
            onClick={generateNewPuzzle}
            className="px-6 py-2 border border-white/30 bg-black/50 hover:bg-white/10 hover:border-white/50 text-white text-sm font-medium transition-all uppercase tracking-wider"
          >
            New Puzzle
          </button>
        </div>

        {/* Tip Content */}
        {showTip && (
          <div className="mb-6 p-6 border border-yellow-500/30 bg-black/50 backdrop-blur-sm">
            <p className="text-sm font-bold text-yellow-400 mb-3 uppercase tracking-wider">
              {cipherType}
            </p>
            {cipherKey && (
              <p className="text-sm text-white/80 mb-3">
                Key: <span className="font-mono font-bold text-white">{cipherKey}</span>
              </p>
            )}
            <p className="text-sm text-white/70 leading-relaxed">
              {cipherHint}
            </p>
          </div>
        )}

        {/* Answer Display */}
        {showAnswer && (
          <div className="mb-6 p-6 border border-green-500/30 bg-black/50 backdrop-blur-sm">
            <p className="text-sm font-bold text-green-400 mb-2 uppercase tracking-wider">
              Answer
            </p>
            <p className="text-2xl font-bold text-green-300">
              {correctAnswer}
            </p>
          </div>
        )}

        {/* Result Feedback */}
        {lastResult !== null && (
          <div className={`mb-6 p-4 border ${
            lastResult 
              ? 'border-green-500/50 bg-green-500/10' 
              : 'border-red-500/50 bg-red-500/10'
          }`}>
            <p className={`text-center font-bold ${
              lastResult ? 'text-green-400' : 'text-red-400'
            }`}>
              {lastResult ? '✓ Correct!' : '✗ Incorrect - Try again'}
            </p>
            {lastResult && (
              <p className="text-center text-white/60 text-sm mt-2">
                Loading next puzzle...
              </p>
            )}
          </div>
        )}

        {/* Answer Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Enter your answer"
            className="w-full px-6 py-4 text-xl bg-black border-2 border-white/20 focus:border-white/50 focus:outline-none text-white placeholder-white/30 font-mono transition-all uppercase"
            autoComplete="off"
            autoFocus
          />
          <button
            type="submit"
            disabled={!userAnswer.trim()}
            className="w-full py-4 px-6 bg-white hover:bg-white/90 disabled:bg-white/20 disabled:cursor-not-allowed text-black disabled:text-white/30 font-bold text-lg uppercase tracking-wider transition-all"
          >
            Submit
          </button>
        </form>

        {/* Attempts Counter */}
        {attempts > 0 && (
          <div className="mt-6 text-center">
            <p className="text-sm text-white/40 uppercase tracking-wider">
              Attempts: <span className="text-white/60">{attempts}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
