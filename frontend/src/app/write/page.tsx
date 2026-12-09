"use client";

import { getApiUrl } from "@/lib/api";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { ShieldAlert, BookOpen, Newspaper } from "lucide-react";

export default function WriteArticle() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setAuthChecked(true);
      setIsAdmin(false);
      return;
    }

    fetch(getApiUrl("/api/v1/users/me"), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((userData) => {
        if (userData && userData.role === "admin") {
          setIsAdmin(true);
          return fetch(getApiUrl("/api/v1/categories"))
            .then((r) => (r.ok ? r.json() : []))
            .then((data) => {
              if (Array.isArray(data)) {
                setCategories(data);
                if (data.length > 0) setCategoryId(data[0].id.toString());
              }
            });
        }
        setIsAdmin(false);
      })
      .catch(() => setIsAdmin(false))
      .finally(() => setAuthChecked(true));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const token = localStorage.getItem("token");
    setSubmitting(true);

    try {
      const res = await fetch(getApiUrl("/api/v1/articles"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          content,
          category_id: parseInt(categoryId, 10),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.detail || "Зөвхөн админ мэдээ нийтлэх боломжтой.");
      }

      router.push("/news");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#070b09] text-zinc-400">
        <Header />
        <div className="pt-36 text-center text-sm">Шалгаж байна...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans">
        <Header />
        <main className="max-w-xl mx-auto pt-32 pb-20 px-4">
          <div className="bg-zinc-900/75 backdrop-blur-2xl border border-zinc-800 rounded-3xl p-8 text-center shadow-2xl">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center">
              <ShieldAlert size={28} />
            </div>
            <h1 className="text-2xl font-black text-white mb-2">Админ эрх шаардлагатай</h1>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Зөвхөн редакцын админ мэдээ нийтлэх боломжтой. Та өөрийн блогоо нээж нийтлэл бичээрэй.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/write/blog"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-xl transition"
              >
                <BookOpen size={15} /> Миний Блог руу орох
              </Link>
              <Link
                href="/news"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold text-xs rounded-xl border border-zinc-700 transition"
              >
                <Newspaper size={15} /> Мэдээ унших
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b09] text-zinc-100 font-sans">
      <Header />

      <main className="max-w-3xl mx-auto pt-28 pb-20 px-4">
        <form onSubmit={handleSubmit} className="bg-zinc-900/75 backdrop-blur-2xl p-8 rounded-3xl border border-zinc-800 space-y-6 shadow-2xl">
          <h1 className="text-2xl font-black text-white">Шинэ мэдээ оруулах</h1>

          <div>
            <label className="block text-xs font-bold text-zinc-400 mb-2">Гарчиг</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Мэдээний гарчиг..."
              className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 mb-2">Ангилал</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A]"
            >
              {categories.map((cat: any) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 mb-2">Агуулга</label>
            <textarea
              required
              rows={10}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Энд мэдээгээ бичнэ үү..."
              className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#03C75A]"
            />
          </div>

          {error && <div className="text-red-400 text-xs">{error}</div>}

          <div className="flex justify-end gap-3">
            <Link href="/news" className="px-6 py-3 border border-zinc-700 rounded-xl text-xs font-bold text-zinc-300 hover:bg-zinc-800">
              Цуцлах
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#03C75A] hover:bg-[#02b350] text-black font-black text-xs rounded-xl transition disabled:opacity-60"
            >
              {submitting ? "Нийтэлж байна..." : "Нийтлэх"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
