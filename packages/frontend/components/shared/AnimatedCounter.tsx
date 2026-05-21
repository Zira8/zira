"use client";
import { useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  decimals?: number;
  className?: string;
}

export function AnimatedCounter({ value, prefix = "", suffix = "", duration = 1.5, decimals = 0, className }: AnimatedCounterProps) {
  const [display, setDisplay] = useState(value);
  const spring = useSpring(0, { duration: duration * 1000, bounce: 0 });
  const transform = useTransform(spring, (v) => {
    if (decimals > 0) return v.toFixed(decimals);
    return Math.floor(v).toLocaleString();
  });
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  useEffect(() => {
    const unsub = transform.on("change", (v) => setDisplay(Number(v)));
    return () => unsub();
  }, [transform]);
  return (
    <span className={className}>
      {prefix}{display.toLocaleString("en-MY", { minimumFractionDigits: decimals })}{suffix}
    </span>
  );
}
