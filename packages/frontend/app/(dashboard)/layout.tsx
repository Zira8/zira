import { DashboardLayout } from "@/components/layout/DashboardLayout";

export default function DashboardRoot({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
