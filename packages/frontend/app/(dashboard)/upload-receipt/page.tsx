"use client";
import { useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { toast } from "sonner";

export default function UploadReceiptPage() {
  const [topupId, setTopupId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!file || !topupId) { toast.error("Please select a file and enter topup ID"); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("receipt", file);
      formData.append("topupId", topupId);
      const res = await endpoints.payments.uploadReceipt(formData);
      if (res.data.success) { toast.success("Receipt uploaded successfully"); setFile(null); setTopupId(""); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed to upload"); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-bold text-white">Upload Receipt</h1>
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div><label className="block text-sm text-neutral-300 mb-1.5">Topup ID</label><input type="text" value={topupId} onChange={e => setTopupId(e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="Enter your topup request ID" /></div>
          <div><label className="block text-sm text-neutral-300 mb-1.5">Receipt Image</label><input type="file" accept="image/*,.pdf" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-white/10 file:text-white" /></div>
          {file && <p className="text-xs text-neutral-500">Selected: {file.name}</p>}
          <GradientButton onClick={submit} isLoading={loading} className="w-full">Upload Receipt</GradientButton>
        </div>
      </GlassCard>
    </div>
  );
}
