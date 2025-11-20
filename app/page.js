'use client';

import { useState, useEffect } from 'react';
import { getUser, setUser, getLeaderboard, updateLeaderboard, getDailyStats, setDailyStats, getPuzzleHistory, addPuzzleToHistory, getNextMidnight } from './utils/storage';
import { generateDailyPuzzle, generateInfinitePuzzle, CIPHER_TYPES } from './utils/dailyPuzzle';
import { morseEncrypt, vigenereEncrypt, baconianEncrypt, columnarTranspositionEncrypt, playfairEncrypt } from './utils/ciphers';

// Cipher implementations
const CipherTypes = {
  CAESAR: 'Caesar Cipher',
  ATBASH: 'Atbash Cipher',
  KEYWORD: 'Keyword Cipher',
  RAIL_FENCE: 'Rail Fence Cipher',
  MORSE: 'Morse Code',
  VIGENERE: 'Vigenère Cipher',
  BACONIAN: 'Baconian Cipher',
  COLUMNAR: 'Columnar Transposition',
  PLAYFAIR: 'Playfair Cipher',
};

// Caesar Cipher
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

// Atbash Cipher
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

// Keyword Cipher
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

// Encrypt text based on cipher type
function encryptText(text, cipherType, key) {
  switch (cipherType) {
    case 'CAESAR':
      return caesarEncrypt(text, key);
    case 'ATBASH':
      return atbashEncrypt(text);
    case 'KEYWORD':
      return keywordEncrypt(text, key);
    case 'RAIL_FENCE':
      return railFenceEncrypt(text, key);
    case 'MORSE':
      return morseEncrypt(text);
    case 'VIGENERE':
      return vigenereEncrypt(text, key);
    case 'BACONIAN':
      return baconianEncrypt(text);
    case 'COLUMNAR':
      return columnarTranspositionEncrypt(text, key);
    case 'PLAYFAIR':
      return playfairEncrypt(text, key);
    default:
      return text;
  }
}

