import { requireUser } from "@/server/session";
import { GuestFrame } from "@/components/guest-frame";

export default async function GuestLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <GuestFrame user={user}>{children}</GuestFrame>;
}
