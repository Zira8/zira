"use client";
import { useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { toast } from "sonner";
import { ArrowUpCircle } from "lucide-react";

export default function TopupPage() {
  const [amount, setAmount] = useState("50");
  const [gateway, setGateway] = useState("MANUAL");
  const [loading, setLoading] = useState(false);

  async function submit() {
    const amt = parseFloat(amount);
    if (!amt || amt < 50) { toast.error("Minimum topup is RM50"); return; }
    setLoading(true);
    try {
      const res = await endpoints.payments.topup({ amount: amt, gateway });
      if (res.data.success) { toast.success("Topup request created. Please complete payment."); }
      else { toast.error(res.data.message || "Failed"); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-bold text-white">Top Up</h1>
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-neutral-300 mb-1.5">Amount (RM)</label>
            <input type="number" min="50" value={amount} onChange={e => setAmount(e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" />
            <p className="text-xs text-neutral-500 mt-1">Minimum RM50</p>
          </div>
          <div>
            <label className="block text-sm text-neutral-300 mb-1.5">Payment Method</label>
            <select value={gateway} onChange={e => setGateway(e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50">
              <option value="MANUAL">Manual Bank Transfer</option>
              <option value="TOYYIBPAY">ToyyibPay</option>
              <option value="BILLPLZ">Billplz</option>
              <option value="STRIPE">Stripe</option>
              <option value="FPX">FPX</option>
            </select>
          </div>
          <GradientButton onClick={submit} isLoading={loading} className="w-full">
            <ArrowUpCircle className="w-4 h-4 inline mr-2" /> Create Topup Request
          </GradientButton>
        </div>
      </GlassCard>
    </div>
  );
}
