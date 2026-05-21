"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Wallet, Network, Users, ArrowUpCircle, ArrowDownCircle,
  QrCode, Image, FileText, Trophy, Bell, UserCircle, Upload, LogOut, Crown
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/matrix", label: "Matrix", icon: Network },
  { href: "/downline", label: "Downline", icon: Users },
  { href: "/topup", label: "Topup", icon: ArrowUpCircle },
  { href: "/withdraw", label: "Withdraw", icon: ArrowDownCircle },
  { href: "/qr-profile", label: "QR Profile", icon: QrCode },
  { href: "/poster", label: "Poster", icon: Image },
  { href: "/pdf-guide", label: "PDF Guide", icon: FileText },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: UserCircle },
  { href: "/upload-receipt", label: "Upload Receipt", icon: Upload },
];

export function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuthStore();
  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 border-r border-white/5 bg-zira-surface/50 backdrop-blur-xl">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-gold-400" />
          <span className="text-lg font-bold gold-text">ZIRA</span>
        </Link>
      </div>
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {links.map((l) => {
          const active = pathname === l.href;
          return (
            <Link key={l.href} href={l.href} className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
              active ? "bg-gold-500/10 text-gold-400 border border-gold-500/20" : "text-neutral-400 hover:text-white hover:bg-white/5"
            )}>
              <l.icon className="w-4 h-4" />
              {l.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/5">
        <button onClick={logout} className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-all">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  );
}
