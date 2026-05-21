"use client";
import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";

interface GradientButtonProps extends Omit<HTMLMotionProps<"button">, "disabled"> {
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  disabled?: boolean;
}

export function GradientButton({ children, className, variant = "primary", size = "md", isLoading, disabled, ...props }: GradientButtonProps) {
  const variants = {
    primary: "bg-gradient-to-r from-purple-700 via-purple-600 to-gold-600 text-white hover:shadow-glow",
    secondary: "bg-white/10 text-white hover:bg-white/20",
    danger: "bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30",
    outline: "bg-transparent border border-white/20 text-white hover:bg-white/5",
  };
  const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-4 py-2", lg: "px-6 py-3 text-lg" };
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading ? "Loading..." : children}
    </motion.button>
  );
}
