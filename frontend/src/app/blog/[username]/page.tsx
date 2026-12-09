import UserBlogClient from "@/components/UserBlogClient";
import { getApiUrl } from "@/lib/api";
import { DEFAULT_BLOGS } from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

const CREATOR_BIOS: Record<string, string> = {
  bat_tech: "Програмчлал, стартап, технологийн ертөнцийн бодит туршлага ба тэмдэглэлүүд.",
  nomin_travel: "Монгол орноор аялах маршрут, жуулчдад хэрэгтэй зөвлөгөө ба сонин хачин.",
  temuulen_coffee: "Улаанбаатарын шилдэг кофе шоп, амтат хоол, тухтай орчны тухай бичвэрүүд.",
  saraa_startup: "Бизнесийн өсөлт, дижитал шилжилт болон бүтээгдэхүүн хөгжүүлэлтийн туршлага.",
};

export default async function UserBlog({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ post?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const username = decodeURIComponent(resolvedParams.username);
  const parsedPostId = resolvedSearch?.post ? Number(resolvedSearch.post) : NaN;
  const initialPostId = Number.isFinite(parsedPostId) ? parsedPostId : null;

  let blog = null;
  let posts: any[] = [];
  let isFallback = false;

  try {
    const blogRes = await fetch(getApiUrl(`/api/v1/blogs/${encodeURIComponent(username)}`), {
      cache: "no-store",
    });
    if (blogRes.ok) {
      blog = await blogRes.json();
    } else {
      isFallback = true;
    }
  } catch (e) {
    isFallback = true;
    console.warn("Blog fallback mode:", e);
  }

  try {
    const postsRes = await fetch(
      getApiUrl(`/api/v1/blogs/${encodeURIComponent(username)}/posts`),
      { cache: "no-store" }
    );
    if (postsRes.ok) posts = await postsRes.json();
  } catch (e) {
    console.warn("Posts fallback mode:", e);
  }

  if (!blog) {
    isFallback = true;
    const matched = DEFAULT_BLOGS.find((b) => b.blog.user.username === username);
    blog = {
      title: matched ? matched.blog.title : `${username} блог`,
      description: CREATOR_BIOS[username] || "",
      followers: 0,
      user: { username },
    };
    if (posts.length === 0) {
      posts = DEFAULT_BLOGS.filter(
        (b) => !matched || b.blog.user.username === username
      );
    }
  }

  return (
    <UserBlogClient
      username={username}
      blog={blog}
      posts={posts}
      isFallback={isFallback}
      initialPostId={initialPostId}
    />
  );
}
