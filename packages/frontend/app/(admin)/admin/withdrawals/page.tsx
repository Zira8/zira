"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { endpoints } from "@/lib/api";
import { formatDate, getStatusColor, formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("PENDING");

  useEffect(() => {
    const params: any = { page, limit: 20, status: statusFilter || undefined };
    endpoints.withdrawals.all(params).then(r => {
      setWithdrawals(r.data.data?.withdrawals || []);
      setTotalPages(r.data.pagination?.totalPages || 1);
    }).catch(() => {});
  }, [page, statusFilter]);

  async function action(id: string, type: string) {
    try {
      let res;
      if (type === "approve") res = await endpoints.withdrawals.approve(id);
      else if (type === "pay") res = await endpoints.withdrawals.pay(id);
      else { const reason = prompt("Enter rejection reason:"); if (!reason) return; res = await endpoints.withdrawals.reject(id, reason); }
      if (res?.data?.success) { toast.success(type === "reject" ? "Withdrawal rejected" : "Withdrawal updated"); setWithdrawals(p => p.map(w => w.id === id ? { ...w, status: type === "approve" ? "APPROVED" : type === "pay" ? "PAID" : "REJECTED" } : w)); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">Withdrawals</h1>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-gold-500/50">
          <option value="">All</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="PAID">Paid</option>
        </select>
      </div>
      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-white/10"><th className="text-left py-3 px-4 text-neutral-400">User</th><th className="text-left py-3 px-4 text-neutral-400">Amount</th><th className="text-left py-3 px-4 text-neutral-400">Bank/E-Wallet</th><th className="text-left py-3 px-4 text-neutral-400">Status</th><th className="text-left py-3 px-4 text-neutral-400">Date</th><th className="text-left py-3 px-4 text-neutral-400">Actions</th></tr></thead>
            <tbody>
              {withdrawals.map((w) => (
                <tr key={w.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="py-3 px-4"><p className="text-white">{w.user?.fullName}</p><p className="text-xs text-neutral-500">{w.user?.email}</p></td>
                  <td className="py-3 px-4 text-white font-medium">{formatCurrency(Number(w.amount))}</td>
                  <td className="py-3 px-4 text-neutral-400">{w.bankName || w.ewalletType || "-"}</td>
                  <td className="py-3 px-4"><span className={`inline-flex px-2 py-0.5 rounded text-xs border ${getStatusColor(w.status)}`}>{w.status}</span></td>
                  <td className="py-3 px-4 text-neutral-500">{formatDate(w.createdAt)}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1 flex-wrap">
                      {w.status === "PENDING" && <button onClick={() => action(w.id, "approve")} className="px-2 py-1 text-xs rounded bg-green-500/20 text-green-400 hover:bg-green-500/30">Approve</button>}
                      {w.status === "APPROVED" && <button onClick={() => action(w.id, "pay")} className="px-2 py-1 text-xs rounded bg-blue-500/20 text-blue-400 hover:bg-blue-500/30">Mark Paid</button>}
                      {(w.status === "PENDING" || w.status === "APPROVED") && <button onClick={() => action(w.id, "reject")} className="px-2 py-1 text-xs rounded bg-red-500/20 text-red-400 hover:bg-red-500/30">Reject</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {withdrawals.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-neutral-500">No withdrawals found</td></tr>}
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
