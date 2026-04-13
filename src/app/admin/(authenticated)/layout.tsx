import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminLayoutClient from "./layout-client";

// Admin sayfaları her zaman dinamik render edilmeli (auth kontrolü)
export const dynamic = "force-dynamic";

export default async function AdminAuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch (err) {
    console.error("Admin layout error:", err);
    redirect("/admin/giris");
  }

  if (!user) {
    redirect("/admin/giris");
  }

  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
