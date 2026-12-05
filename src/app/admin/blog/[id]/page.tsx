import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { queryValue } from "@/lib/validators";
import { deletePostAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { BlogForm } from "@/components/forms";
import { ConfirmDelete, Flash, PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "Edit post", description: "Edit a Harbor & Rye journal post." };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="grid max-w-3xl gap-4">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Site" title={post.title} lede={`Slug /blog/${post.slug}`} />
      <div className={panelClass}>
        <BlogForm post={post} />
      </div>
      <div className={panelClass}>
        <ConfirmDelete action={deletePostAction} id={post.id} label="Delete post" hint="This removes the post from the journal." />
      </div>
    </div>
  );
}
