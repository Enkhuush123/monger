import UserBlogClient from "@/components/UserBlogClient";
import { getApiUrl } from "@/lib/api";
import { DEFAULT_BLOGS } from "@/lib/fallbackData";

export const dynamic = "force-dynamic";

export default async function UserBlog({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const resolvedParams = await params;
  const username = resolvedParams.username;

  let blog = null;
  let posts: any[] = [];

  try {
    const blogRes = await fetch(getApiUrl(`/api/v1/blogs/${username}`), {
      cache: "no-store",
    });
    if (blogRes.ok) blog = await blogRes.json();
  } catch (e) {
    console.warn("Blog fallback mode:", e);
  }

  try {
    const postsRes = await fetch(
      getApiUrl(`/api/v1/blogs/${username}/posts`),
      { cache: "no-store" }
    );
    if (postsRes.ok) posts = await postsRes.json();
  } catch (e) {
    console.warn("Posts fallback mode:", e);
  }

  if (!blog) {
    const matched = DEFAULT_BLOGS.find((b) => b.blog.user.username === username);
    blog = {
      title: matched ? matched.blog.title : `${username} блог`,
      description: "Monger Creator Studio",
      user: { username },
    };
    if (posts.length === 0) {
      posts = DEFAULT_BLOGS.filter(
        (b) => !matched || b.blog.user.username === username
      );
    }
  }

  return <UserBlogClient username={username} blog={blog} posts={posts} />;
}
