import { UserProfile } from "../types";
import { getEarnedBadges } from "../utils";
import { BADGES, PUZZLE_LEVELS } from "../data";
import { Trophy, Star, Target, Crown, Award, ChevronLeft } from "lucide-react";

interface ProfileProps {
  user: UserProfile;
  onBack: () => void;
}

export default function Profile({ user, onBack }: ProfileProps) {
  const earnedBadges = getEarnedBadges(user);
  const earnedBadgeIds = new Set(earnedBadges.map((b) => b.id));
  const currentLevelIndex = (user.currentLevel || 1) - 1;
  const currentLevelData = PUZZLE_LEVELS[currentLevelIndex] || PUZZLE_LEVELS[0];

  return (
    <div className="mx-auto max-w-4xl flex flex-col gap-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 self-start rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-900 shadow-sm border border-indigo-100 transition-colors hover:bg-indigo-50"
      >
        <ChevronLeft size={18} />
        KEMBALI KE GAME
      </button>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* User Info Card */}
        <div className="flex-1 rounded-3xl bg-white p-8 shadow-xl border-8 border-indigo-100 flex flex-col items-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-indigo-100 bg-pink-500 text-3xl font-bold text-white shadow-md mb-4">
            {user.displayName.substring(0, 2).toUpperCase()}
          </div>
          <h2 className="text-2xl font-black text-indigo-900">{user.displayName}</h2>
          <p className="text-indigo-500 font-bold mb-6">{user.className}</p>

          <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-indigo-50 rounded-2xl p-4 flex flex-col items-center">
              <span className="text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">Skor Total</span>
              <span className="text-3xl font-black text-indigo-700">{user.score}</span>
            </div>
            <div className="bg-orange-50 rounded-2xl p-4 flex flex-col items-center">
              <span className="text-orange-400 text-xs font-bold uppercase tracking-wider mb-1">Kata Selesai</span>
              <span className="text-3xl font-black text-orange-600">{user.completedWords.length}</span>
            </div>
            <div className="bg-red-50 rounded-2xl p-4 flex flex-col items-center">
              <span className="text-red-400 text-xs font-bold uppercase tracking-wider mb-1">Streak Harian</span>
              <span className="text-3xl font-black text-red-600">{user.dailyStreak || 0}</span>
            </div>
          </div>
        </div>

        {/* Level Card */}
        <div className="flex-1 rounded-3xl bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 shadow-xl text-white flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-4 opacity-80">
            <Target size={24} />
            <span className="font-bold uppercase tracking-widest text-sm">Status Saat Ini</span>
          </div>
          <h3 className="text-5xl font-black mb-2">Level {user.currentLevel || 1}</h3>
          <p className="text-xl font-medium text-indigo-100 mb-8">{currentLevelData.title}</p>
          
          <div className="bg-white/10 rounded-2xl p-5 border border-white/20">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-indigo-100">Progres Keseluruhan</span>
              <span className="font-black">{Math.min(100, Math.round(((user.currentLevel || 1) / PUZZLE_LEVELS.length) * 100))}%</span>
            </div>
            <div className="h-3 w-full bg-black/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-yellow-400 rounded-full"
                style={{ width: `${Math.min(100, ((user.currentLevel || 1) / PUZZLE_LEVELS.length) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <div className="rounded-3xl bg-white p-8 shadow-xl border-8 border-indigo-100">
        <div className="flex items-center gap-3 mb-8">
          <Award className="text-orange-500" size={32} />
          <h2 className="text-2xl font-black text-indigo-900">Pencapaian & Lencana</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BADGES.map((badge) => {
            const isEarned = earnedBadgeIds.has(badge.id);
            return (
              <div 
                key={badge.id}
                className={`rounded-2xl p-4 flex items-center gap-4 border-2 transition-all ${
                  isEarned 
                    ? "bg-yellow-50 border-yellow-200 shadow-sm" 
                    : "bg-slate-50 border-slate-100 opacity-60 grayscale"
                }`}
              >
                <div className="text-4xl">
                  {badge.icon}
                </div>
                <div className="flex flex-col">
                  <h4 className={`font-black ${isEarned ? "text-yellow-800" : "text-slate-500"}`}>
                    {badge.name}
                  </h4>
                  <p className={`text-sm ${isEarned ? "text-yellow-700" : "text-slate-400"}`}>
                    {badge.description}
                  </p>
                  {!isEarned && (
                    <p className="text-xs font-bold mt-1 text-slate-400">
                      Butuh {badge.threshold} poin
                    </p>
                  )}
                </div>
                {isEarned && (
                  <div className="ml-auto bg-yellow-200 text-yellow-800 text-[10px] font-black px-2 py-1 rounded-lg uppercase">
                    Terbuka
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
