"use client";
import { GlassCard } from "./GlassCard";
import { AnimatedCounter } from "./AnimatedCounter";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: LucideIcon;
  trend?: number;
  color?: string;
  delay?: number;
}

export function StatCard({ title, value, prefix = "", suffix = "", icon: Icon, trend, color = "text-gold-400", delay = 0 }: StatCardProps) {
  return (
    <GlassCard delay={delay} hover className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-neutral-400 mb-1">{title}</p>
          <AnimatedCounter value={value} prefix={prefix} suffix={suffix} decimals={2} className={cn("text-2xl font-bold", color)} />
          {trend !== undefined && (
            <p className={cn("text-xs mt-1", trend >= 0 ? "text-green-400" : "text-red-400")}>
              {trend >= 0 ? "+" : ""}{trend}% from last month
            </p>
          )}
        </div>
        <div className={cn("p-2.5 rounded-lg bg-white/5", color)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </GlassCard>
  );
}
