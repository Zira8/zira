"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { Eye, EyeOff, Check, X } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "", username: "", email: "", phone: "", password: "", confirmPassword: "",
    referralCode: "", bankName: "", accountNumber: "", accountHolder: "", agree: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const sp = useSearchParams();
  const refParam = sp.get("ref");
  const { setAuth } = useAuthStore();
  if (refParam && !form.referralCode) setForm(p => ({ ...p, referralCode: refParam }));

  const checks = [
    { label: "At least 8 characters", valid: form.password.length >= 8 },
    { label: "Contains uppercase", valid: /[A-Z]/.test(form.password) },
    { label: "Contains lowercase", valid: /[a-z]/.test(form.password) },
    { label: "Contains number", valid: /\d/.test(form.password) },
  ];

  function update(key: string, value: string | boolean) { setForm(p => ({ ...p, [key]: value })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error("Passwords do not match"); return; }
    if (!form.agree) { toast.error("You must agree to the terms"); return; }
    setLoading(true);
    try {
      const res = await endpoints.auth.register({
        fullName: form.fullName, username: form.username, email: form.email, phone: form.phone,
        password: form.password, referralCode: form.referralCode,
        bankName: form.bankName, accountNumber: form.accountNumber, accountHolder: form.accountHolder,
      });
      if (res.data.success) {
        setAuth(res.data.data.user, res.data.data.accessToken);
        toast.success("Registration successful");
        router.push("/dashboard");
      } else { toast.error(res.data.message || "Registration failed"); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Registration failed"); }
    finally { setLoading(false); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <GlassCard className="p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Create Account</h1>
          <p className="text-sm text-neutral-400 mt-1">Join Zira membership platform</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="block text-sm text-neutral-300 mb-1.5">Full Name</label><input type="text" required value={form.fullName} onChange={e => update("fullName", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="John Doe" /></div>
            <div><label className="block text-sm text-neutral-300 mb-1.5">Username</label><input type="text" required value={form.username} onChange={e => update("username", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="johndoe" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="block text-sm text-neutral-300 mb-1.5">Email</label><input type="email" required value={form.email} onChange={e => update("email", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="john@example.com" /></div>
            <div><label className="block text-sm text-neutral-300 mb-1.5">Phone</label><input type="tel" required value={form.phone} onChange={e => update("phone", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="+60123456789" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-neutral-300 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} required value={form.password} onChange={e => update("password", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50 pr-10" placeholder="Min 8 characters" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
              </div>
            </div>
            <div><label className="block text-sm text-neutral-300 mb-1.5">Confirm</label><input type="password" required value={form.confirmPassword} onChange={e => update("confirmPassword", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="Repeat password" /></div>
          </div>
          <div className="space-y-1">
            {checks.map((c, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                {c.valid ? <Check className="w-3 h-3 text-green-400" /> : <X className="w-3 h-3 text-neutral-500" />}
                <span className={c.valid ? "text-green-400" : "text-neutral-500"}>{c.label}</span>
              </div>
            ))}
          </div>
          <div><label className="block text-sm text-neutral-300 mb-1.5">Referral Code (optional)</label><input type="text" value={form.referralCode} onChange={e => update("referralCode", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="Enter code" /></div>
          <div className="border-t border-white/10 pt-4">
            <h4 className="text-sm font-medium text-white mb-3">Bank Details</h4>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><label className="block text-sm text-neutral-300 mb-1.5">Bank</label><input type="text" required value={form.bankName} onChange={e => update("bankName", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="Maybank" /></div>
              <div><label className="block text-sm text-neutral-300 mb-1.5">Account #</label><input type="text" required value={form.accountNumber} onChange={e => update("accountNumber", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="1234567890" /></div>
              <div><label className="block text-sm text-neutral-300 mb-1.5">Holder</label><input type="text" required value={form.accountHolder} onChange={e => update("accountHolder", e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder="Full name" /></div>
            </div>
          </div>
          <label className="flex items-start gap-2 text-sm text-neutral-400">
            <input type="checkbox" checked={form.agree} onChange={e => update("agree", e.target.checked)} className="mt-0.5 rounded border-white/20 bg-white/5" />
            <span>I agree to <Link href="/terms" className="text-gold-400 hover:underline">Terms</Link>, <Link href="/privacy" className="text-gold-400 hover:underline">Privacy</Link>, and <Link href="/disclaimer" className="text-gold-400 hover:underline">Disclaimer</Link>.</span>
          </label>
          <GradientButton type="submit" isLoading={loading} className="w-full">Create Account</GradientButton>
        </form>
        <p className="text-center text-sm text-neutral-400 mt-6">Already have an account? <Link href="/login" className="text-gold-400 hover:text-gold-300">Sign in</Link></p>
      </GlassCard>
    </motion.div>
  );
}
