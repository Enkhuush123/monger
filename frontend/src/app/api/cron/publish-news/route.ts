import { NextResponse } from "next/server";
import { BACKEND_URL } from "@/lib/api";

export async function GET() {
  const baseUrl = BACKEND_URL.replace(/\/+$/, "").replace(/\/api\/v1$/, "");
  try {
    const res = await fetch(
      `${baseUrl}/api/v1/articles/ai-auto-publish?count_per_topic=3`,
      {
        method: "POST",
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { success: false, status: res.status },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json({
      success: true,
      cron: "3-day-ai-news",
      data,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Cron trigger failed" },
      { status: 500 }
    );
  }
}
