import type { Metadata } from "next";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { BlogForm } from "@/components/forms";
import { Flash, PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "New post", description: "Write a Harbor & Rye journal post." };

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const query = await searchParams;
  return (
    <div className="max-w-3xl">
      <Flash error={queryValue(query.error)} />
      <PageIntro eyebrow="Site" title="New post" lede="Separate paragraphs with a blank line. The public page prints them as text." />
      <div className={panelClass}>
        <BlogForm />
      </div>
    </div>
  );
}
