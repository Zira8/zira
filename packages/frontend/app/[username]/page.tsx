import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Crown, QrCode, MessageCircle, ArrowRight, User } from "lucide-react";

async function getDealerProfile(username: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/qr/public/${username}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.success ? data.data?.profile : null;
  } catch { return null; }
}

export async function generateMetadata({ params }: { params: { username: string } }): Promise<Metadata> {
  const profile = await getDealerProfile(params.username);
  return {
    title: profile ? `${profile.fullName} - Zira Dealer` : "Zira Platform",
    description: profile ? `Join ${profile.fullName}'s team on Zira - Premium Membership Platform` : "Zira Premium Membership Platform",
  };
}

export default async function DealerProfilePage({ params }: { params: { username: string } }) {
  const profile = await getDealerProfile(params.username);
  if (!profile) return notFound();

  const refUrl = `${process.env.NEXT_PUBLIC_API_URL ? "" : "https://zira.com"}/register?ref=${profile.referralCode}`;
  const waLink = profile.whatsapp ? `https://wa.me/${profile.whatsapp.replace(/\D/g, "")}` : null;

  return (
    <div className="min-h-screen bg-zira-black text-white">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <Crown className="w-10 h-10 text-gold-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">{profile.fullName}</h1>
          <p className="text-gold-400">{profile.rank} Member</p>
          <p className="text-sm text-neutral-500 mt-1">Member ID: {profile.memberId}</p>
        </div>
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-xl p-8 text-center mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-600 to-gold-500 mx-auto mb-4 flex items-center justify-center">
            {profile.profilePicture ? <img src={profile.profilePicture} alt="" className="w-24 h-24 rounded-full object-cover" /> : <User className="w-10 h-10 text-white" />}
          </div>
          {profile.bio && <p className="text-neutral-400 text-sm max-w-md mx-auto mb-4">{profile.bio}</p>}
          {profile.qrProfile?.qrImageUrl ? (
            <img src={profile.qrProfile.qrImageUrl} alt="QR Code" className="w-48 h-48 mx-auto mb-4" />
          ) : (
            <QrCode className="w-48 h-48 text-gold-400 mx-auto mb-4" />
          )}
          <p className="text-sm text-neutral-500 mb-1">Referral Code</p>
          <p className="text-2xl font-bold gold-text mb-6">{profile.referralCode}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a href={refUrl} className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-700 to-gold-600 text-white font-medium hover:shadow-glow transition-all">
              Join My Team <ArrowRight className="w-4 h-4" />
            </a>
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-green-600/20 border border-green-600/30 text-green-400 font-medium hover:bg-green-600/30 transition-all">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            )}
          </div>
        </div>
        <div className="text-center text-xs text-neutral-500">
          <p>No guaranteed income. Results depend on individual effort and market conditions.</p>
        </div>
      </div>
    </div>
  );
}
