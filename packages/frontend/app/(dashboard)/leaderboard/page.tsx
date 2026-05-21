"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { endpoints } from "@/lib/api";
import { formatCurrency, getRankColor } from "@/lib/utils";
import { Trophy, Users } from "lucide-react";

export default function LeaderboardPage() {
  const [topEarners, setTopEarners] = useState<any[]>([]);
  const [topReferrers, setTopReferrers] = useState<any[]>([]);

  useEffect(() => {
    endpoints.users.leaderboard().then(r => {
      setTopEarners(r.data.data?.topEarners || []);
      setTopReferrers(r.data.data?.topReferrers || []);
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Leaderboard</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <div className="flex items-center gap-2 mb-4"><Trophy className="w-5 h-5 text-gold-400" /><h3 className="font-semibold text-white">Top Earners</h3></div>
          <div className="space-y-3">
            {topEarners.map((u, i) => (
              <div key={u.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                <span className="w-6 text-center text-sm font-bold text-gold-400">{i + 1}</span>
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-xs font-bold text-purple-400">{u.fullName?.[0]?.toUpperCase() || "?"}</div>
                <div className="flex-1"><p className="text-sm text-white">{u.fullName}</p><p className={`text-xs ${getRankColor(u.rank)}`}>{u.rank}</p></div>
                <p className="text-sm font-medium text-gold-400">{formatCurrency(Number(u.wallet?.totalEarned || 0))}</p>
              </div>
            ))}
            {topEarners.length === 0 && <p className="text-sm text-neutral-500 text-center py-4">No data yet</p>}
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <div className="flex items-center gap-2 mb-4"><Users className="w-5 h-5 text-purple-400" /><h3 className="font-semibold text-white">Top Referrers</h3></div>
          <div className="space-y-3">
            {topReferrers.map((u, i) => (
              <div key={u.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                <span className="w-6 text-center text-sm font-bold text-gold-400">{i + 1}</span>
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-xs font-bold text-purple-400">{u.fullName?.[0]?.toUpperCase() || "?"}</div>
                <div className="flex-1"><p className="text-sm text-white">{u.fullName}</p><p className={`text-xs ${getRankColor(u.rank)}`}>{u.rank}</p></div>
                <p className="text-sm font-medium text-purple-400">{u._count?.sponsored || 0} refs</p>
              </div>
            ))}
            {topReferrers.length === 0 && <p className="text-sm text-neutral-500 text-center py-4">No data yet</p>}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
