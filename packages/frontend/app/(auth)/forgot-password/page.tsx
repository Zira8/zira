"use client";
import { useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { toast } from "sonner";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await endpoints.auth.forgotPassword(email);
      if (res.data.success) toast.success("Reset instructions sent");
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setLoading(false); }
  }

  return (
    <GlassCard className="p-8">
      <h1 className="text-2xl font-bold text-white text-center mb-6">Reset Password</h1>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="block text-sm text-neutral-300 mb-1.5">Email</label><input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" /></div>
        <GradientButton type="submit" isLoading={loading} className="w-full">Send Reset Link</GradientButton>
      </form>
      <p className="text-center text-sm text-neutral-400 mt-6"><Link href="/login" className="text-gold-400 hover:text-gold-300">Back to login</Link></p>
    </GlassCard>
  );
}
