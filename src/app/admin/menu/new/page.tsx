import type { Metadata } from "next";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { MenuForm } from "@/components/forms";
import { Flash, PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "New dish", description: "Add a Harbor & Rye menu item." };

export default async function NewMenuPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("menu.write");
  const query = await searchParams;
  return (
    <div className="max-w-xl">
      <Flash error={queryValue(query.error)} />
      <PageIntro eyebrow="Kitchen" title="New dish" lede="Set the price in dollars. The book stores cents." />
      <div className={panelClass}>
        <MenuForm />
      </div>
    </div>
  );
}
