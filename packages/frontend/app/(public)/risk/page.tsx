export default function RiskPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24 pt-32">
      <h1 className="text-3xl font-bold text-white mb-6">Risk <span className="gold-text">Disclosure</span></h1>
      <div className="prose prose-invert max-w-none text-neutral-400">
        <div className="border border-red-500/20 bg-red-500/5 rounded-lg p-6 mb-6">
          <p className="text-red-400 font-medium mb-2">Risk Warning</p>
          <p className="text-sm">Participation in the Zira membership program involves risk. Please read this disclosure carefully before joining.</p>
        </div>
        <p className="mb-4">Membership fees are non-refundable. You may not recover your initial investment. The compensation plan is based on matrix completion, which depends on your ability to recruit and build a team.</p>
        <p className="mb-4">Past performance of other members is not indicative of future results. Market conditions, regulatory changes, and platform policies may affect your ability to earn.</p>
        <p className="mb-4">You should not invest money you cannot afford to lose. Consult with a financial advisor before making any membership or investment decisions.</p>
      </div>
    </div>
  );
}
