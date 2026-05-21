export default function FAQPage() {
  const faqs = [
    { q: "What is Zira?", a: "Zira is a premium membership platform offering digital services and a transparent 8x8 matrix compensation plan for members." },
    { q: "How much does membership cost?", a: "Membership starts at RM50. This gives you access to the platform and the ability to build your network." },
    { q: "Is this a get-rich-quick scheme?", a: "Absolutely not. Zira is a legal membership platform focused on digital services. No income is guaranteed, and results depend on individual effort." },
    { q: "How does the matrix work?", a: "Each member can have up to 8 direct referrals. The matrix uses BFS auto-placement to fill positions. You earn commissions on direct (13%), tier 1 (3%), and tier 2 (8%) referrals." },
    { q: "How do I withdraw my earnings?", a: "You can request a withdrawal once you have a minimum approved balance of RM50. All withdrawals go through admin approval." },
    { q: "What payment methods are accepted?", a: "We support ToyyibPay, Billplz, Stripe, FPX, and manual bank transfers with receipt upload." },
  ];
  return (
    <div className="max-w-3xl mx-auto px-4 py-24 pt-32">
      <h1 className="text-3xl font-bold text-white mb-8">Frequently Asked <span className="gold-text">Questions</span></h1>
      <div className="space-y-4">
        {faqs.map((f, i) => (
          <div key={i} className="border border-white/10 rounded-lg p-5 bg-white/[0.02]">
            <h3 className="font-semibold text-white mb-2">{f.q}</h3>
            <p className="text-sm text-neutral-400">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
