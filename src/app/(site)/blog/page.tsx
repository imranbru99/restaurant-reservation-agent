import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes from Harbor & Rye on setting the room and cooking the winter cod.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <article className="grid gap-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Journal</p>
        <h1 className="mt-2 font-display text-5xl">From the pass</h1>
        <p className="mt-3 max-w-2xl text-muted">Two notes from the floor and the hearth. No filler, no house copy written for a template.</p>
      </header>
      <div className="grid gap-4">
        {posts.map((post) => (
          <article key={post.id} className={panelClass}>
            <p className="text-sm text-muted">
              {formatDay(post.publishedAt)} · {post.authorName}
            </p>
            <h2 className="mt-2 font-display text-3xl">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-2 text-muted">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </article>
  );
}
