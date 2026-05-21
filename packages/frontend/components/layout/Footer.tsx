"use client";
import Link from "next/link";
import { Crown } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-zira-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Crown className="w-5 h-5 text-gold-400" />
              <span className="text-lg font-bold gold-text">ZIRA</span>
            </Link>
            <p className="text-sm text-neutral-400 max-w-sm">
              Premium membership platform for digital services and team building. Transparent, legal, and product-focused.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="text-neutral-400 hover:text-gold-400">About</Link></li>
              <li><Link href="/compensation" className="text-neutral-400 hover:text-gold-400">Compensation Plan</Link></li>
              <li><Link href="/faq" className="text-neutral-400 hover:text-gold-400">FAQ</Link></li>
              <li><Link href="/contact" className="text-neutral-400 hover:text-gold-400">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/terms" className="text-neutral-400 hover:text-gold-400">Terms & Conditions</Link></li>
              <li><Link href="/privacy" className="text-neutral-400 hover:text-gold-400">Privacy Policy</Link></li>
              <li><Link href="/disclaimer" className="text-neutral-400 hover:text-gold-400">Income Disclaimer</Link></li>
              <li><Link href="/risk" className="text-neutral-400 hover:text-gold-400">Risk Disclosure</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-white/5 text-center text-xs text-neutral-500">
          © {new Date().getFullYear()} Zira Platform. All rights reserved. No guaranteed income. Results depend on individual effort.
        </div>
      </div>
    </footer>
  );
}
