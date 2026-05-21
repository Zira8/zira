"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { Crown, Shield, Wallet, Users, QrCode, TrendingUp } from "lucide-react";

export default function LandingPage() {
  return (
    <div>
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0 bg-zira-gradient opacity-30" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
              <Crown className="w-4 h-4 text-gold-400" />
              <span className="text-sm text-neutral-300">Premium Membership Platform</span>
            </div>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Build Your <span className="gold-text">Network</span>.<br />
              Grow Your <span className="purple-text">Income</span>.
            </h1>
            <p className="text-lg sm:text-xl text-neutral-400 max-w-2xl mx-auto mb-10">
              Join Malaysia's most transparent membership platform. Access premium digital services, build your team, and earn commissions through our legal 8x8 matrix compensation plan.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register"><GradientButton size="lg" className="w-full sm:w-auto">Get Started</GradientButton></Link>
              <Link href="/compensation"><GradientButton variant="outline" size="lg" className="w-full sm:w-auto">Learn More</GradientButton></Link>
            </div>
          </motion.div>
        </div>
      </section>
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Compensation <span className="gold-text">Plan</span></h2>
            <p className="text-neutral-400 max-w-xl mx-auto">Transparent, legal, and product-based. No get-rich-quick promises.</p>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { level: "Direct", count: 8, rate: "13%", bonus: "RM 52.00", desc: "8 direct users x RM50 x 13%" },
              { level: "Tier 1", count: 64, rate: "3%", bonus: "RM 96.00", desc: "64 users x RM50 x 3%" },
              { level: "Tier 2", count: 512, rate: "8%", bonus: "RM 2,048.00", desc: "512 users x RM50 x 8%" },
            ].map((item, i) => (
              <GlassCard key={i} delay={i * 0.1} gradient>
                <div className="p-6 text-center">
                  <h3 className="text-lg font-semibold text-gold-400 mb-2">{item.level} Bonus</h3>
                  <p className="text-3xl font-bold text-white mb-1">{item.bonus}</p>
                  <p className="text-sm text-neutral-400">{item.desc}</p>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>
      <section className="py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Platform <span className="purple-text">Features</span></h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "Secure & Compliant", desc: "Legal-first structure with full compliance, terms, privacy policy, and income disclaimers." },
              { icon: Wallet, title: "Real-Time Wallet", desc: "Track your earnings, commissions, and withdrawals in real-time with full transparency." },
              { icon: Users, title: "8x8 Matrix Engine", desc: "BFS-based auto-placement system with spillover handling and team analytics." },
              { icon: QrCode, title: "Dealer QR Profiles", desc: "Personalized public profiles with QR codes for easy referrals and contact." },
              { icon: TrendingUp, title: "Commission Tracking", desc: "Automated commission calculation with direct (13%), tier 1 (3%), and tier 2 (8%) bonuses." },
              { icon: Crown, title: "Rank Progression", desc: "Advance from Member to Crown through team building and consistent performance." },
            ].map((f, i) => (
              <GlassCard key={i} delay={i * 0.1}>
                <div className="p-6">
                  <f.icon className="w-8 h-8 text-gold-400 mb-4" />
                  <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-neutral-400">{f.desc}</p>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