// Get hint for cipher
function getCipherHint(cipherType, key) {
  switch (cipherType) {
    case 'CAESAR':
      return `Each letter is shifted ${key} positions forward in the alphabet. A=${String.fromCharCode(65 + (key % 26))}, B=${String.fromCharCode(66 + (key % 26))}, etc.`;
    case 'ATBASH':
      return `Reverse the alphabet: A=Z, B=Y, C=X, etc. Each letter is replaced by its opposite in the alphabet.`;
    case 'KEYWORD':
      return `Keyword: "${key}". The alphabet starts with the keyword (no duplicates), followed by the remaining letters. Find the mapping!`;
    case 'RAIL_FENCE':
      return `Rail Fence with ${key} rails. Letters are written diagonally across ${key} horizontal lines, then read line by line.`;
    case 'MORSE':
      return `Morse Code: Letters are encoded as dots (.) and dashes (-). Spaces between words are shown as "/".`;
    case 'VIGENERE':
      return `Vigenère Cipher with keyword "${key}". Each letter is shifted by the corresponding letter in the keyword. Repeat the keyword to match the message length.`;
    case 'BACONIAN':
      return `Baconian Cipher: Each letter is encoded as a 5-character sequence of A's and B's. For example, A=AAAAA, B=AAAAB, etc.`;
    case 'COLUMNAR':
      return `Columnar Transposition with key "${key}". Write text in rows, then read columns in key order.`;
    case 'PLAYFAIR':
      return `Playfair Cipher with key "${key}". Uses a 5x5 key square (I and J share a cell). Encrypts digraphs (letter pairs).`;
    default:
      return '';
  }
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
  const [user, setUserState] = useState(null);
  const [username, setUsername] = useState('');
  const [showLogin, setShowLogin] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboardState] = useState([]);
  const [dailyPuzzle, setDailyPuzzle] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [timeTaken, setTimeTaken] = useState(0);
  const [mode, setMode] = useState('daily'); // 'daily' or 'infinite'
  const [answerShown, setAnswerShown] = useState(false); // Track if answer was shown
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPuzzleTypes, setSelectedPuzzleTypes] = useState(['riddle', 'geo']);
  const [selectedCipherTypes, setSelectedCipherTypes] = useState([]); // Empty = all
  const [timeUntilMidnight, setTimeUntilMidnight] = useState('');

  // Timer for daily puzzle reset
  useEffect(() => {
    if (mode !== 'daily') {
      setTimeUntilMidnight('');
      return;
    }
    
    const updateTimer = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      midnight.setMinutes(0);
      midnight.setSeconds(0);
      midnight.setMilliseconds(0);
      
      let diff = midnight - now;
      
      // If already past midnight, get next day's midnight
      if (diff <= 0) {
        midnight.setDate(midnight.getDate() + 1);
        diff = midnight - now;
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      
      setTimeUntilMidnight(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
      
      // If midnight just passed (within 1 second), reload daily puzzle
      if (diff <= 1000 && diff > 0) {
        if (mode === 'daily') {
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      }
    };
    
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    
    return () => clearInterval(interval);
  }, [mode]);

  // Load user on mount
  useEffect(() => {
    const currentUser = getUser();
    if (currentUser) {
      setUserState(currentUser);
      setUsername(currentUser.username);
    } else {
      setShowLogin(true);
    }
    loadPuzzle();
  }, [mode, selectedPuzzleTypes, selectedCipherTypes]);

  const loadPuzzle = () => {
    if (mode === 'daily') {
      const today = new Date();
      const puzzle = generateDailyPuzzle(today);
      setDailyPuzzle(puzzle);
      
      const encrypted = encryptText(puzzle.puzzle.answer, puzzle.cipherType, puzzle.cipherKey);
      setEncryptedText(encrypted);
      setCipherType(CipherTypes[puzzle.cipherType] || puzzle.cipherType);
      setCipherHint(getCipherHint(puzzle.cipherType, puzzle.cipherKey));
      setCipherKey(puzzle.cipherKey);
      setCorrectAnswer(puzzle.puzzle.answer);
      setPuzzleQuestion(puzzle.puzzle.question);
    } else {
      // Infinite mode - exclude daily puzzle and track history
      const today = new Date();
      const dailyPuzzle = generateDailyPuzzle(today);
      const history = getPuzzleHistory();
      const cipherFilter = selectedCipherTypes.length > 0 ? selectedCipherTypes : null;
      const puzzle = generateInfinitePuzzle(selectedPuzzleTypes, cipherFilter, dailyPuzzle.puzzle, history);
      
      // Add puzzle to history to prevent repeats
      if (puzzle.puzzleKey) {
        addPuzzleToHistory(puzzle.puzzleKey);
      }
      
      const encrypted = encryptText(puzzle.puzzle.answer, puzzle.cipherType, puzzle.cipherKey);
      setEncryptedText(encrypted);
      setCipherType(CipherTypes[puzzle.cipherType] || puzzle.cipherType);
      setCipherHint(getCipherHint(puzzle.cipherType, puzzle.cipherKey));
      setCipherKey(puzzle.cipherKey);
      setCorrectAnswer(puzzle.puzzle.answer);
      setPuzzleQuestion(puzzle.puzzle.question);
    }
    
    setStartTime(Date.now());
    setUserAnswer('');
    setLastResult(null);
    setShowTip(false);
    setShowAnswer(false);
    setAnswerShown(false);
    setAttempts(0);
    
    // Load daily stats for daily mode
    if (mode === 'daily') {
      const stats = getDailyStats(new Date());
      if (stats && stats.solved) {
        setAttempts(stats.attempts);
        setShowAnswer(true);
        setAnswerShown(true);
      }
    }
  };

  // Load leaderboard
  useEffect(() => {
    const lb = getLeaderboard(mode);
    const today = new Date().toISOString().split('T')[0];
    const todayLeaderboard = mode === 'daily' 
      ? lb.filter(entry => entry.date === today).slice(0, 10)
      : lb.slice(0, 10); // Top 10 for infinite
    setLeaderboardState(todayLeaderboard);
  }, [attempts, mode]);

  const handleLogin = () => {
    if (username.trim()) {
      const userData = {
        username: username.trim(),
        createdAt: Date.now()
      };
      setUser(userData);
      setUserState(userData);
      setShowLogin(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userAnswer.trim() || !user) return;

    const normalizedUserAnswer = userAnswer.trim().toLowerCase();
    const normalizedCorrectAnswer = correctAnswer.toLowerCase();

    const isCorrect = normalizedUserAnswer === normalizedCorrectAnswer;
    setLastResult(isCorrect);
    setAttempts(prev => prev + 1);

    if (isCorrect) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setTimeTaken(elapsed);
      
      // Only update leaderboard if answer was not shown
      if (!answerShown) {
        const date = mode === 'daily' ? new Date() : null;
        updateLeaderboard(date, user.username, attempts + 1, elapsed, mode, true);
        
        if (mode === 'daily') {
          setDailyStats(new Date(), true, attempts + 1);
        }
      }
      
      // Reload leaderboard
      const lb = getLeaderboard(mode);
      const today = new Date().toISOString().split('T')[0];
      const todayLeaderboard = mode === 'daily' 
        ? lb.filter(entry => entry.date === today).slice(0, 10)
        : lb.slice(0, 10);
      setLeaderboardState(todayLeaderboard);
      
      // Auto-load next puzzle in infinite mode
      if (mode === 'infinite') {
        setTimeout(() => {
          loadPuzzle();
        }, 2000);
      }
    } else {
      setUserAnswer('');
    }
  };

  const handleShowAnswer = () => {
    setShowAnswer(!showAnswer);
    if (!showAnswer) {
      setAnswerShown(true); // Mark as invalid for leaderboard
    }
  };

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setShowFilters(newMode === 'infinite');
  };

  const togglePuzzleType = (type) => {
    setSelectedPuzzleTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const toggleCipherType = (type) => {
    setSelectedCipherTypes(prev => 
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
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
        <div className="text-center mb-8">
          <div className="flex items-center justify-between mb-4">
            {user && (
              <div className="text-sm text-white/60">
                👤 {user.username}
              </div>
            )}
            <h1 className="text-5xl font-black tracking-tighter text-white flex-1">
              PUZZLEDLE
            </h1>
            <div className="text-sm text-white/60">
              {dailyPuzzle && mode === 'daily' && (
                <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              )}
              {mode === 'infinite' && (
                <span>∞</span>
              )}
            </div>
          </div>
          
          {/* Timer Display for Daily Mode */}
          {mode === 'daily' && timeUntilMidnight && (
            <div className="mb-4 p-3 border border-white/20 bg-black/50 backdrop-blur-sm">
              <p className="text-xs text-white/60 mb-1 uppercase tracking-wider">Next Puzzle In</p>
              <p className="text-xl font-mono font-bold text-white">{timeUntilMidnight}</p>
            </div>
          )}
          
          <div className="w-32 h-0.5 bg-white mx-auto mb-4"></div>
          
          {/* Mode Toggle */}
          <div className="flex gap-2 justify-center mb-4">
            <button
              onClick={() => handleModeChange('daily')}
              className={`px-6 py-2 border font-medium transition-all uppercase tracking-wider ${
                mode === 'daily'
                  ? 'border-white bg-white/10 text-white'
                  : 'border-white/30 bg-black/50 hover:bg-white/10 text-white/60'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => handleModeChange('infinite')}
              className={`px-6 py-2 border font-medium transition-all uppercase tracking-wider ${
                mode === 'infinite'
                  ? 'border-white bg-white/10 text-white'
                  : 'border-white/30 bg-black/50 hover:bg-white/10 text-white/60'
              }`}
            >
              Infinite
            </button>
          </div>

          {/* Filter Toggle for Infinite Mode */}
          {mode === 'infinite' && (
            <div className="mb-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-1 border border-white/30 bg-black/50 hover:bg-white/10 text-white text-xs font-medium transition-all uppercase tracking-wider"
              >
                {showFilters ? 'Hide' : 'Show'} Filters
              </button>
            </div>
          )}

          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              className="px-4 py-1 border border-white/30 bg-black/50 hover:bg-white/10 text-white text-xs font-medium transition-all uppercase tracking-wider"
            >
              {showLeaderboard ? 'Hide' : 'Leaderboard'}
            </button>
            {user && (
              <button
                onClick={() => {
                  setUser(null);
                  setUserState(null);
                  setShowLogin(true);
                }}
                className="px-4 py-1 border border-white/30 bg-black/50 hover:bg-white/10 text-white text-xs font-medium transition-all uppercase tracking-wider"
              >
                Logout
              </button>
            )}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && mode === 'infinite' && (
          <div className="mb-6 p-6 border border-white/20 bg-black/80 backdrop-blur-sm">
            <h3 className="text-sm font-bold mb-4 uppercase tracking-wider">Filters</h3>
            
            {/* Puzzle Types */}
            <div className="mb-4">
              <p className="text-xs text-white/60 mb-2 uppercase">Puzzle Types</p>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => togglePuzzleType('riddle')}
                  className={`px-3 py-1 text-xs border transition-all ${
                    selectedPuzzleTypes.includes('riddle')
                      ? 'border-white bg-white/10 text-white'
                      : 'border-white/30 bg-black/50 text-white/60'
                  }`}
                >
                  Riddles
                </button>
                <button
                  onClick={() => togglePuzzleType('geo')}
                  className={`px-3 py-1 text-xs border transition-all ${
                    selectedPuzzleTypes.includes('geo')
                      ? 'border-white bg-white/10 text-white'
                      : 'border-white/30 bg-black/50 text-white/60'
                  }`}
                >
                  Geo Guesser
                </button>
              </div>
            </div>

            {/* Cipher Types */}
            <div>
              <p className="text-xs text-white/60 mb-2 uppercase">Cipher Types (leave empty for all)</p>
              <div className="flex gap-2 flex-wrap">
                {CIPHER_TYPES.map(cipher => (
                  <button
                    key={cipher}
                    onClick={() => toggleCipherType(cipher)}
                    className={`px-2 py-1 text-xs border transition-all ${
                      selectedCipherTypes.length === 0 || selectedCipherTypes.includes(cipher)
                        ? selectedCipherTypes.includes(cipher)
                          ? 'border-white bg-white/10 text-white'
                          : 'border-white/30 bg-black/50 text-white/60'
                        : 'border-white/10 bg-black/80 text-white/20'
                    }`}
                  >
                    {CipherTypes[cipher] || cipher}
                  </button>
                ))}
              </div>
              {selectedCipherTypes.length > 0 && (
                <button
                  onClick={() => setSelectedCipherTypes([])}
                  className="mt-2 px-3 py-1 text-xs border border-white/30 bg-black/50 hover:bg-white/10 text-white/60"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>
        )}

        {/* Login Modal */}
        {showLogin && !user && (
          <div className="mb-8 p-6 border border-white/20 bg-black/80 backdrop-blur-sm">
            <h2 className="text-xl font-bold mb-4 uppercase tracking-wider">Enter Your Name</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Your name"
                className="flex-1 px-4 py-2 bg-black border-2 border-white/20 focus:border-white/50 focus:outline-none text-white placeholder-white/30 uppercase"
                autoComplete="off"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                autoFocus
              />
              <button
                onClick={handleLogin}
                disabled={!username.trim()}
                className="px-6 py-2 bg-white hover:bg-white/90 disabled:bg-white/20 disabled:cursor-not-allowed text-black disabled:text-white/30 font-bold uppercase tracking-wider transition-all"
              >
                Start
              </button>
            </div>
          </div>
        )}

        {/* Leaderboard */}
        {showLeaderboard && leaderboard.length > 0 && (
          <div className="mb-6 p-6 border border-white/20 bg-black/80 backdrop-blur-sm">
            <h2 className="text-lg font-bold mb-4 uppercase tracking-wider">
              {mode === 'daily' ? "Today's Leaderboard" : "Infinite Mode Leaderboard"}
            </h2>
            <div className="space-y-2">
              {leaderboard.map((entry, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm border-b border-white/10 pb-2">
                  <span className="font-bold">#{idx + 1}</span>
                  <span>{entry.username}</span>
                  <span className="text-white/60">{entry.attempts} attempts</span>
                  <span className="text-white/40">{entry.timeTaken}s</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Puzzle Question */}
        {user && (
          <>
            <div className="mb-6">
              <p className="text-xl text-white/90 text-center leading-relaxed font-light">
                {puzzleQuestion}
              </p>
              {puzzleQuestion && puzzleQuestion.toLowerCase().includes('country') && (
                <p className="text-sm text-white/50 text-center mt-2">📍 Geographic Location</p>
              )}
            </div>

            {/* Encrypted Message */}
            <div className="mb-6">
              <div className="border border-white/20 bg-black/50 p-8 backdrop-blur-sm">
                <p className="text-3xl font-mono font-bold text-white text-center tracking-wider break-all">
                  {encryptedText}
                </p>
              </div>
            </div>

            {/* Options Row */}
            <div className="mb-6 flex gap-4 justify-center flex-wrap">
              <button
                onClick={() => setShowTip(!showTip)}
                className="px-4 py-2 border border-white/30 bg-black/50 hover:bg-white/10 hover:border-white/50 text-white text-xs font-medium transition-all uppercase tracking-wider"
              >
                {showTip ? 'Hide Tip' : 'Show Tip'}
              </button>
              <button
                onClick={handleShowAnswer}
                className="px-4 py-2 border border-white/30 bg-black/50 hover:bg-white/10 hover:border-white/50 text-white text-xs font-medium transition-all uppercase tracking-wider"
              >
                {showAnswer ? 'Hide Answer' : 'Show Answer'}
              </button>
              {mode === 'infinite' && (
                <button
                  onClick={loadPuzzle}
                  className="px-4 py-2 border border-white/30 bg-black/50 hover:bg-white/10 hover:border-white/50 text-white text-xs font-medium transition-all uppercase tracking-wider"
                >
                  New Puzzle
                </button>
              )}
            </div>

            {/* Invalid Warning */}
            {answerShown && (
              <div className="mb-6 p-3 border border-yellow-500/50 bg-yellow-500/10 text-center">
                <p className="text-xs text-yellow-400 uppercase tracking-wider">
                  ⚠️ Answer shown - This solve will not count for leaderboard
                </p>
              </div>
            )}

            {/* Tip Content */}
            {showTip && (
              <div className="mb-6 p-4 border border-yellow-500/30 bg-black/50 backdrop-blur-sm">
                <p className="text-xs font-bold text-yellow-400 mb-2 uppercase tracking-wider">
                  {cipherType}
                </p>
                {cipherKey && (
                  <p className="text-xs text-white/80 mb-2">
                    Key: <span className="font-mono font-bold text-white">{cipherKey}</span>
                  </p>
                )}
                <p className="text-xs text-white/70 leading-relaxed">
                  {cipherHint}
                </p>
              </div>
            )}

            {/* Answer Display */}
            {showAnswer && (
              <div className="mb-6 p-4 border border-green-500/30 bg-black/50 backdrop-blur-sm">
                <p className="text-xs font-bold text-green-400 mb-2 uppercase tracking-wider">
                  Answer
                </p>
                <p className="text-xl font-bold text-green-300">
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
                  <div className="text-center text-white/60 text-xs mt-2 space-y-1">
                    <p>Solved in {attempts} {attempts === 1 ? 'attempt' : 'attempts'}</p>
                    <p>Time: {timeTaken} seconds</p>
                    {!answerShown && mode === 'daily' && (
                      <p className="text-green-400">Check the leaderboard!</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Answer Form */}
            {!lastResult && (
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
            )}

            {/* Attempts Counter */}
            {attempts > 0 && !lastResult && (
              <div className="mt-6 text-center">
                <p className="text-sm text-white/40 uppercase tracking-wider">
                  Attempts: <span className="text-white/60">{attempts}</span>
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
