"use client";
import { useRef, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { useAuthStore } from "@/stores/authStore";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import html2canvas from "html2canvas";

export default function PosterPage() {
  const { user } = useAuthStore();
  const posterRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);
  const refUrl = typeof window !== "undefined" ? `${window.location.origin}/register?ref=${user?.referralCode || ""}` : "";

  async function downloadPoster() {
    if (!posterRef.current) return;
    setGenerating(true);
    try {
      const canvas = await html2canvas(posterRef.current, { backgroundColor: null, scale: 2 });
      const link = document.createElement("a");
      link.download = `zira-poster-${user?.username}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success("Poster downloaded");
    } catch { toast.error("Failed to generate poster"); }
    finally { setGenerating(false); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Poster Generator</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6 flex justify-center">
          <div ref={posterRef} className="w-[350px] bg-gradient-to-br from-purple-900 via-zira-black to-amber-900 rounded-xl p-8 text-center border border-white/10">
            <h2 className="text-2xl font-bold gold-text mb-2">ZIRA</h2>
            <p className="text-xs text-neutral-400 mb-4">Premium Membership Platform</p>
            <div className="flex justify-center mb-4">
              <QRCodeSVG value={refUrl} size={140} level="H" bgColor="transparent" fgColor="#D4AF37" />
            </div>
            <p className="text-sm text-white font-medium mb-1">{user?.fullName || "Member"}</p>
            <p className="text-xs text-gold-400 mb-3">Member ID: {user?.memberId}</p>
            <p className="text-xs text-neutral-400 mb-1">Referral Code</p>
            <p className="text-lg font-bold text-gold-400 mb-2">{user?.referralCode}</p>
            {user?.whatsapp && <p className="text-xs text-neutral-400">WhatsApp: {user.whatsapp}</p>}
            <p className="text-[10px] text-neutral-500 mt-4">Scan to join</p>
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <h3 className="font-semibold text-white mb-4">Export</h3>
          <p className="text-sm text-neutral-400 mb-4">Download your personalized referral poster for social media sharing.</p>
          <GradientButton onClick={downloadPoster} isLoading={generating} className="w-full">Download PNG</GradientButton>
        </GlassCard>
      </div>
    </div>
  );
}
