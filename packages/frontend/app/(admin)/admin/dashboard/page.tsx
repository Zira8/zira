"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { StatCard } from "@/components/shared/StatCard";
import { endpoints } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Users, UserCheck, CreditCard, TrendingUp, ArrowDownCircle, Network } from "lucide-react";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    endpoints.admin.dashboard().then(r => setStats(r.data.data?.stats)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Users" value={stats?.totalUsers || 0} icon={Users} color="text-purple-400" delay={0} />
        <StatCard title="Active Users" value={stats?.activeUsers || 0} icon={UserCheck} color="text-green-400" delay={0.1} />
        <StatCard title="Pending Payments" value={stats?.pendingPayments || 0} icon={CreditCard} color="text-yellow-400" delay={0.2} />
        <StatCard title="Total Revenue" value={stats?.totalRevenue || 0} prefix="RM " icon={TrendingUp} color="text-gold-400" delay={0.3} />
        <StatCard title="Total Payouts" value={stats?.totalPayouts || 0} prefix="RM " icon={ArrowDownCircle} color="text-blue-400" delay={0.4} />
        <StatCard title="Matrix Users" value={stats?.totalMatrixUsers || 0} icon={Network} color="text-purple-400" delay={0.5} />
      </div>
    </div>
  );
}
