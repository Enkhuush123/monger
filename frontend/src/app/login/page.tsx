"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getApiUrl } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { ArrowLeft, Sparkles, Lock, User } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const { t } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(getApiUrl("/api/v1/auth/login/access-token"), {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          username: username,
          password: password,
        }),
      });

      if (!res.ok) {
        throw new Error(t.auth.loginBtn);
      }

      const data = await res.json();
      localStorage.setItem("token", data.access_token);
      const params = new URLSearchParams(window.location.search);
      const nextRaw = params.get("next") || "/";
      const safeNext = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/";
      window.location.href = safeNext;
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b09] flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-zinc-100 relative overflow-hidden selection:bg-[#03C75A] selection:text-black">
      
      {/* Decorative ambient glow orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#03c75a]/15 blur-[130px] rounded-full pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10 px-4">
        <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#03c75a] to-emerald-400 flex items-center justify-center text-black font-black text-xl shadow-lg shadow-[#03c75a]/30 group-hover:scale-105 transition">
            M
          </span>
          <span className="text-3xl font-black text-white tracking-tighter">Monger</span>
        </Link>
        <h2 className="text-2xl font-black tracking-tight text-white">{t.auth.welcome}</h2>
        <p className="mt-2 text-xs text-zinc-400">
          {t.auth.orText}{" "}
          <Link href="/register" className="font-bold text-[#03C75A] hover:underline">
            {t.auth.orRegister}
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-zinc-900/70 backdrop-blur-2xl py-8 px-6 shadow-2xl rounded-3xl border border-zinc-800/80 sm:px-10">
          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1.5">
                {t.auth.username}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#03C75A] transition"
                  placeholder="admin, bat_tech..."
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 mb-1.5">
                {t.auth.password}
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#03C75A] transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error && (
              <div className="text-xs text-red-400 bg-red-500/10 p-3 rounded-xl border border-red-500/20 font-medium">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-sm rounded-xl transition shadow-lg shadow-[#03C75A]/25"
              >
                {loading ? t.auth.loggingIn : t.auth.loginBtn}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-800 text-center">
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white transition">
              <ArrowLeft size={14} /> {t.auth.backHome}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
