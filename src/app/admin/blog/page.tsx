import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { Flash, PageIntro, btnPrimary } from "@/components/ui";

export const metadata: Metadata = { title: "Blog", description: "Harbor & Rye journal posts." };

export default async function BlogAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Site" title="Blog" lede="Published posts appear on the public journal. Drafts stay on the desk." />
      <Link className={`${btnPrimary} mb-4`} href="/admin/blog/new">
        New post
      </Link>
      <ul className="grid gap-3">
        {posts.map((post) => (
          <li key={post.id}>
            <Link className="block rounded-2xl border border-line bg-elev p-4" href={`/admin/blog/${post.id}`}>
              <span className="font-display text-2xl">{post.title}</span>
              <span className="mt-1 block text-sm text-muted">
                {post.published ? "Published" : "Draft"} · {formatDay(post.publishedAt)} · /blog/{post.slug}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
