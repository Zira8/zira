"use client";
import { GlassCard } from "./GlassCard";

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function ChartCard({ title, children, className }: ChartCardProps) {
  return (
    <GlassCard className={className}>
      <div className="p-5 border-b border-white/10">
        <h3 className="font-semibold text-white">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </GlassCard>
  );
}
