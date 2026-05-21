"use client";
import Link from "next/link";
import { useAuthStore } from "@/stores/authStore";
import { Menu, X, Crown } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Compensation", href: "/compensation" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-zira-black/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <Crown className="w-6 h-6 text-gold-400" />
            <span className="text-xl font-bold gold-text">ZIRA</span>
          </Link>
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-neutral-300 hover:text-gold-400 transition-colors">{l.label}</Link>
            ))}
            {isAuthenticated ? (
              <>
                <Link href="/dashboard" className="text-sm text-neutral-300 hover:text-gold-400 transition-colors">Dashboard</Link>
                {user?.role !== "USER" && <Link href="/admin/dashboard" className="text-sm text-purple-400 hover:text-purple-300 transition-colors">Admin</Link>}
                <button onClick={logout} className="text-sm text-red-400 hover:text-red-300 transition-colors">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm text-neutral-300 hover:text-white transition-colors">Login</Link>
                <Link href="/register" className="text-sm px-4 py-2 rounded-lg bg-gradient-to-r from-purple-700 to-gold-600 text-white font-medium hover:shadow-glow transition-all">Register</Link>
              </>
            )}
          </div>
          <button onClick={() => setOpen(!open)} className="md:hidden text-white">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden border-t border-white/5 bg-zira-black/95">
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block text-neutral-300 hover:text-gold-400">{l.label}</Link>
              ))}
              {isAuthenticated ? (
                <>
                  <Link href="/dashboard" onClick={() => setOpen(false)} className="block text-neutral-300 hover:text-gold-400">Dashboard</Link>
                  <button onClick={() => { logout(); setOpen(false); }} className="block text-red-400">Logout</button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="block text-neutral-300">Login</Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="block text-gold-400">Register</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
