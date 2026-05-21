import { AdminLayout } from "@/components/layout/AdminLayout";

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
