"use client";
import { useEffect, useState } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { endpoints } from "@/lib/api";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { useAuthStore } from "@/stores/authStore";

export default function QRProfilePage() {
  const { user } = useAuthStore();
  const [qr, setQr] = useState<any>(null);
  const [form, setForm] = useState({ facebook: "", instagram: "", twitter: "", tiktok: "", telegram: "", isPublic: true });
  const refUrl = typeof window !== "undefined" ? `${window.location.origin}/${user?.username || ""}` : "";

  useEffect(() => {
    endpoints.qr.get().then(r => {
      const d = r.data.data?.qrProfile;
      setQr(d);
      setForm({ facebook: d?.facebook || "", instagram: d?.instagram || "", twitter: d?.twitter || "", tiktok: d?.tiktok || "", telegram: d?.telegram || "", isPublic: d?.isPublic ?? true });
    }).catch(() => {});
  }, []);

  async function save() {
    try {
      const res = await endpoints.qr.update(form);
      if (res.data.success) { toast.success("QR Profile updated"); setQr(res.data.data?.qrProfile); }
    } catch (err: any) { toast.error(err.response?.data?.message || "Failed"); }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">QR Profile</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <div className="flex justify-center mb-6">
            <QRCodeSVG value={refUrl} size={200} level="H" bgColor="transparent" fgColor="#D4AF37" />
          </div>
          <div className="text-center mb-4">
            <p className="text-sm text-neutral-400">Public Profile URL</p>
            <p className="text-sm text-gold-400 break-all">{refUrl}</p>
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <div className="space-y-4">
            {["facebook", "instagram", "twitter", "tiktok", "telegram"].map((k) => (
              <div key={k}>
                <label className="block text-sm text-neutral-300 mb-1.5 capitalize">{k}</label>
                <input type="text" value={(form as any)[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-gold-500/50" placeholder={`Your ${k} link`} />
              </div>
            ))}
            <label className="flex items-center gap-2 text-sm text-neutral-400">
              <input type="checkbox" checked={form.isPublic} onChange={e => setForm(p => ({ ...p, isPublic: e.target.checked }))} className="rounded border-white/20 bg-white/5" />
              Make profile public
            </label>
            <GradientButton onClick={save} className="w-full">Save Changes</GradientButton>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
