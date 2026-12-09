import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const targetLang = body?.targetLang;

    if (!text || !["mn", "ko", "en", "ja"].includes(targetLang)) {
      return NextResponse.json({ translated: text }, { status: 200 });
    }

    // Split text safely into <= 1100-char chunks so Google gtx handles full articles cleanly
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += 1100) {
      chunks.push(text.slice(i, i + 1100));
    }

    const results = await Promise.all(
      chunks.map(async (chunk) => {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(
          chunk
        )}`;
        const res = await fetch(url, { next: { revalidate: 3600 } });
        if (!res.ok) return chunk;
        const data = await res.json();
        return (data?.[0] || []).map((seg: any) => seg?.[0] || "").join("") || chunk;
      })
    );

    return NextResponse.json({ translated: results.join("") }, { status: 200 });
  } catch {
    return NextResponse.json({ translated: "" }, { status: 200 });
  }
}
