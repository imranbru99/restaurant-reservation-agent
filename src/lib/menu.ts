import { SECTION_ORDER } from "@/lib/constants";

export function groupMenu<T extends { section: string; name: string }>(items: T[]) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const list = groups.get(item.section) ?? [];
    list.push(item);
    groups.set(item.section, list);
  }
  const keys = [...groups.keys()].sort((a, b) => {
    const ai = SECTION_ORDER.indexOf(a as (typeof SECTION_ORDER)[number]);
    const bi = SECTION_ORDER.indexOf(b as (typeof SECTION_ORDER)[number]);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  return keys.map((section) => ({
    section,
    items: (groups.get(section) ?? []).slice().sort((a, b) => a.name.localeCompare(b.name)),
  }));
}
