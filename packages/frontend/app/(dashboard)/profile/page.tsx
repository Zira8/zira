"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ fullName: "", bio: "", whatsapp: "", profilePicture: "" });
  const [bank, setBank] = useState({ bankName: "", accountNumber: "", accountHolder: "" });
  const [ewallets, setEwallets] = useState<any[]>([]);
  const [newEwallet, setNewEwallet] = useState({ walletType: "", accountNumber: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    endpoints.users.me().then(r => {
      const u = r.data.data?.user;
      if (u) {
        setForm({ fullName: u.fullName || "", bio: u.bio || "", whatsapp: u.whatsapp || "", profilePicture: u.profilePicture || "" });
        setBank(u.bankDetails || { bankName: "", accountNumber: "", accountHolder: "" });
        setEwallets(u.ewalletDetails || []);
        updateUser(u);
      }
    }).catch(() => {});
  }, []);

  async function saveProfile() {
    setLoading(true);
    try {
      const res = await endpoints.users.update(form);
      if (res.data.success) { toast.success("Profile updated"); updateUser(res.data.data?.user); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setLoading(false); }
  }

  async function saveBank() {
    try {
      const res = await endpoints.users.bank(bank);
      if (res.data.success) toast.success("Bank details updated");
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  async function addEwallet() {
    if (!newEwallet.walletType || !newEwallet.accountNumber) return;
    try {
      const res = await endpoints.users.addEwallet(newEwallet);
      if (res.data.success) { toast.success("E-wallet added"); setEwallets(p => [...p, res.data.data?.ewallet]); setNewEwallet({ walletType: "", accountNumber: "" }); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  async function removeEwallet(id: string) {
    try {
      await endpoints.users.removeEwallet(id);
      setEwallets(p => p.filter(e => e.id !== id));
      toast.success("E-wallet removed");
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Profile</h1>
      <GlassCard className="p-6">
        <h3 className="font-semibold text-white mb-4">Personal Info</h3>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div><label className="block text-sm text-neutral-300 mb-1.5">Full Name</label><input type="text" value={form.fullName} onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" /></div>
          <div><label className="block text-sm text-neutral-300 mb-1.5">WhatsApp</label><input type="text" value={form.whatsapp} onChange={e => setForm(p => ({ ...p, whatsapp: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" /></div>
        </div>
        <div className="mb-4"><label className="block text-sm text-neutral-300 mb-1.5">Bio</label><textarea value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} rows={3} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" /></div>
        <div className="mb-4"><label className="block text-sm text-neutral-300 mb-1.5">Profile Picture URL</label><input type="text" value={form.profilePicture} onChange={e => setForm(p => ({ ...p, profilePicture: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="https://..." /></div>
        <GradientButton onClick={saveProfile} isLoading={loading}>Save Profile</GradientButton>
      </GlassCard>
      <GlassCard className="p-6">
        <h3 className="font-semibold text-white mb-4">Bank Details</h3>
        <div className="grid sm:grid-cols-3 gap-4 mb-4">
          <div><label className="block text-sm text-neutral-300 mb-1.5">Bank Name</label><input type="text" value={bank.bankName} onChange={e => setBank(p => ({ ...p, bankName: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" /></div>
          <div><label className="block text-sm text-neutral-300 mb-1.5">Account Number</label><input type="text" value={bank.accountNumber} onChange={e => setBank(p => ({ ...p, accountNumber: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" /></div>
          <div><label className="block text-sm text-neutral-300 mb-1.5">Account Holder</label><input type="text" value={bank.accountHolder} onChange={e => setBank(p => ({ ...p, accountHolder: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" /></div>
        </div>
        <GradientButton onClick={saveBank}>Update Bank</GradientButton>
      </GlassCard>
      <GlassCard className="p-6">
        <h3 className="font-semibold text-white mb-4">E-Wallets</h3>
        <div className="space-y-2 mb-4">
          {ewallets.map((e) => (
            <div key={e.id} className="flex items-center justify-between bg-white/5 rounded-lg p-3">
              <div><p className="text-sm text-white">{e.walletType}</p><p className="text-xs text-neutral-500">{e.accountNumber}</p></div>
              <button onClick={() => removeEwallet(e.id)} className="text-xs text-red-400 hover:text-red-300">Remove</button>
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="block text-sm text-neutral-300 mb-1.5">Wallet Type</label><input type="text" value={newEwallet.walletType} onChange={e => setNewEwallet(p => ({ ...p, walletType: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="TouchNGo / GrabPay / Boost" /></div>
          <div><label className="block text-sm text-neutral-300 mb-1.5">Account Number</label><input type="text" value={newEwallet.accountNumber} onChange={e => setNewEwallet(p => ({ ...p, accountNumber: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" /></div>
        </div>
        <GradientButton onClick={addEwallet} className="mt-4">Add E-Wallet</GradientButton>
      </GlassCard>
    </div>
  );
}
