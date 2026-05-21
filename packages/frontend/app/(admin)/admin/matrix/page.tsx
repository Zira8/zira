"use client";
import { useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { toast } from "sonner";

export default function AdminMatrixPage() {
  const [userId, setUserId] = useState("");
  const [tree, setTree] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function search() {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await endpoints.admin.matrix(userId);
      if (res.data.success) setTree(res.data.data?.tree);
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Matrix Management</h1>
      <GlassCard className="p-6">
        <div className="flex gap-2">
          <input type="text" value={userId} onChange={e => setUserId(e.target.value)} placeholder="Enter User ID" className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" />
          <GradientButton onClick={search} isLoading={loading}>Search</GradientButton>
        </div>
      </GlassCard>
      {tree && (
        <GlassCard className="p-6">
          <div className="space-y-4">
            <h3 className="font-semibold text-white">Matrix Tree</h3>
            <div className="bg-white/5 rounded-lg p-4">
              <pre className="text-xs text-neutral-400 overflow-auto">{JSON.stringify(tree, null, 2)}</pre>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
