"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { formatDate, getStatusColor, formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("PENDING");

  useEffect(() => {
    const params: any = { page, limit: 20, status: statusFilter || undefined };
    endpoints.payments.all(params).then(r => {
      setPayments(r.data.data?.topups || []);
      setTotalPages(r.data.pagination?.totalPages || 1);
    }).catch(() => {});
  }, [page, statusFilter]);

  async function approve(id: string) {
    try {
      const res = await endpoints.payments.approve(id);
      if (res.data.success) { toast.success("Payment approved"); setPayments(p => p.map(x => x.id === id ? { ...x, status: "APPROVED" } : x)); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  async function reject(id: string) {
    const reason = prompt("Enter rejection reason:");
    if (!reason) return;
    try {
      const res = await endpoints.payments.reject(id, reason);
      if (res.data.success) { toast.success("Payment rejected"); setPayments(p => p.map(x => x.id === id ? { ...x, status: "REJECTED" } : x)); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">Payments</h1>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-gold-500/50">
          <option value="">All</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option>
        </select>
      </div>
      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-white/10"><th className="text-left py-3 px-4 text-neutral-400">User</th><th className="text-left py-3 px-4 text-neutral-400">Amount</th><th className="text-left py-3 px-4 text-neutral-400">Gateway</th><th className="text-left py-3 px-4 text-neutral-400">Status</th><th className="text-left py-3 px-4 text-neutral-400">Date</th><th className="text-left py-3 px-4 text-neutral-400">Actions</th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="py-3 px-4"><p className="text-white">{p.user?.fullName}</p><p className="text-xs text-neutral-500">{p.user?.email}</p></td>
                  <td className="py-3 px-4 text-white font-medium">{formatCurrency(Number(p.amount))}</td>
                  <td className="py-3 px-4 text-neutral-400">{p.gateway}</td>
                  <td className="py-3 px-4"><span className={`inline-flex px-2 py-0.5 rounded text-xs border ${getStatusColor(p.status)}`}>{p.status}</span></td>
                  <td className="py-3 px-4 text-neutral-500">{formatDate(p.createdAt)}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      {p.status === "PENDING" && <><button onClick={() => approve(p.id)} className="px-2 py-1 text-xs rounded bg-green-500/20 text-green-400 hover:bg-green-500/30">Approve</button><button onClick={() => reject(p.id)} className="px-2 py-1 text-xs rounded bg-red-500/20 text-red-400 hover:bg-red-500/30">Reject</button></>}
                    </div>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-neutral-500">No payments found</td></tr>}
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
