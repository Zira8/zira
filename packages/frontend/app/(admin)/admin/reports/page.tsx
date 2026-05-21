"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { exportToCSV, formatCurrency } from "@/lib/utils";

export default function AdminReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [revenue, setRevenue] = useState<any[]>([]);
  const [growth, setGrowth] = useState<any[]>([]);

  async function loadReports() {
    const params = { from: from || undefined, to: to || undefined };
    try {
      const [rev, grow] = await Promise.all([endpoints.admin.revenueReport(params), endpoints.admin.userGrowthReport(params)]);
      setRevenue(rev.data.data?.revenue || []);
      setGrowth(grow.data.data?.growth || []);
    } catch { /* ignore */ }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Reports</h1>
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" />
          <input type="date" value={to} onChange={e => setTo(e.target.value)} className="px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" />
          <GradientButton size="sm" onClick={loadReports}>Load Reports</GradientButton>
        </div>
      </GlassCard>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Revenue</h3>
            <GradientButton variant="outline" size="sm" onClick={() => exportToCSV(revenue, "revenue.csv")}>Export CSV</GradientButton>
          </div>
          <div className="space-y-2 max-h-96 overflow-auto">
            {revenue.map((r, i) => (
              <div key={i} className="flex justify-between py-2 border-b border-white/5"><span className="text-sm text-neutral-400">{r.date}</span><span className="text-sm text-gold-400 font-medium">{formatCurrency(r.amount)}</span></div>
            ))}
            {revenue.length === 0 && <p className="text-sm text-neutral-500 text-center py-4">No data</p>}
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">User Growth</h3>
            <GradientButton variant="outline" size="sm" onClick={() => exportToCSV(growth, "growth.csv")}>Export CSV</GradientButton>
          </div>
          <div className="space-y-2 max-h-96 overflow-auto">
            {growth.map((g, i) => (
              <div key={i} className="flex justify-between py-2 border-b border-white/5"><span className="text-sm text-neutral-400">{g.date}</span><span className="text-sm text-purple-400 font-medium">+{g.count}</span></div>
            ))}
            {growth.length === 0 && <p className="text-sm text-neutral-500 text-center py-4">No data</p>}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
