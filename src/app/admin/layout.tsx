import { requireDesk } from "@/server/session";
import { AdminFrame } from "@/components/admin-frame";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  return <AdminFrame user={user}>{children}</AdminFrame>;
}
