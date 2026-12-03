import { headers } from "next/headers";
import { notFound } from "next/navigation";
import AdminDashboard from "@/components/pages/admin/AdminDashboard";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await requireAdmin(await headers());
  if (!admin) notFound();

  return <AdminDashboard adminEmail={admin.user.email} />;
}
