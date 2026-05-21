export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24 pt-32">
      <h1 className="text-3xl font-bold text-white mb-6">Terms & <span className="gold-text">Conditions</span></h1>
      <div className="prose prose-invert max-w-none text-neutral-400">
        <p className="mb-4">By using the Zira platform, you agree to the following terms and conditions. Please read them carefully.</p>
        <h2 className="text-xl font-semibold text-white mt-6 mb-3">1. Membership</h2>
        <p className="mb-4">Membership is non-refundable once activated. You must be at least 18 years old to register. All information provided must be accurate and truthful.</p>
        <h2 className="text-xl font-semibold text-white mt-6 mb-3">2. Compensation</h2>
        <p className="mb-4">Compensation is based on product-based membership sales. No income is guaranteed. All commission rates are subject to change with 30 days notice.</p>
        <h2 className="text-xl font-semibold text-white mt-6 mb-3">3. Prohibited Activities</h2>
        <p className="mb-4">Spam, misrepresentation, creating multiple accounts, or any fraudulent activity will result in immediate account termination and forfeiture of all earnings.</p>
      </div>
    </div>
  );
}
