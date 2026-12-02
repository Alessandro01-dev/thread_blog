import { getBlogPosts } from "@/lib/blogPosts";

export default async function Home() {
  const { blogPosts, totalBlogPosts } = await getBlogPosts(1, 4);

  return (
    <main>
      <p>{totalBlogPosts} articles</p>
      <ul>
        {blogPosts.map((post) => (
          <li key={post.id}>
            {post.title} — {post.author.name} {post.author.surname}
          </li>
        ))}
      </ul>
    </main>
  );
}
