"use client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  gradient?: boolean;
  hover?: boolean;
  delay?: number;
}

export function GlassCard({ children, className, gradient = false, hover = true, delay = 0 }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={cn(
        "rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-xl",
        gradient && "bg-gradient-to-br from-purple-900/20 via-zira-black/40 to-amber-900/20",
        hover && "transition-all duration-300 hover:border-white/20 hover:bg-white/[0.05]",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
