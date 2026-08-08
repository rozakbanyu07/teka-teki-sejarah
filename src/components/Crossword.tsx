import { useState, useEffect, useMemo, useRef, type FormEvent } from "react";
import { WordData, GridCell, UserProfile } from "../types";
import { PUZZLE_LEVELS } from "../data";
import { cn, getDailyChallenge } from "../utils";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { CheckCircle2, ChevronRight } from "lucide-react";
import confetti from "canvas-confetti";
import { playCorrectSound, playIncorrectSound } from "../audio";

interface CrosswordProps {
  user: UserProfile;
  isDailyChallenge?: boolean;
}

export default function Crossword({ user, isDailyChallenge }: CrosswordProps) {
  const currentLevelIndex = (user.currentLevel || 1) - 1;
  const levelData = useMemo(() => {
    if (isDailyChallenge) {
      return getDailyChallenge();
    }
    return PUZZLE_LEVELS[currentLevelIndex] || PUZZLE_LEVELS[0];
  }, [isDailyChallenge, currentLevelIndex]);

  const puzzleWords = levelData.words;
  const gridWidth = levelData.gridWidth;
  const gridHeight = levelData.gridHeight;

  const completedWords = useMemo(() => new Set(user.completedWords || []), [user.completedWords]);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [currentWordInput, setCurrentWordInput] = useState("");
  const [isError, setIsError] = useState(false);

  // Generate grid structure
  const grid = useMemo(() => {
    const cells: Record<string, GridCell> = {};
    puzzleWords.forEach((word) => {
      for (let i = 0; i < word.answer.length; i++) {
        const cx = word.direction === "across" ? word.x + i : word.x;
        const cy = word.direction === "down" ? word.y + i : word.y;
        const key = `${cx},${cy}`;
        if (!cells[key]) {
          cells[key] = { x: cx, y: cy, letter: word.answer[i], wordIds: [] };
        }
        cells[key].wordIds.push(word.id);
        if (i === 0) {
          cells[key].number = word.number;
        }
      }
    });
    return cells;
  }, [puzzleWords]);

  const selectedWord = puzzleWords.find((w) => w.id === selectedWordId);

  const handleCellClick = (cx: number, cy: number, cellWordIds: string[]) => {
    if (cellWordIds.length === 0) return;
    
    let newSelectedId = cellWordIds[0];
    if (selectedWordId && cellWordIds.includes(selectedWordId)) {
      // Toggle to the other word if intersection
      const otherId = cellWordIds.find((id) => id !== selectedWordId);
      if (otherId) newSelectedId = otherId;
    } else if (cellWordIds.length > 1) {
      newSelectedId = cellWordIds[0]; // Default to across if both (usually handled by sorting, but 0 is fine)
    }

    setSelectedWordId(newSelectedId);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Pre-fill input if already solved
  useEffect(() => {
    if (selectedWord && completedWords.has(selectedWord.id)) {
      setCurrentWordInput(selectedWord.answer);
    } else {
      setCurrentWordInput("");
    }
    setIsError(false);
  }, [selectedWord, completedWords]);

  const submitWord = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!selectedWord) return;
    if (completedWords.has(selectedWord.id)) return;

    if (currentWordInput === selectedWord.answer) {
      // Correct!
      playCorrectSound();
      const newCompleted = [...(user.completedWords || []), selectedWord.id];
      let newScore = (user.score || 0) + selectedWord.answer.length * 10;
      setIsError(false);
      setCurrentWordInput("");
      setSelectedWordId(null);

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      const newCompletedSet = new Set(newCompleted);
      const levelFinished = puzzleWords.every((w) => newCompletedSet.has(w.id));
      
      const updatePayload: any = {
        completedWords: newCompleted,
        score: newScore,
        updatedAt: Date.now()
      };

      if (isDailyChallenge && levelFinished) {
         const todayStr = new Date().toISOString().split('T')[0];
         if (user.dailyChallengeCompletedDate !== todayStr) {
             updatePayload.score = newScore + 500;
             updatePayload.dailyChallengeCompletedDate = todayStr;
             
             const yesterday = new Date();
             yesterday.setDate(yesterday.getDate() - 1);
             const yesterdayStr = yesterday.toISOString().split('T')[0];
             
             if (user.dailyChallengeCompletedDate === yesterdayStr) {
                 updatePayload.dailyStreak = (user.dailyStreak || 0) + 1;
             } else {
                 updatePayload.dailyStreak = 1;
             }
         }
      }

      // Save to Firebase
      try {
        await updateDoc(doc(db, "users", user.uid), updatePayload);
      } catch (err) {
        console.error("Failed to save progress", err);
      }
    } else {
      playIncorrectSound();
      setIsError(true);
      setTimeout(() => setIsError(false), 800);
    }
  };

  const handleNextLevel = async () => {
    const nextLevel = (user.currentLevel || 1) + 1;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        currentLevel: nextLevel,
        updatedAt: Date.now()
      });
      setSelectedWordId(null);
      setCurrentWordInput("");
    } catch (err) {
      console.error("Failed to advance level", err);
    }
  };

  const getCellLetter = (cx: number, cy: number, cellWordIds: string[]) => {
    for (const wId of cellWordIds) {
      if (completedWords.has(wId)) {
        const word = puzzleWords.find((w) => w.id === wId)!;
        if (word.direction === "across") return word.answer[cx - word.x];
        if (word.direction === "down") return word.answer[cy - word.y];
      }
    }
    if (selectedWord && cellWordIds.includes(selectedWord.id) && currentWordInput) {
      if (selectedWord.direction === "across") return currentWordInput[cx - selectedWord.x] || "";
      if (selectedWord.direction === "down") return currentWordInput[cy - selectedWord.y] || "";
    }
    return "";
  };

  const isLevelComplete = puzzleWords.every((word) => completedWords.has(word.id));
  const isGameFinished = isLevelComplete && currentLevelIndex === PUZZLE_LEVELS.length - 1;

  return (
    <div className="flex flex-col gap-6 w-full xl:flex-row">
      <div className="flex flex-col items-center gap-6 flex-1 min-w-0">
        <div className="w-full flex items-center justify-between bg-white rounded-2xl p-4 shadow-sm border border-indigo-50">
          <div className="flex items-center gap-3">
            <div className={`font-black px-4 py-2 rounded-xl ${isDailyChallenge ? 'bg-yellow-100 text-yellow-700' : 'bg-indigo-100 text-indigo-700'}`}>
              {isDailyChallenge ? 'HARIAN' : `LEVEL ${levelData.id}`}
            </div>
            <h2 className="font-bold text-indigo-900">{isDailyChallenge ? 'Tantangan Harian' : levelData.title}</h2>
          </div>
          <div className="text-sm font-bold text-slate-400 uppercase tracking-wider">
            {puzzleWords.filter(w => completedWords.has(w.id)).length} / {puzzleWords.length} Selesai
          </div>
        </div>

        {isLevelComplete && !isGameFinished && !isDailyChallenge && (
          <div className="rounded-2xl bg-indigo-50 p-6 text-center shadow-md w-full border-4 border-indigo-200">
            <h2 className="mb-2 text-2xl font-black text-indigo-700 uppercase tracking-wide">Level Selesai! 🎉</h2>
            <p className="text-indigo-600 font-bold mb-6">Kamu telah menyelesaikan semua teka-teki di level ini.</p>
            <button
              onClick={handleNextLevel}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-3 font-black tracking-wider text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
            >
              LANJUT LEVEL BERIKUTNYA
              <ChevronRight size={20} />
            </button>
          </div>
        )}

        {isGameFinished && !isDailyChallenge && (
          <div className="rounded-2xl bg-green-50 p-6 text-center shadow-md w-full border-4 border-green-200">
            <h2 className="mb-2 text-2xl font-black text-green-700 uppercase tracking-wide">Luar Biasa! 🎉</h2>
            <p className="text-green-600 font-bold">Kamu telah menyelesaikan semua level di game ini!</p>
          </div>
        )}

        {isDailyChallenge && isLevelComplete && (
          <div className="rounded-2xl bg-yellow-50 p-6 text-center shadow-md w-full border-4 border-yellow-300">
            <h2 className="mb-2 text-2xl font-black text-yellow-700 uppercase tracking-wide">Tantangan Harian Selesai! 🌟</h2>
            <p className="text-yellow-600 font-bold mb-2">Kamu mendapatkan +500 Poin Bonus dan Badge Tantangan Harian!</p>
            <p className="text-yellow-700 text-sm">Kembali besok untuk tantangan baru.</p>
          </div>
        )}
        
        {/* Grid Container */}
        <div className="w-full overflow-x-auto rounded-3xl bg-white p-6 shadow-xl border-8 border-indigo-100 relative">
          <div className="absolute top-4 left-4 bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider hidden sm:block">
            Game Grid {gridWidth}x{gridHeight}
          </div>
          <div 
            className="relative touch-none select-none my-4 mx-auto"
            style={{ 
              width: `${gridWidth * 2.5}rem`, 
              height: `${gridHeight * 2.5}rem`,
              minWidth: `${gridWidth * 2.5}rem`
            }}
          >
            {(Object.values(grid) as GridCell[]).map((cell) => {
              const isSelected = selectedWordId && cell.wordIds.includes(selectedWordId);
              const val = getCellLetter(cell.x, cell.y, cell.wordIds);
              const isSolved = cell.wordIds.every(id => completedWords.has(id));

              return (
                <div
                  key={`${cell.x},${cell.y}`}
                  onClick={() => handleCellClick(cell.x, cell.y, cell.wordIds)}
                  className={cn(
                    "absolute flex cursor-pointer items-center justify-center rounded font-bold transition-all duration-200",
                    "h-9 w-9 text-lg",
                    isSelected ? "bg-indigo-600 text-white border-2 border-yellow-400 scale-110 z-10 shadow-md" : 
                    isSolved ? "bg-indigo-900 text-white shadow-sm" : 
                    "bg-white border-2 border-indigo-200 text-indigo-900 hover:bg-indigo-50"
                  )}
                  style={{
                    left: `${cell.x * 2.5}rem`,
                    top: `${cell.y * 2.5}rem`,
                  }}
                >
                  {cell.number && (
                    <span className={cn("absolute left-0.5 top-0.5 text-[8px] font-bold leading-none", isSelected || isSolved ? "text-indigo-200" : "text-indigo-400")}>
                      {cell.number}
                    </span>
                  )}
                  {val && <span>{val}</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Word Clue and Input */}
        <div className="w-full rounded-3xl bg-white p-6 shadow-xl border-8 border-indigo-100 flex-1 flex flex-col justify-center min-h-[140px]">
          {selectedWord ? (
            <form onSubmit={submitWord} className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 font-black text-indigo-700">
                  {selectedWord.number}
                </span>
                <p className="text-lg font-bold text-indigo-900 mt-1">{selectedWord.clue}</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={currentWordInput}
                  onChange={(e) => {
                    setCurrentWordInput(e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, selectedWord.answer.length));
                    setIsError(false);
                  }}
                  disabled={completedWords.has(selectedWord.id) || isLevelComplete}
                  placeholder={`Jawaban (${selectedWord.answer.length} huruf)`}
                  className={cn(
                    "flex-1 rounded-xl border-2 px-4 py-3 text-lg font-black tracking-widest text-indigo-900 outline-none focus:ring-0 disabled:bg-indigo-50 transition-colors",
                    isError ? "border-red-500 bg-red-50" : "border-indigo-200 focus:border-indigo-600"
                  )}
                />
                {!completedWords.has(selectedWord.id) && !isLevelComplete && (
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-8 py-3 font-black tracking-wider text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                  >
                    JAWAB
                  </button>
                )}
                {completedWords.has(selectedWord.id) && (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600">
                    <CheckCircle2 size={24} />
                  </div>
                )}
              </div>
              <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Arah: {selectedWord.direction === "across" ? "Mendatar" : "Menurun"} • {selectedWord.answer.length} Huruf
              </p>
            </form>
          ) : (
            <div className="flex h-full items-center justify-center text-indigo-300 font-bold tracking-widest uppercase text-sm">
              <p>PILIH KOTAK PADA TEKA-TEKI UNTUK MENJAWAB</p>
            </div>
          )}
        </div>
      </div>

      {/* Clues List */}
      <div className="flex w-full xl:w-[450px] shrink-0 flex-col gap-6 rounded-3xl bg-white p-6 shadow-xl h-fit">
        <h2 className="mb-2 flex items-center gap-2 font-black text-indigo-900">
          <span className="rounded bg-indigo-100 p-1 text-indigo-600">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </span>
          PETUNJUK SOAL
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-1 flex-1">
          <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4 flex flex-col">
            <h3 className="mb-3 text-xs font-black uppercase tracking-widest text-orange-700">Mendatar</h3>
            <ul className="space-y-3 text-sm">
              {puzzleWords.filter((w) => w.direction === "across").map((w) => (
                <li 
                  key={w.id} 
                  className={cn(
                    "cursor-pointer rounded-lg p-2 shadow-sm transition-all flex items-start gap-2",
                    selectedWordId === w.id ? "bg-indigo-600 text-white shadow-md ring-4 ring-indigo-200" :
                    completedWords.has(w.id) ? "opacity-50 line-through bg-white" :
                    "bg-white border-l-4 border-orange-400 hover:bg-orange-100"
                  )}
                  onClick={() => setSelectedWordId(w.id)}
                >
                  <span className={cn("font-black shrink-0", selectedWordId === w.id ? "text-white" : "text-orange-700")}>{w.number}.</span>
                  <span className={selectedWordId === w.id ? "font-medium" : "text-stone-700"}>{w.clue}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 flex flex-col">
            <h3 className="mb-3 text-xs font-black uppercase tracking-widest text-emerald-700">Menurun</h3>
            <ul className="space-y-3 text-sm">
              {puzzleWords.filter((w) => w.direction === "down").map((w) => (
                <li 
                  key={w.id} 
                  className={cn(
                    "cursor-pointer rounded-lg p-2 shadow-sm transition-all flex items-start gap-2",
                    selectedWordId === w.id ? "bg-indigo-600 text-white shadow-md ring-4 ring-indigo-200" :
                    completedWords.has(w.id) ? "opacity-50 line-through bg-white" :
                    "bg-white border-l-4 border-emerald-400 hover:bg-emerald-100"
                  )}
                  onClick={() => setSelectedWordId(w.id)}
                >
                  <span className={cn("font-black shrink-0", selectedWordId === w.id ? "text-white" : "text-emerald-700")}>{w.number}.</span>
                  <span className={selectedWordId === w.id ? "font-medium" : "text-stone-700"}>{w.clue}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
