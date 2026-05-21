"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setAuth } = useAuthStore();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await endpoints.auth.login({ identifier, password });
      if (res.data.success) {
        const { user, accessToken } = res.data.data;
        setAuth(user, accessToken);
        toast.success("Login successful");
        router.push("/dashboard");
      } else {
        toast.error(res.data.message || "Login failed");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally { setLoading(false); }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <GlassCard className="p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
          <p className="text-sm text-neutral-400 mt-1">Sign in to your Zira account</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-neutral-300 mb-1.5">Email or Username</label>
            <input type="text" value={identifier} onChange={e => setIdentifier(e.target.value)} required className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-gold-500/50 transition-colors" placeholder="Enter email or username" />
          </div>
          <div>
            <label className="block text-sm text-neutral-300 mb-1.5">Password</label>
            <div className="relative">
              <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-neutral-500 focus:outline-none focus:border-gold-500/50 transition-colors pr-10" placeholder="Enter password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-neutral-400">
              <input type="checkbox" className="rounded border-white/20 bg-white/5" /> Remember me
            </label>
            <Link href="/forgot-password" className="text-gold-400 hover:text-gold-300">Forgot password?</Link>
          </div>
          <GradientButton type="submit" isLoading={loading} className="w-full">Sign In</GradientButton>
        </form>
        <p className="text-center text-sm text-neutral-400 mt-6">
          Don't have an account? <Link href="/register" className="text-gold-400 hover:text-gold-300">Register</Link>
        </p>
      </GlassCard>
    </motion.div>
  );
}
