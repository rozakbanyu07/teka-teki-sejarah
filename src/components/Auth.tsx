import { useState, type FormEvent } from "react";
import { auth, db } from "../firebase";
import { signInAnonymously, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { UserProfile } from "../types";

interface AuthProps {
  onLogin: (profile: UserProfile) => void;
}

const CLASSES = ["XI-1", "XI-2", "XI-3"];

export default function Auth({ onLogin }: AuthProps) {
  const [className, setClassName] = useState(CLASSES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError("");

    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const uid = userCredential.user.uid;
      
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      
      let profile: UserProfile;
      if (docSnap.exists()) {
        profile = docSnap.data() as UserProfile;
      } else {
        profile = {
          uid,
          displayName: userCredential.user.displayName || "Google User",
          className,
          score: 0,
          completedWords: [],
          updatedAt: Date.now(),
          currentLevel: 1,
        };
        await setDoc(docRef, profile);
      }

      onLogin(profile);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        setError("Login dibatalkan.");
      } else {
        setError(err.message || "Gagal masuk dengan Google.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async (e: FormEvent) => {
    e.preventDefault();
    // For fallback if needed, but we can just use Google SignIn directly in the button
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-indigo-50 p-4 font-sans">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl border-8 border-indigo-100">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="bg-yellow-400 p-3 rounded-xl shadow-inner inline-block">
            <svg className="h-8 w-8 text-indigo-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.040L3 14.535a11.996 11.996 0 0021.231 0l-1.382-8.611z"></path></svg>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-black tracking-tight uppercase text-indigo-900">Teka-Teki Sejarah</h1>
            <p className="text-sm text-indigo-400 font-medium mt-1">Materi Kelas 11 SMA</p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="class" className="mb-2 block text-sm font-bold text-indigo-900">
              Pilih Kelas Anda (Jika baru pertama kali)
            </label>
            <select
              id="class"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="w-full rounded-xl border-2 border-indigo-100 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-0 text-indigo-900 font-medium"
            >
              {CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm font-bold text-red-500">{error}</p>}

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full rounded-full bg-white border-2 border-stone-200 py-3 font-black tracking-wider text-stone-700 shadow-md transition-colors hover:bg-stone-50 hover:border-stone-300 disabled:opacity-50 flex items-center justify-center gap-3 mt-4"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-1 7.28-2.69l-3.57-2.77c-.99.69-2.26 1.1-3.71 1.1-2.87 0-5.3-1.94-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.11c-.22-.69-.35-1.43-.35-2.11s.13-1.42.35-2.11V7.05H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.95l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.51 6.16-4.51z" fill="#EA4335"/>
            </svg>
            {loading ? "MEMUAT..." : "MASUK DENGAN GOOGLE"}
          </button>
        </div>
      </div>
    </div>
  );
}
