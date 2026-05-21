"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GlassCard } from "@/components/shared/GlassCard";
import { endpoints } from "@/lib/api";
import Link from "next/link";

function VerifyForm() {
  const sp = useSearchParams();
  const token = sp.get("token") || "";
  const [status, setStatus] = useState("Verifying...");

  useEffect(() => {
    endpoints.auth.verifyEmail(token).then(r => {
      setStatus(r.data.success ? "Email verified successfully. You can now sign in." : "Invalid or expired verification token.");
    }).catch(() => setStatus("Verification failed."));
  }, [token]);

  return (
    <GlassCard className="p-8">
      <h1 className="text-2xl font-bold text-white text-center mb-4">Email Verification</h1>
      <p className="text-neutral-400 text-center mb-6">{status}</p>
      <p className="text-center"><Link href="/login" className="text-gold-400 hover:text-gold-300">Go to login</Link></p>
    </GlassCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="text-white text-center">Verifying...</div>}>
      <VerifyForm />
    </Suspense>
  );
}
