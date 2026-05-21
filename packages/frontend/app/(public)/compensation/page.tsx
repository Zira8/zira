export default function CompensationPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-24 pt-32">
      <h1 className="text-3xl font-bold text-white mb-6">Compensation <span className="gold-text">Plan</span></h1>
      <p className="text-neutral-400 mb-8">Our 8x8 matrix compensation plan is designed to be transparent, legal, and product-focused. Membership starts at RM50.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border border-white/10 rounded-xl overflow-hidden">
          <thead className="bg-white/5">
            <tr><th className="text-left py-3 px-4 text-neutral-300">Level</th><th className="text-left py-3 px-4 text-neutral-300">Users</th><th className="text-left py-3 px-4 text-neutral-300">Rate</th><th className="text-left py-3 px-4 text-neutral-300">Bonus Per User</th><th className="text-left py-3 px-4 text-neutral-300">Total Potential</th></tr>
          </thead>
          <tbody>
            <tr className="border-t border-white/5"><td className="py-3 px-4 text-gold-400 font-medium">Direct</td><td className="py-3 px-4 text-white">8</td><td className="py-3 px-4 text-white">13%</td><td className="py-3 px-4 text-white">RM 6.50</td><td className="py-3 px-4 text-gold-400 font-bold">RM 52.00</td></tr>
            <tr className="border-t border-white/5"><td className="py-3 px-4 text-gold-400 font-medium">Tier 1</td><td className="py-3 px-4 text-white">64</td><td className="py-3 px-4 text-white">3%</td><td className="py-3 px-4 text-white">RM 1.50</td><td className="py-3 px-4 text-gold-400 font-bold">RM 96.00</td></tr>
            <tr className="border-t border-white/5"><td className="py-3 px-4 text-gold-400 font-medium">Tier 2</td><td className="py-3 px-4 text-white">512</td><td className="py-3 px-4 text-white">8%</td><td className="py-3 px-4 text-white">RM 4.00</td><td className="py-3 px-4 text-gold-400 font-bold">RM 2,048.00</td></tr>
          </tbody>
        </table>
      </div>
      <div className="mt-8 p-4 border border-gold-500/20 bg-gold-500/5 rounded-lg">
        <p className="text-sm text-gold-400 font-medium">Total Maximum Potential: RM 2,196.00</p>
        <p className="text-xs text-neutral-500 mt-1">These figures represent maximum theoretical potential based on a fully completed matrix. Actual earnings depend entirely on individual effort, market conditions, and team performance. No income is guaranteed.</p>
      </div>
    </div>
  );
}
