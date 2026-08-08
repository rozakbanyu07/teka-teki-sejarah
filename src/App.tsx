import { useState, useEffect } from "react";
import Auth from "./components/Auth";
import Crossword from "./components/Crossword";
import Leaderboard from "./components/Leaderboard";
import Profile from "./components/Profile";
import MiniGame from "./components/MiniGame";
import Tutorial from "./components/Tutorial";
import { UserProfile } from "./types";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "./firebase";
import { LogOut, User, Calendar, Flame, Gamepad2, HelpCircle } from "lucide-react";
import { getEarnedBadges } from "./utils";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"game" | "profile" | "daily" | "minigame" | "tutorial">("game");

  useEffect(() => {
    let unsubDoc: (() => void) | undefined;
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubDoc) {
        unsubDoc();
        unsubDoc = undefined;
      }
      
      if (firebaseUser) {
        try {
          unsubDoc = onSnapshot(doc(db, "users", firebaseUser.uid), (docSnap) => {
            if (docSnap.exists()) {
              setUser(docSnap.data() as UserProfile);
            } else {
              setUser(null);
            }
            setLoading(false);
          }, (error) => {
            console.error("Error fetching user", error);
            setLoading(false);
          });
        } catch (error) {
          console.error("Error setting up snapshot", error);
          setLoading(false);
        }
      } else {
        setUser(null);
        setLoading(false);
      }
    });
    return () => {
      unsubscribe();
      if (unsubDoc) unsubDoc();
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-indigo-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-indigo-50 font-sans">
      <header className="bg-indigo-900 text-white p-4 flex justify-between items-center shadow-lg">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-400 p-2 rounded-lg shadow-inner">
              <svg className="h-6 w-6 text-indigo-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.040L3 14.535a11.996 11.996 0 0021.231 0l-1.382-8.611z"></path></svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight uppercase">Teka-Teki Sejarah</h1>
              <p className="text-xs text-indigo-100 font-medium">Materi Kelas 11 SMA</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setView(view === "minigame" ? "game" : "minigame")}
              className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full font-black text-sm border-2 transition-colors ${
                view === "minigame" 
                  ? "bg-indigo-300 text-indigo-900 border-indigo-300" 
                  : "bg-indigo-800/40 text-indigo-100 border-indigo-400/30 hover:bg-indigo-700/50 hover:text-white"
              }`}
            >
              <Gamepad2 size={18} />
              MINI GAME
            </button>
            <button
              onClick={() => setView(view === "tutorial" ? "game" : "tutorial")}
              className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full font-black text-sm border-2 transition-colors ${
                view === "tutorial" 
                  ? "bg-indigo-300 text-indigo-900 border-indigo-300" 
                  : "bg-indigo-800/40 text-indigo-100 border-indigo-400/30 hover:bg-indigo-700/50 hover:text-white"
              }`}
            >
              <HelpCircle size={18} />
              TUTORIAL
            </button>
            <button
              onClick={() => setView(view === "daily" ? "game" : "daily")}
              className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full font-black text-sm border-2 transition-colors ${
                view === "daily" 
                  ? "bg-yellow-400 text-indigo-900 border-yellow-400" 
                  : "bg-indigo-800/40 text-indigo-100 border-indigo-400/30 hover:bg-indigo-700/50 hover:text-white"
              }`}
            >
              <Calendar size={18} />
              TANTANGAN HARIAN
            </button>

            {(user.dailyStreak ?? 0) > 0 && (
              <div className="bg-orange-500/20 border border-orange-400/30 text-orange-200 px-3 py-1.5 rounded-full font-black hidden md:flex items-center gap-1.5 shadow-inner">
                <Flame size={16} className="text-orange-400" />
                <span className="text-sm">{user.dailyStreak} Hari</span>
              </div>
            )}

            <div className="bg-white text-indigo-900 px-4 py-2 rounded-full font-black hidden md:flex items-center gap-2">
              <span className="text-xs uppercase opacity-60">Skor</span>
              <span className="text-xl">{user.score || 0}</span>
            </div>
            
            {getEarnedBadges(user).length > 0 && (
              <div className="hidden lg:flex items-center gap-1 bg-indigo-800/40 rounded-full px-3 py-1.5 border border-indigo-400/20">
                {getEarnedBadges(user).map(b => (
                  <span key={b.id} title={`${b.name}: ${b.description}`} className="text-lg cursor-help">
                    {b.icon}
                  </span>
                ))}
              </div>
            )}

            <button onClick={() => setView("profile")} className="flex items-center gap-2 hover:bg-indigo-700/50 p-1.5 pr-3 rounded-full transition border border-transparent hover:border-indigo-400/30 text-left">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="h-10 w-10 rounded-full border-2 border-white object-cover shadow-md" />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-pink-500 font-bold text-white shadow-md">
                  {user.displayName.substring(0, 2).toUpperCase()}
                </div>
              )}
              <div className="hidden md:block leading-none text-left">
                <p className="text-sm font-bold text-white">{user.displayName}</p>
                <p className="text-[10px] text-indigo-200">{user.className}</p>
              </div>
            </button>
            <button
              onClick={handleLogout}
              className="rounded-full bg-indigo-700/50 p-2 text-indigo-100 transition hover:bg-indigo-600 hover:text-white ml-2 border border-indigo-400/30"
              title="Keluar"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full px-4 py-6 md:py-8">
        {view === "profile" ? (
          <Profile user={user} onBack={() => setView("game")} />
        ) : view === "minigame" ? (
          <MiniGame user={user} onBack={() => setView("game")} />
        ) : view === "tutorial" ? (
          <Tutorial onBack={() => setView("game")} />
        ) : (
          <div className="flex flex-col gap-6">
            <div className="w-full">
              <Crossword user={user} isDailyChallenge={view === "daily"} />
            </div>
            <div className="w-full xl:w-1/2 mx-auto">
              <Leaderboard />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
