import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { staffRole } from "@/lib/auth/staffSession";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (staffRole((await headers()).get('cookie')) !== 'admin') redirect('/staff');
  return children;
}
