"use client";
import { useState, useEffect } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { ArrowDownCircle } from "lucide-react";

export default function WithdrawPage() {
  const [amount, setAmount] = useState("");
  const [wallet, setWallet] = useState<any>(null);
  const [bank, setBank] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    endpoints.wallet.get().then(r => setWallet(r.data.data?.wallet)).catch(() => {});
    endpoints.users.me().then(r => setBank(r.data.data?.user?.bankDetails)).catch(() => {});
  }, []);

  async function submit() {
    const amt = parseFloat(amount);
    if (!amt || amt < 50) { toast.error("Minimum withdrawal is RM50"); return; }
    if (!wallet || wallet.approvedBalance < amt) { toast.error("Insufficient approved balance"); return; }
    setLoading(true);
    try {
      const res = await endpoints.withdrawals.create({
        amount: amt,
        bankName: bank?.bankName,
        accountNumber: bank?.accountNumber,
        accountHolder: bank?.accountHolder,
      });
      if (res.data.success) { toast.success("Withdrawal request submitted"); setAmount(""); }
      else { toast.error(res.data.message || "Failed"); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setLoading(false); }
  }

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-bold text-white">Withdraw</h1>
      <GlassCard className="p-5">
        <p className="text-sm text-neutral-400">Available Balance</p>
        <p className="text-2xl font-bold text-gold-400">{formatCurrency(wallet?.approvedBalance || 0)}</p>
      </GlassCard>
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-neutral-300 mb-1.5">Amount (RM)</label>
            <input type="number" min="50" value={amount} onChange={e => setAmount(e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="Min RM50" />
          </div>
          {bank && (
            <div className="bg-white/5 rounded-lg p-4">
              <p className="text-sm text-neutral-400">Bank: <span className="text-white">{bank.bankName}</span></p>
              <p className="text-sm text-neutral-400">Account: <span className="text-white">{bank.accountNumber}</span></p>
              <p className="text-sm text-neutral-400">Holder: <span className="text-white">{bank.accountHolder}</span></p>
            </div>
          )}
          <GradientButton onClick={submit} isLoading={loading} className="w-full">
            <ArrowDownCircle className="w-4 h-4 inline mr-2" /> Request Withdrawal
          </GradientButton>
        </div>
      </GlassCard>
    </div>
  );
}
