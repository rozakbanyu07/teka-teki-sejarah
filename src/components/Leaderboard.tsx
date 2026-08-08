import { useState, useEffect } from "react";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { UserProfile } from "../types";
import { cn, getEarnedBadges } from "../utils";

export default function Leaderboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [activeTab, setActiveTab] = useState<"individual" | "class">("individual");

  useEffect(() => {
    const q = query(collection(db, "users"), orderBy("score", "desc"), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: UserProfile[] = [];
      snapshot.forEach((doc) => {
        data.push(doc.data() as UserProfile);
      });
      setUsers(data);
    });
    return () => unsubscribe();
  }, []);

  const classScores = users.reduce((acc, user) => {
    if (!acc[user.className]) acc[user.className] = 0;
    acc[user.className] += (user.score || 0);
    return acc;
  }, {} as Record<string, number>);

  const sortedClasses = Object.entries(classScores)
    .map(([name, score]) => ({ name, score: score as number }))
    .sort((a, b) => b.score - a.score);

  return (
    <div className="w-full rounded-3xl bg-[#1E293B] p-5 text-white shadow-xl flex flex-col min-h-[400px]">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-white">
          <span className="h-2 w-2 animate-pulse rounded-full bg-red-500"></span>
          LIVE LEADERBOARD
        </h3>
        <span className="rounded bg-white/10 px-2 py-1 text-[10px] text-indigo-300 font-bold tracking-wider">REAL-TIME</span>
      </div>

      <div className="mb-6 flex rounded-lg bg-slate-800 p-1">
        <button
          onClick={() => setActiveTab("individual")}
          className={cn(
            "flex-1 rounded-md py-1.5 text-xs font-bold transition",
            activeTab === "individual" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          )}
        >
          SISWA
        </button>
        <button
          onClick={() => setActiveTab("class")}
          className={cn(
            "flex-1 rounded-md py-1.5 text-xs font-bold transition",
            activeTab === "class" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-white"
          )}
        >
          KELAS
        </button>
      </div>

      <div className="flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar flex-1">
        {activeTab === "individual" ? (
          users.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500 font-bold uppercase tracking-wider">Belum ada data</div>
          ) : (
            users.slice(0, 10).map((user, i) => {
              const badges = getEarnedBadges(user);
              return (
                <div key={user.uid} className="flex items-center justify-between rounded-xl bg-slate-800 p-3 shadow-sm hover:bg-slate-700 transition">
                  <div className="flex items-center gap-3">
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-full font-bold", i === 0 ? "bg-yellow-400 text-yellow-900 shadow-[0_0_10px_rgba(250,204,21,0.4)]" : i === 1 ? "bg-slate-300 text-slate-700" : i === 2 ? "bg-amber-600 text-amber-100" : "bg-slate-700 text-slate-400")}>
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white flex items-center gap-1">
                        {user.displayName}
                        {badges.length > 0 && (
                          <span className="text-[10px] bg-slate-700 px-1.5 py-0.5 rounded text-indigo-200" title={badges[badges.length - 1].name}>
                            {badges[badges.length - 1].icon}
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{user.className}</p>
                    </div>
                  </div>
                  <div className="text-sm font-black text-yellow-400">{user.score} pt</div>
                </div>
              );
            })
          )
        ) : (
          sortedClasses.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500 font-bold uppercase tracking-wider">Belum ada data</div>
          ) : (
            sortedClasses.map((cls, i) => (
              <div key={cls.name} className="flex items-center justify-between rounded-xl bg-slate-800 p-3 shadow-sm hover:bg-slate-700 transition">
                <div className="flex items-center gap-3">
                  <div className={cn("flex h-8 w-8 items-center justify-center rounded-full font-bold", i === 0 ? "bg-yellow-400 text-yellow-900 shadow-[0_0_10px_rgba(250,204,21,0.4)]" : i === 1 ? "bg-slate-300 text-slate-700" : i === 2 ? "bg-amber-600 text-amber-100" : "bg-slate-700 text-slate-400")}>
                    {i + 1}
                  </div>
                  <p className="text-sm font-bold text-white uppercase tracking-wider">{cls.name}</p>
                </div>
                <div className="text-sm font-black text-yellow-400">{cls.score} pt</div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}
