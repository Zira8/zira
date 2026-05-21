"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { formatDate, formatCurrency, getStatusColor } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminCommissionsPage() {
  const [commissions, setCommissions] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editConfig, setEditConfig] = useState({ directPercent: 13, tier1Percent: 3, tier2Percent: 8, membershipPrice: 50, minWithdrawal: 50 });

  useEffect(() => {
    endpoints.admin.commissions({ page, limit: 20 }).then(r => {
      setCommissions(r.data.data?.commissions || []);
      setTotalPages(r.data.pagination?.totalPages || 1);
    }).catch(() => {});
    endpoints.admin.commissionConfig().then(r => {
      const c = r.data.data?.config;
      if (c) { setConfig(c); setEditConfig({ directPercent: Number(c.directPercent), tier1Percent: Number(c.tier1Percent), tier2Percent: Number(c.tier2Percent), membershipPrice: Number(c.membershipPrice), minWithdrawal: Number(c.minWithdrawal) }); }
    }).catch(() => {});
  }, [page]);

  async function saveConfig() {
    try {
      const res = await endpoints.admin.updateCommissionConfig(editConfig);
      if (res.data.success) { toast.success("Commission config updated"); setConfig(res.data.data?.config); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Commissions</h1>
      <GlassCard className="p-6">
        <h3 className="font-semibold text-white mb-4">Commission Configuration</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
          {["directPercent", "tier1Percent", "tier2Percent", "membershipPrice", "minWithdrawal"].map((k) => (
            <div key={k}>
              <label className="block text-xs text-neutral-400 mb-1 capitalize">{k.replace(/([A-Z])/g, " $1")}</label>
              <input type="number" value={(editConfig as any)[k]} onChange={e => setEditConfig(p => ({ ...p, [k]: parseFloat(e.target.value) }))} className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-gold-500/50" />
            </div>
          ))}
        </div>
        <GradientButton size="sm" onClick={saveConfig}>Save Config</GradientButton>
      </GlassCard>
      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-white/10"><th className="text-left py-3 px-4 text-neutral-400">User</th><th className="text-left py-3 px-4 text-neutral-400">Type</th><th className="text-left py-3 px-4 text-neutral-400">Amount</th><th className="text-left py-3 px-4 text-neutral-400">Status</th><th className="text-left py-3 px-4 text-neutral-400">Date</th></tr></thead>
            <tbody>
              {commissions.map((c) => (
                <tr key={c.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="py-3 px-4"><p className="text-white">{c.user?.fullName}</p><p className="text-xs text-neutral-500">{c.user?.email}</p></td>
                  <td className="py-3 px-4"><span className="text-sm text-purple-400">{c.type}</span></td>
                  <td className="py-3 px-4 text-white font-medium">{formatCurrency(Number(c.amount))}</td>
                  <td className="py-3 px-4"><span className={`inline-flex px-2 py-0.5 rounded text-xs border ${getStatusColor(c.status)}`}>{c.status}</span></td>
                  <td className="py-3 px-4 text-neutral-500">{formatDate(c.createdAt)}</td>
                </tr>
              ))}
              {commissions.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-neutral-500">No commissions found</td></tr>}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-white/5">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="text-sm text-neutral-400 hover:text-white disabled:opacity-30">Previous</button>
            <span className="text-sm text-neutral-400">Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="text-sm text-neutral-400 hover:text-white disabled:opacity-30">Next</button>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
