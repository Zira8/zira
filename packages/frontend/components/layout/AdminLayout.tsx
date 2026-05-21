"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Crown, LayoutDashboard, Users, CreditCard, ArrowDownCircle, Network, BarChart3, Megaphone, Activity, FileBarChart, LogOut } from "lucide-react";

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/withdrawals", label: "Withdrawals", icon: ArrowDownCircle },
  { href: "/admin/matrix", label: "Matrix", icon: Network },
  { href: "/admin/commissions", label: "Commissions", icon: BarChart3 },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { href: "/admin/activity-logs", label: "Activity Logs", icon: Activity },
  { href: "/admin/reports", label: "Reports", icon: FileBarChart },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, logout } = useAuthStore();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) { router.push("/login"); return; }
    if (!isAdmin) { router.push("/dashboard"); }
  }, [isAuthenticated, isAdmin, router]);

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-zira-black text-white flex">
      <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 border-r border-white/5 bg-zira-surface/50 backdrop-blur-xl">
        <div className="p-6 flex items-center gap-2">
          <Crown className="w-5 h-5 text-gold-400" />
          <span className="text-lg font-bold gold-text">ZIRA ADMIN</span>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {adminLinks.map((l) => {
            const active = pathname === l.href;
            return (
              <Link key={l.href} href={l.href} className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                active ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : "text-neutral-400 hover:text-white hover:bg-white/5"
              )}>
                <l.icon className="w-4 h-4" />
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/5 space-y-2">
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-neutral-400 hover:text-white hover:bg-white/5">
            <LayoutDashboard className="w-4 h-4" /> User Dashboard
          </Link>
          <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 min-h-screen pb-20 lg:pb-0">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-zira-surface/95 backdrop-blur-xl border-t border-white/5">
        <div className="flex items-center justify-around py-2">
          <Link href="/admin/dashboard" className={cn("flex flex-col items-center gap-1 py-1 px-3", pathname === "/admin/dashboard" ? "text-purple-400" : "text-neutral-500")}>
            <LayoutDashboard className="w-5 h-5" /><span className="text-[10px]">Dash</span>
          </Link>
          <Link href="/admin/users" className={cn("flex flex-col items-center gap-1 py-1 px-3", pathname === "/admin/users" ? "text-purple-400" : "text-neutral-500")}>
            <Users className="w-5 h-5" /><span className="text-[10px]">Users</span>
          </Link>
          <Link href="/admin/payments" className={cn("flex flex-col items-center gap-1 py-1 px-3", pathname === "/admin/payments" ? "text-purple-400" : "text-neutral-500")}>
            <CreditCard className="w-5 h-5" /><span className="text-[10px]">Pay</span>
          </Link>
          <Link href="/dashboard" className="flex flex-col items-center gap-1 py-1 px-3 text-neutral-500">
            <LayoutDashboard className="w-5 h-5" /><span className="text-[10px]">Back</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
