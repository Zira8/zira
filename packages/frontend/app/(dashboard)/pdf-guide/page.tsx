"use client";
import { useRef } from "react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { useAuthStore } from "@/stores/authStore";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function PDFGuidePage() {
  const { user } = useAuthStore();
  const guideRef = useRef<HTMLDivElement>(null);
  const refUrl = typeof window !== "undefined" ? `${window.location.origin}/register?ref=${user?.referralCode || ""}` : "";

  async function downloadPDF() {
    if (!guideRef.current) return;
    try {
      const canvas = await html2canvas(guideRef.current, { backgroundColor: "#0A0A0A", scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      pdf.save(`zira-guide-${user?.username}.pdf`);
      toast.success("PDF downloaded");
    } catch { toast.error("Failed to generate PDF"); }
  }

  const steps = [
    { step: "1", title: "Scan QR Code", desc: "Scan the QR code or visit the registration link" },
    { step: "2", title: "Fill Registration", desc: "Complete the registration form with your details" },
    { step: "3", title: "Pay RM50", desc: "Make payment via your preferred gateway" },
    { step: "4", title: "Activate Account", desc: "Wait for admin approval and activation" },
    { step: "5", title: "Start Earning", desc: "Share your referral code and build your team" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">PDF Guide</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <div ref={guideRef} className="bg-zira-black p-8 rounded-lg space-y-6">
            <div className="text-center border-b border-white/10 pb-6">
              <h2 className="text-3xl font-bold gold-text">ZIRA</h2>
              <p className="text-sm text-neutral-400">Membership Registration Guide</p>
            </div>
            <div className="flex justify-center">
              <QRCodeSVG value={refUrl} size={120} level="H" bgColor="transparent" fgColor="#D4AF37" />
            </div>
            <div className="text-center">
              <p className="text-sm text-neutral-400">Dealer</p>
              <p className="text-lg text-white font-medium">{user?.fullName}</p>
              <p className="text-sm text-gold-400">{user?.memberId}</p>
              <p className="text-sm text-neutral-400 mt-1">Ref: {user?.referralCode}</p>
              {user?.whatsapp && <p className="text-sm text-neutral-400">WA: {user.whatsapp}</p>}
            </div>
            <div className="space-y-3">
              {steps.map((s) => (
                <div key={s.step} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-gold-500/20 flex items-center justify-center text-gold-400 font-bold text-sm shrink-0">{s.step}</div>
                  <div>
                    <p className="text-sm text-white font-medium">{s.title}</p>
                    <p className="text-xs text-neutral-400">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-4 text-center">
              <p className="text-[10px] text-neutral-500">No guaranteed income. Results depend on individual effort.</p>
            </div>
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <h3 className="font-semibold text-white mb-4">Export Guide</h3>
          <p className="text-sm text-neutral-400 mb-4">Download this onboarding guide as a PDF to share with prospects.</p>
          <GradientButton onClick={downloadPDF} className="w-full">Download PDF</GradientButton>
        </GlassCard>
      </div>
    </div>
  );
}
