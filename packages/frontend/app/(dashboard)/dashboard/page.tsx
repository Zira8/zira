"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/shared/GlassCard";
import { StatCard } from "@/components/shared/StatCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { useAuthStore } from "@/stores/authStore";
import { endpoints } from "@/lib/api";
import { formatCurrency, timeAgo } from "@/lib/utils";
import { Wallet, Users, Network, TrendingUp, Copy, Check } from "lucide-react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      endpoints.matrix.stats().then(r => setStats(r.data.data)).catch(() => {}),
      endpoints.wallet.get().then(r => setWallet(r.data.data?.wallet)).catch(() => {}),
      endpoints.wallet.history(1, 5).then(r => setRecentActivity(r.data.data?.transactions || [])).catch(() => {}),
    ]);
  }, [user]);

  const refUrl = typeof window !== "undefined" ? `${window.location.origin}/register?ref=${user?.referralCode || ""}` : "";

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Welcome back, {user?.fullName || "Member"}</h1>
          <p className="text-neutral-400 mt-1">Member ID: <span className="text-gold-400">{user?.memberId}</span> | Rank: <span className="text-gold-400">{user?.rank}</span></p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Wallet Balance" value={wallet?.approvedBalance || 0} prefix="RM " icon={Wallet} color="text-gold-400" delay={0} />
          <StatCard title="Total Earned" value={wallet?.totalEarned || 0} prefix="RM " icon={TrendingUp} color="text-green-400" delay={0.1} />
          <StatCard title="Team Size" value={stats?.totalTeamSize || 0} suffix="" icon={Users} color="text-purple-400" delay={0.2} />
          <StatCard title="Direct Referrals" value={stats?.directReferrals || 0} suffix="" icon={Network} color="text-blue-400" delay={0.3} />
        </div>
      </motion.div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <GlassCard>
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-semibold text-white">Quick Actions</h3>
            </div>
            <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link href="/topup"><GradientButton className="w-full" size="sm">Top Up</GradientButton></Link>
              <Link href="/withdraw"><GradientButton variant="outline" className="w-full" size="sm">Withdraw</GradientButton></Link>
              <Link href="/matrix"><GradientButton variant="outline" className="w-full" size="sm">View Matrix</GradientButton></Link>
              <Link href="/qr-profile"><GradientButton variant="outline" className="w-full" size="sm">QR Profile</GradientButton></Link>
            </div>
          </GlassCard>
          <GlassCard>
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-semibold text-white">Recent Activity</h3>
              <Link href="/wallet" className="text-sm text-gold-400 hover:text-gold-300">View all</Link>
            </div>
            <div className="p-5">
              {recentActivity.length === 0 ? (
                <p className="text-sm text-neutral-500 text-center py-4">No recent activity</p>
              ) : (
                <div className="space-y-3">
                  {recentActivity.map((a, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                      <div>
                        <p className="text-sm text-white">{a.description || `${a.type} - ${a.subtype || a.status}`}</p>
                        <p className="text-xs text-neutral-500">{timeAgo(a.createdAt)}</p>
                      </div>
                      <span className={`text-sm font-medium ${a.type === "commission" ? "text-green-400" : a.type === "withdrawal" ? "text-red-400" : "text-blue-400"}`}>
                        {a.type === "withdrawal" ? "-" : "+"}{formatCurrency(a.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassCard>
        </div>
        <GlassCard gradient className="h-fit">
          <div className="p-5 border-b border-white/10">
            <h3 className="font-semibold text-white">Referral Link</h3>
          </div>
          <div className="p-5 space-y-4">
            <div className="bg-white/5 rounded-lg p-3 flex items-center gap-2">
              <span className="text-xs text-neutral-400 truncate flex-1">{refUrl}</span>
              <button onClick={() => { navigator.clipboard.writeText(refUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="text-gold-400 hover:text-gold-300">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex justify-center">
              <QRCodeSVG value={refUrl} size={160} level="H" includeMargin={false} bgColor="transparent" fgColor="#D4AF37" />
            </div>
            <div className="text-center">
              <p className="text-sm text-white font-medium">Referral Code</p>
              <p className="text-xl font-bold gold-text">{user?.referralCode}</p>
            </div>
            <div className="flex gap-2">
              <Link href="/poster" className="flex-1"><GradientButton size="sm" className="w-full">Poster</GradientButton></Link>
              <Link href="/pdf-guide" className="flex-1"><GradientButton variant="outline" size="sm" className="w-full">PDF Guide</GradientButton></Link>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
