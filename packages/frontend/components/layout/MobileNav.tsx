"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Wallet, Network, Users, UserCircle } from "lucide-react";

const mobileLinks = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Home" },
  { href: "/wallet", icon: Wallet, label: "Wallet" },
  { href: "/matrix", icon: Network, label: "Matrix" },
  { href: "/downline", icon: Users, label: "Team" },
  { href: "/profile", icon: UserCircle, label: "Profile" },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-zira-surface/95 backdrop-blur-xl border-t border-white/5">
      <div className="flex items-center justify-around py-2">
        {mobileLinks.map((l) => {
          const active = pathname === l.href;
          return (
            <Link key={l.href} href={l.href} className={cn("flex flex-col items-center gap-1 py-1 px-3 rounded-lg", active ? "text-gold-400" : "text-neutral-500")}>
              <l.icon className="w-5 h-5" />
              <span className="text-[10px]">{l.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
