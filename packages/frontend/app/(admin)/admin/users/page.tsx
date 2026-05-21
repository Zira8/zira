"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { formatDate, formatCurrency, getStatusColor, getRankColor } from "@/lib/utils";
import { toast } from "sonner";
import { exportToCSV } from "@/lib/utils";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    const params: any = { page, limit: 20, q: search || undefined, status: statusFilter || undefined };
    endpoints.admin.users(params).then(r => {
      setUsers(r.data.data?.users || []);
      setTotalPages(r.data.pagination?.totalPages || 1);
    }).catch(() => {});
  }, [page, search, statusFilter]);

  async function updateStatus(id: string, status: string) {
    try {
      const res = await endpoints.admin.updateStatus(id, status);
      if (res.data.success) { toast.success("Status updated"); setUsers(p => p.map(u => u.id === id ? { ...u, status } : u)); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <div className="flex gap-2">
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search..." className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-gold-500/50" />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-gold-500/50">
            <option value="">All Status</option><option value="ACTIVE">Active</option><option value="PENDING">Pending</option><option value="SUSPENDED">Suspended</option><option value="BANNED">Banned</option>
          </select>
          <GradientButton size="sm" onClick={() => exportToCSV(users, "users.csv")}>Export CSV</GradientButton>
        </div>
      </div>
      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-white/10"><th className="text-left py-3 px-4 text-neutral-400">Member</th><th className="text-left py-3 px-4 text-neutral-400">ID</th><th className="text-left py-3 px-4 text-neutral-400">Rank</th><th className="text-left py-3 px-4 text-neutral-400">Status</th><th className="text-left py-3 px-4 text-neutral-400">Balance</th><th className="text-left py-3 px-4 text-neutral-400">Joined</th><th className="text-left py-3 px-4 text-neutral-400">Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="py-3 px-4"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-xs font-bold text-purple-400">{u.fullName?.[0]?.toUpperCase() || "?"}</div><div><p className="text-white">{u.fullName}</p><p className="text-xs text-neutral-500">{u.email}</p></div></div></td>
                  <td className="py-3 px-4 text-neutral-400">{u.memberId}</td>
                  <td className="py-3 px-4"><span className={`text-xs font-medium ${getRankColor(u.rank)}`}>{u.rank}</span></td>
                  <td className="py-3 px-4"><span className={`inline-flex px-2 py-0.5 rounded text-xs border ${getStatusColor(u.status)}`}>{u.status}</span></td>
                  <td className="py-3 px-4 text-neutral-400">{formatCurrency(Number(u.wallet?.approvedBalance || 0))}</td>
                  <td className="py-3 px-4 text-neutral-500">{formatDate(u.createdAt)}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1">
                      {u.status !== "ACTIVE" && <button onClick={() => updateStatus(u.id, "ACTIVE")} className="px-2 py-1 text-xs rounded bg-green-500/20 text-green-400 hover:bg-green-500/30">Activate</button>}
                      {u.status !== "SUSPENDED" && <button onClick={() => updateStatus(u.id, "SUSPENDED")} className="px-2 py-1 text-xs rounded bg-orange-500/20 text-orange-400 hover:bg-orange-500/30">Suspend</button>}
                      {u.status !== "BANNED" && <button onClick={() => updateStatus(u.id, "BANNED")} className="px-2 py-1 text-xs rounded bg-red-500/20 text-red-400 hover:bg-red-500/30">Ban</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-neutral-500">No users found</td></tr>}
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
