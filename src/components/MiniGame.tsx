import { useState, useEffect } from "react";
import { UserProfile } from "../types";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { PUZZLE_LEVELS } from "../data";
import { Check, X, ChevronLeft } from "lucide-react";

interface MiniGameProps {
  user: UserProfile;
  onBack: () => void;
}

export default function MiniGame({ user, onBack }: MiniGameProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Generate questions from puzzle words
    const allWords = PUZZLE_LEVELS.flatMap(l => l.words);
    // Shuffle and pick 10
    const shuffled = [...allWords].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 10).map(w => {
      // 50% chance to have correct answer, 50% chance wrong answer
      const isCorrect = Math.random() > 0.5;
      const displayAnswer = isCorrect ? w.answer : shuffled[Math.floor(Math.random() * shuffled.length)].answer;
      return {
        clue: w.clue,
        displayAnswer,
        isCorrect,
        actualAnswer: w.answer
      };
    });
    setQuestions(selected);
  }, []);

  const handleAnswer = (userAnswer: boolean) => {
    const isCorrect = questions[questionIndex].isCorrect === userAnswer;
    const newScore = isCorrect ? score + 10 : score;
    
    if (isCorrect) {
      setScore(newScore);
    }
    
    if (questionIndex < questions.length - 1) {
      setQuestionIndex(i => i + 1);
    } else {
      setGameOver(true);
      saveScore(newScore);
    }
  };

  const saveScore = async (finalScore: number) => {
    setSaving(true);
    try {
      const updatedScore = (user.score || 0) + finalScore;
      await updateDoc(doc(db, "users", user.uid), {
        score: updatedScore
      });
    } catch (err) {
      console.error("Error saving score:", err);
    }
    setSaving(false);
  };

  const resetGame = () => {
    setQuestionIndex(0);
    setScore(0);
    setGameOver(false);
    
    // Generate new questions
    const allWords = PUZZLE_LEVELS.flatMap(l => l.words);
    const shuffled = [...allWords].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 10).map(w => {
      const isCorrect = Math.random() > 0.5;
      const displayAnswer = isCorrect ? w.answer : shuffled[Math.floor(Math.random() * shuffled.length)].answer;
      return {
        clue: w.clue,
        displayAnswer,
        isCorrect,
        actualAnswer: w.answer
      };
    });
    setQuestions(selected);
  };

  if (questions.length === 0) return <div>Loading...</div>;

  if (gameOver) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 shadow-xl border-8 border-indigo-100 text-center">
        <h2 className="text-3xl font-black text-indigo-900 mb-4">Permainan Selesai!</h2>
        <p className="text-lg text-indigo-600 mb-6">Skor kamu di Mini Game ini:</p>
        <div className="text-6xl font-black text-orange-500 mb-8">+{score}</div>
        <div className="flex gap-4 justify-center">
          <button
            onClick={onBack}
            className="rounded-full bg-indigo-100 px-8 py-3 font-black text-indigo-900 shadow-sm transition hover:bg-indigo-200 border-2 border-indigo-200"
          >
            KEMBALI
          </button>
          <button
            onClick={resetGame}
            className="rounded-full bg-indigo-600 px-8 py-3 font-black text-white shadow-lg transition hover:bg-indigo-700"
          >
            MAINKAN LAGI
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[questionIndex];

  return (
    <div className="mx-auto max-w-lg flex flex-col gap-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-900 shadow-sm border border-indigo-100 transition-colors hover:bg-indigo-50"
      >
        <ChevronLeft size={18} />
        KEMBALI KE GAME
      </button>

      <div className="rounded-3xl bg-white p-8 shadow-xl border-8 border-indigo-100 text-center">
        <div className="flex justify-between items-center mb-8">
          <span className="text-indigo-400 font-bold">Pertanyaan {questionIndex + 1}/{questions.length}</span>
          <span className="text-orange-500 font-black">Skor: {score}</span>
        </div>
        
        <div className="bg-indigo-50 p-6 rounded-2xl mb-8">
          <p className="text-sm text-indigo-400 font-bold uppercase mb-2">Benar atau Salah?</p>
          <p className="text-xl font-medium text-indigo-900 mb-6">"{currentQ.clue}"</p>
          <p className="text-2xl font-black text-indigo-600 tracking-widest">{currentQ.displayAnswer}</p>
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => handleAnswer(true)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-500 px-6 py-4 font-black text-white shadow-lg shadow-green-200 transition hover:bg-green-600"
          >
            <Check size={24} />
            BENAR
          </button>
          <button
            onClick={() => handleAnswer(false)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-6 py-4 font-black text-white shadow-lg shadow-red-200 transition hover:bg-red-600"
          >
            <X size={24} />
            SALAH
          </button>
        </div>
      </div>
    </div>
  );
}
