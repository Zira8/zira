"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { endpoints } from "@/lib/api";
import { formatDate } from "@/lib/utils";

export default function AdminActivityLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    endpoints.admin.activityLogs({ page, limit: 50 }).then(r => {
      setLogs(r.data.data?.logs || []);
      setTotalPages(r.data.pagination?.totalPages || 1);
    }).catch(() => {});
  }, [page]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Activity Logs</h1>
      <GlassCard>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-white/10"><th className="text-left py-3 px-4 text-neutral-400">Action</th><th className="text-left py-3 px-4 text-neutral-400">User</th><th className="text-left py-3 px-4 text-neutral-400">Entity</th><th className="text-left py-3 px-4 text-neutral-400">IP</th><th className="text-left py-3 px-4 text-neutral-400">Date</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="py-3 px-4 text-white font-medium">{l.action}</td>
                  <td className="py-3 px-4 text-neutral-400">{l.user?.fullName || "System"}</td>
                  <td className="py-3 px-4 text-neutral-500">{l.entityType} {l.entityId ? `(${l.entityId.slice(0, 8)}...)` : ""}</td>
                  <td className="py-3 px-4 text-neutral-500">{l.ipAddress || "-"}</td>
                  <td className="py-3 px-4 text-neutral-500">{formatDate(l.createdAt)}</td>
                </tr>
              ))}
              {logs.length === 0 && <tr><td colSpan={5} className="py-8 text-center text-neutral-500">No logs found</td></tr>}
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
