import type { Metadata } from "next";
import Image from "next/image";
import { prisma } from "@/lib/db";
import { queryValue } from "@/lib/validators";
import { saveMediaAction } from "@/server/catalog-actions";
import { requirePermission } from "@/server/session";
import { Field, Flash, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Media", description: "House artwork catalog for Harbor & Rye." };

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("media.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { name: "asc" } });
  return (
    <div>
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro
        eyebrow="Site"
        title="Media"
        lede="The catalog points at SVG files already in /media. This desk does not accept uploaded binaries."
      />
      <ul className="grid gap-4 md:grid-cols-2">
        {assets.map((asset) => (
          <li key={asset.id} className={panelClass}>
            <Image src={asset.path} alt={asset.name} width={640} height={280} unoptimized className="w-full rounded-xl border border-line" />
            <h2 className="mt-3 font-display text-2xl">{asset.name}</h2>
            <p className="text-sm text-muted">{asset.path}</p>
            {asset.note ? <p className="mt-2 text-sm">{asset.note}</p> : null}
          </li>
        ))}
      </ul>
      <form action={saveMediaAction} className={`${panelClass} mt-6 grid max-w-xl gap-3`}>
        <h2 className="font-display text-2xl">Catalog a file</h2>
        <Field label="Name">
          <input className={inputClass} name="name" required minLength={2} maxLength={80} />
        </Field>
        <Field label="Path" hint="Example: /media/harbor-room.svg">
          <input className={inputClass} name="path" required pattern="\/media\/[a-z0-9-]+\.svg" />
        </Field>
        <Field label="Note">
          <input className={inputClass} name="note" maxLength={300} />
        </Field>
        <SubmitButton label="Add to catalog" pendingLabel="Saving…" />
      </form>
    </div>
  );
}
