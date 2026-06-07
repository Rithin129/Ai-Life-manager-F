import { useState, useEffect, useCallback } from 'react';
import { Puzzle, Trophy, Flame, Clock, RotateCcw, Play, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store';

type GameType = 'memory' | 'math' | 'word';

export function Games() {
  const { gameStats } = useStore();
  const [activeGame, setActiveGame] = useState<GameType | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Mind Games</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button onClick={() => setActiveGame('memory')} className="card text-left hover:scale-[1.02] transition-transform">
          <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mb-4">
            <Puzzle size={32} className="text-white" />
          </div>
          <h3 className="font-semibold text-xl mb-2">Memory Match</h3>
          <p className="text-[--text-muted] mb-4">Find matching pairs by flipping cards</p>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1"><Trophy size={14} className="text-[--warning]" /> Best: {gameStats.memoryMatch.bestTime || '---'}</span>
            <span className="flex items-center gap-1"><Flame size={14} className="text-[--danger]" /> {gameStats.memoryMatch.streak} day streak</span>
          </div>
        </button>

        <button onClick={() => setActiveGame('math')} className="card text-left hover:scale-[1.02] transition-transform">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#22c55e] to-[#16a34a] flex items-center justify-center mb-4">
            <span className="text-white text-2xl font-bold">+−</span>
          </div>
          <h3 className="font-semibold text-xl mb-2">Math Sprint</h3>
          <p className="text-[--text-muted] mb-4">Solve math problems against the clock</p>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1"><Trophy size={14} className="text-[--warning]" /> Best: {gameStats.mathSprint.bestScore}</span>
            <span className="flex items-center gap-1"><Flame size={14} className="text-[--danger]" /> {gameStats.mathSprint.streak} day streak</span>
          </div>
        </button>

        <button onClick={() => setActiveGame('word')} className="card text-left hover:scale-[1.02] transition-transform">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8b5cf6] to-[#7c3aed] flex items-center justify-center mb-4">
            <span className="text-white text-2xl font-bold">ABC</span>
          </div>
          <h3 className="font-semibold text-xl mb-2">Word Scramble</h3>
          <p className="text-[--text-muted] mb-4">Unscramble letters to form words</p>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1"><Trophy size={14} className="text-[--warning]" /> Best: {gameStats.wordScramble.bestScore}</span>
            <span className="flex items-center gap-1"><Flame size={14} className="text-[--danger]" /> {gameStats.wordScramble.streak} day streak</span>
          </div>
        </button>
      </div>

      {activeGame === 'memory' && <MemoryGame onClose={() => setActiveGame(null)} />}
      {activeGame === 'math' && <MathSprint onClose={() => setActiveGame(null)} />}
      {activeGame === 'word' && <WordScramble onClose={() => setActiveGame(null)} />}
    </div>
  );
}

function MemoryGame({ onClose }: { onClose: () => void }) {
  const { gameStats, updateGameStats } = useStore();
  const [cards, setCards] = useState<{ id: number; emoji: string; flipped: boolean; matched: boolean }[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);

  const emojis = ['🍎', '🍕', '🎮', '🎨', '🚀', '⚽', '🎸', '📚'];

  const init = useCallback(() => {
    const shuffled = [...emojis, ...emojis]
      .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlipped([]);
    setMoves(0);
    setTime(0);
    setPlaying(true);
    setCompleted(false);
  }, []);

  useEffect(() => {
    if (!playing || completed) return;
    const interval = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [playing, completed]);

  useEffect(() => {
    if (flipped.length === 2) {
      const [a, b] = flipped;
      if (cards[a].emoji === cards[b].emoji) {
        setCards(prev => prev.map((c, i) => i === a || i === b ? { ...c, matched: true } : c));
        setFlipped([]);
        if (cards.every(c => c.matched || (a === c.id ? true : false))) {
          const matched = cards.filter((c, i) => i === a || i === b || c.matched).length;
          if (matched === cards.length) {
            setCompleted(true);
            if (!gameStats.memoryMatch.bestTime || time < gameStats.memoryMatch.bestTime) {
              updateGameStats('memoryMatch', { bestTime: time, gamesPlayed: gameStats.memoryMatch.gamesPlayed + 1, streak: gameStats.memoryMatch.streak + 1 });
            } else {
              updateGameStats('memoryMatch', { gamesPlayed: gameStats.memoryMatch.gamesPlayed + 1, streak: gameStats.memoryMatch.streak + 1 });
            }
          }
        }
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
      setMoves(m => m + 1);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
  }, [flipped, cards]);

  const flip = (i: number) => {
    if (flipped.length < 2 && !cards[i].flipped && !cards[i].matched) {
      setCards(prev => prev.map((c, idx) => idx === i ? { ...c, flipped: true } : c));
      setFlipped(prev => [...prev, i]);
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-xl">Memory Match</h3>
        <button onClick={onClose} className="text-[--text-muted] hover:text-white">Close</button>
      </div>
      {!playing && !completed && (
        <div className="text-center py-8">
          <p className="text-[--text-muted] mb-4">Match all pairs in the shortest time possible</p>
          <button onClick={init} className="btn-primary flex items-center gap-2 mx-auto">
            <Play size={18} /> Start Game
          </button>
        </div>
      )}
      {playing && (
        <>
          <div className="flex justify-center gap-8 mb-6">
            <span className="flex items-center gap-2"><Clock size={18} className="text-[--info]" /> {time}s</span>
            <span className="flex items-center gap-2"><Puzzle size={18} className="text-[--accent-purple]" /> {moves} moves</span>
          </div>
          <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
            {cards.map((card, i) => (
              <button key={card.id} onClick={() => flip(i)} className={`aspect-square rounded-xl text-3xl transition-all ${card.flipped || card.matched ? 'bg-white/10' : 'gradient-bg'}`}>
                {(card.flipped || card.matched) ? card.emoji : '?'}
              </button>
            ))}
          </div>
        </>
      )}
      {completed && (
        <div className="text-center py-8">
          <CheckCircle2 size={64} className="mx-auto text-[--success] mb-4" />
          <p className="text-2xl font-bold mb-2">Completed!</p>
          <p className="text-[--text-muted] mb-4">Time: {time}s | Moves: {moves}</p>
          <button onClick={init} className="btn-primary flex items-center gap-2 mx-auto">
            <RotateCcw size={18} /> Play Again
          </button>
        </div>
      )}
    </div>
  );
}

function MathSprint({ onClose }: { onClose: () => void }) {
  const { gameStats, updateGameStats } = useStore();
  const [question, setQuestion] = useState({ num1: 0, num2: 0, op: '+', answer: 0 });
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const generate = () => {
    const ops = ['+', '-', '*'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    const num1 = Math.floor(Math.random() * 20) + 1;
    const num2 = Math.floor(Math.random() * 20) + 1;
    const answer = op === '+' ? num1 + num2 : op === '-' ? num1 - num2 : num1 * num2;
    setQuestion({ num1, num2, op, answer });
  };

  useEffect(() => {
    if (!playing || gameOver) return;
    if (timeLeft <= 0) {
      setGameOver(true);
      setPlaying(false);
      if (score > gameStats.mathSprint.bestScore) {
        updateGameStats('mathSprint', { bestScore: score, gamesPlayed: gameStats.mathSprint.gamesPlayed + 1, streak: gameStats.mathSprint.streak + 1 });
      } else {
        updateGameStats('mathSprint', { gamesPlayed: gameStats.mathSprint.gamesPlayed + 1, streak: gameStats.mathSprint.streak + 1 });
      }
      return;
    }
    const interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/set-state-in-effect
  }, [playing, gameOver, timeLeft]);

  const start = () => {
    setScore(0);
    setTimeLeft(60);
    setGameOver(false);
    setPlaying(true);
    generate();
  };

  const check = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && playing) {
      if (parseInt(input) === question.answer) {
        setScore(s => s + 1);
        setInput('');
        generate();
      } else {
        setScore(s => Math.max(0, s - 1));
        setInput('');
      }
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-xl">Math Sprint</h3>
        <button onClick={onClose} className="text-[--text-muted] hover:text-white">Close</button>
      </div>
      {!playing && !gameOver && (
        <div className="text-center py-8">
          <p className="text-[--text-muted] mb-4">Solve as many problems as you can in 60 seconds</p>
          <button onClick={start} className="btn-primary flex items-center gap-2 mx-auto">
            <Play size={18} /> Start
          </button>
        </div>
      )}
      {playing && (
        <>
          <div className="flex justify-center gap-8 mb-6">
            <span className="text-2xl font-bold font-mono">{score}</span>
            <span className="text-2xl font-mono text-[--danger]">{timeLeft}s</span>
          </div>
          <div className="text-center mb-6">
            <p className="text-5xl font-bold font-mono mb-6">{question.num1} {question.op} {question.num2} = ?</p>
            <input type="number" value={input} onChange={e => setInput(e.target.value)} onKeyDown={check} className="text-center text-3xl w-32" autoFocus />
          </div>
        </>
      )}
      {gameOver && (
        <div className="text-center py-8">
          <p className="text-2xl font-bold mb-2">Game Over!</p>
          <p className="text-4xl font-bold font-mono gradient-text mb-4">{score} points</p>
          <button onClick={start} className="btn-primary">Play Again</button>
        </div>
      )}
    </div>
  );
}

function WordScramble({ onClose }: { onClose: () => void }) {
  const { gameStats, updateGameStats } = useStore();
  const words = ['PUZZLE', 'KEYBOARD', 'PROGRAM', 'CALENDAR', 'REMINDER', 'HEALTHY', 'EXERCISE', 'FOCUS'];
  const [word, setWord] = useState('');
  const [scrambled, setScrambled] = useState('');
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [playing, setPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const scramble = (w: string) => w.split('').sort(() => Math.random() - 0.5).join('');

  const newWord = () => {
    const w = words[Math.floor(Math.random() * words.length)];
    setWord(w);
    setScrambled(scramble(w));
  };

  useEffect(() => {
    if (!playing || gameOver) return;
    if (timeLeft <= 0) {
      setGameOver(true);
      setPlaying(false);
      if (score > gameStats.wordScramble.bestScore) {
        updateGameStats('wordScramble', { bestScore: score, gamesPlayed: gameStats.wordScramble.gamesPlayed + 1, streak: gameStats.wordScramble.streak + 1 });
      } else {
        updateGameStats('wordScramble', { gamesPlayed: gameStats.wordScramble.gamesPlayed + 1, streak: gameStats.wordScramble.streak + 1 });
      }
      return;
    }
    const interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/set-state-in-effect
  }, [playing, gameOver, timeLeft]);

  const start = () => {
    setScore(0);
    setTimeLeft(60);
    setGameOver(false);
    setPlaying(true);
    newWord();
  };

  const check = () => {
    if (input.toUpperCase() === word) {
      setScore(s => s + 1);
      setInput('');
      newWord();
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-xl">Word Scramble</h3>
        <button onClick={onClose} className="text-[--text-muted] hover:text-white">Close</button>
      </div>
      {!playing && !gameOver && (
        <div className="text-center py-8">
          <p className="text-[--text-muted] mb-4">Unscramble the letters to form words</p>
          <button onClick={start} className="btn-primary flex items-center gap-2 mx-auto">
            <Play size={18} /> Start
          </button>
        </div>
      )}
      {playing && (
        <>
          <div className="flex justify-center gap-8 mb-6">
            <span className="text-2xl font-bold font-mono">{score} pts</span>
            <span className="text-2xl font-mono text-[--danger]">{timeLeft}s</span>
          </div>
          <div className="text-center mb-6">
            <p className="text-4xl font-bold font-mono tracking-widest mb-6 gradient-text">{scrambled}</p>
            <input type="text" value={input} onChange={e => setInput(e.target.value.toUpperCase())} onKeyDown={e => e.key === 'Enter' && check()} className="text-center text-2xl w-48" autoFocus />
          </div>
          <button onClick={check} className="btn-primary mx-auto flex">Submit</button>
        </>
      )}
      {gameOver && (
        <div className="text-center py-8">
          <p className="text-2xl font-bold mb-2">Game Over!</p>
          <p className="text-4xl font-bold font-mono gradient-text mb-4">{score} points</p>
          <button onClick={start} className="btn-primary">Play Again</button>
        </div>
      )}
    </div>
  );
}
